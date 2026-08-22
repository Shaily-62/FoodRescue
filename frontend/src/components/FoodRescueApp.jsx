import React, { useState, useEffect, useMemo } from "react";
import {
  Package, MapPin, Clock, Search, Hand, Truck, ShieldCheck, Award,
  Flame, Users, Building2, Coins, Camera, CheckCircle2, Leaf, Apple,
  Wheat, Carrot, Recycle, Plus, X, ChevronRight, KeyRound, LogOut,
  User, Lock, Mail, Store, Sparkles
} from "lucide-react";
import { BarChart, Bar, XAxis, ResponsiveContainer, Tooltip } from "recharts";

/* ============================================================
   DESIGN TOKENS — "Produce Crate Ledger"
   Paper + deep crate-green + marigold urgency + tomato alert.
   ============================================================ */
const C = {
  paper: "#F5F1E4",
  paperDark: "#EDE6D3",
  ink: "#20301C",
  crate: "#2F5233",
  crateDark: "#1E3721",
  marigold: "#E8A33D",
  tomato: "#C1442E",
  card: "#FFFDF7",
  line: "#D8CFAF",
};

const FontLoad = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Oswald:wght@500;600;700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;600&display=swap');
    .f-display { font-family: 'Oswald', sans-serif; letter-spacing: 0.02em; }
    .f-body { font-family: 'Inter', sans-serif; }
    .f-mono { font-family: 'IBM Plex Mono', monospace; }
    .stamp {
      border: 2px dashed currentColor;
      transform: rotate(-2deg);
    }
    .crate-texture {
      background-image: radial-gradient(${C.line} 1px, transparent 1px);
      background-size: 14px 14px;
    }
  `}</style>
);

/* ============================================================
   MOCK "API" & AUTH STORAGE LAYER
   ============================================================ */
const HR = 60 * 60 * 1000;
const now = () => Date.now();

const CATEGORY_META = {
  prepared: { label: "Prepared Food", icon: Package, meals: 1 },
  vegetables: { label: "Vegetables", icon: Carrot, meals: 0.5 },
  fruits: { label: "Fruits", icon: Apple, meals: 0.5 },
  bread: { label: "Bread", icon: Wheat, meals: 0.7 },
  raw: { label: "Raw Ingredients", icon: Leaf, meals: 0.6 },
};

const RECIPIENT_META = {
  ngo: { label: "NGO", icon: Building2 },
  direct: { label: "Direct to People", icon: Users },
  discount: { label: "Discount to Public", icon: Coins },
};

// Default Mock Users
const INITIAL_USERS = [
  {
    id: "usr_1",
    name: "Green Table Bistro",
    email: "bistro@greentable.com",
    password: "password123",
    role: "donor", // 'donor' | 'ngo'
    location: "Sector 17, Chandigarh",
  },
  {
    id: "usr_2",
    name: "Seva Foundation NGO",
    email: "contact@seva.org",
    password: "password123",
    role: "ngo",
    location: "Sector 22, Chandigarh",
  },
];

let _id = 100;
const seedDonation = (overrides) => ({
  id: "don_" + _id++,
  donorId: "usr_1",
  donorName: "Green Table Bistro",
  category: "prepared",
  foodName: "Vegetable Biryani trays",
  quantity: 12,
  unit: "servings",
  location: "Sector 17, Chandigarh",
  createdAt: now() - HR * 1,
  windowHrs: 6,
  expiryAt: now() + HR * 4,
  pickupWindow: "6:00 PM – 8:00 PM",
  recipientType: "ngo",
  discount: null,
  status: "available", // available | claimed | completed
  claimedBy: null,
  proof: null,
  ...overrides,
});

let DONATIONS = [
  seedDonation({
    donorId: "usr_1",
    donorName: "Green Table Bistro",
    foodName: "Vegetable Biryani trays",
    category: "prepared",
    quantity: 12,
    unit: "servings",
    windowHrs: 6,
    expiryAt: now() + HR * 4,
    recipientType: "ngo",
  }),
  seedDonation({
    donorId: "usr_3",
    donorName: "Sunrise Bakery",
    foodName: "Assorted breads & buns",
    category: "bread",
    quantity: 30,
    unit: "pieces",
    windowHrs: 10,
    expiryAt: now() + HR * 1.5,
    recipientType: "discount",
    discount: { audience: "students", percent: 70, limitPerPerson: 1 },
    status: "available",
  }),
  seedDonation({
    donorId: "usr_4",
    donorName: "Harvest Mart",
    foodName: "Mixed vegetables (slightly bruised)",
    category: "vegetables",
    quantity: 40,
    unit: "kg",
    windowHrs: 24,
    expiryAt: now() + HR * 18,
    recipientType: "direct",
  }),
  seedDonation({
    donorId: "usr_1",
    donorName: "Green Table Bistro",
    foodName: "Paneer curry, packed",
    category: "prepared",
    quantity: 8,
    unit: "servings",
    windowHrs: 5,
    expiryAt: now() - HR * 5,
    recipientType: "ngo",
    status: "completed",
    claimedBy: "Seva Foundation NGO",
    proof: { pickup: true, photo: true, otp: "4821", receiver: true },
  }),
];

const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms));

async function apiListDonations() {
  await wait();
  return [...DONATIONS];
}
async function apiCreateDonation(payload, currentUser) {
  await wait();
  const d = seedDonation({
    ...payload,
    donorId: currentUser.id,
    donorName: currentUser.name,
  });
  DONATIONS = [d, ...DONATIONS];
  return d;
}
async function apiClaimDonation(id, ngoName) {
  await wait(200);
  DONATIONS = DONATIONS.map((d) =>
    d.id === id
      ? { ...d, status: "claimed", claimedBy: ngoName, proof: { pickup: false, photo: false, otp: "", receiver: false } }
      : d
  );
  return DONATIONS.find((d) => d.id === id);
}
async function apiUpdateProof(id, patch) {
  await wait(200);
  DONATIONS = DONATIONS.map((d) => (d.id === id ? { ...d, proof: { ...d.proof, ...patch } } : d));
  return DONATIONS.find((d) => d.id === id);
}
async function apiCompleteDonation(id) {
  await wait(200);
  DONATIONS = DONATIONS.map((d) => (d.id === id ? { ...d, status: "completed" } : d));
  return DONATIONS.find((d) => d.id === id);
}

/* ============================================================
   HELPERS
   ============================================================ */
function urgencyPct(d) {
  const remaining = d.expiryAt - now();
  const total = d.windowHrs * HR;
  return Math.max(0, Math.min(1, remaining / total));
}
function urgencyColor(pct, expired) {
  if (expired) return C.tomato;
  if (pct > 0.5) return C.crate;
  if (pct > 0.2) return C.marigold;
  return C.tomato;
}
function timeLeftLabel(d) {
  const ms = d.expiryAt - now();
  if (ms <= 0) return "Expired";
  const h = Math.floor(ms / HR);
  const m = Math.floor((ms % HR) / 60000);
  return h > 0 ? `${h}h ${m}m left` : `${m}m left`;
}
function estimateImpact(d) {
  const meals = (CATEGORY_META[d.category]?.meals || 0.5) * d.quantity;
  const kg = d.unit === "kg" ? d.quantity : d.quantity * 0.35;
  const co2 = kg * 2.5;
  return { meals: Math.round(meals), kg: Math.round(kg), co2: Math.round(co2) };
}
function badgeForCount(n) {
  if (n >= 30) return { name: "Champion", threshold: 30 };
  if (n >= 10) return { name: "Food Hero", threshold: 10 };
  return { name: "Food Saver", threshold: 0 };
}

/* ============================================================
   SHARED UI PIECES
   ============================================================ */
function RipenessGauge({ donation }) {
  const expired = donation.expiryAt <= now() && donation.status === "available";
  const pct = urgencyPct(donation);
  const color = urgencyColor(pct, expired);
  const segments = 5;
  const filled = Math.round(pct * segments);
  return (
    <div>
      <div className="flex gap-1">
        {Array.from({ length: segments }).map((_, i) => (
          <div
            key={i}
            className="h-2 flex-1 rounded-sm"
            style={{ background: i < filled && !expired ? color : C.line }}
          />
        ))}
      </div>
      <div className="f-mono text-[11px] mt-1 font-semibold" style={{ color }}>
        {expired ? "EXPIRED — remove listing" : timeLeftLabel(donation).toUpperCase()}
      </div>
    </div>
  );
}

function Pill({ children, tone = "crate" }) {
  const bg = { crate: C.crate, marigold: C.marigold, tomato: C.tomato, ink: C.ink }[tone];
  return (
    <span className="f-mono text-[10px] font-semibold uppercase px-2 py-1 rounded-full text-white" style={{ background: bg }}>
      {children}
    </span>
  );
}

function SectionLabel({ eyebrow, title }) {
  return (
    <div className="mb-4">
      <div className="f-mono text-[11px] font-semibold tracking-widest uppercase" style={{ color: C.marigold }}>
        {eyebrow}
      </div>
      <h2 className="f-display text-2xl font-semibold" style={{ color: C.ink }}>
        {title}
      </h2>
    </div>
  );
}

/* ============================================================
   AUTH MODAL / LOGIN & SIGNUP
   ============================================================ */
function AuthModal({ onLoginSuccess }) {
  const [isSignup, setIsSignup] = useState(false);
  const [users, setUsers] = useState(INITIAL_USERS);
  const [role, setRole] = useState("donor"); // 'donor' | 'ngo'
  const [form, setForm] = useState({ name: "", email: "", password: "", location: "" });
  const [error, setError] = useState("");

  const setField = (k) => (e) => {
    setError("");
    setForm({ ...form, [k]: e.target.value });
  };

  const handleAuth = (e) => {
    e.preventDefault();
    if (isSignup) {
      if (!form.name || !form.email || !form.password || !form.location) {
        setError("Please fill out all fields.");
        return;
      }
      if (users.find((u) => u.email.toLowerCase() === form.email.toLowerCase())) {
        setError("An account with this email already exists.");
        return;
      }
      const newUser = {
        id: "usr_" + Date.now(),
        name: form.name,
        email: form.email,
        password: form.password,
        role: role,
        location: form.location,
      };
      setUsers([...users, newUser]);
      onLoginSuccess(newUser);
    } else {
      const found = users.find(
        (u) => u.email.toLowerCase() === form.email.toLowerCase() && u.password === form.password
      );
      if (!found) {
        setError("Invalid email or password.");
        return;
      }
      onLoginSuccess(found);
    }
  };

  const fillQuickDemo = (demoRole) => {
    const demo = users.find((u) => u.role === demoRole);
    if (demo) {
      setForm({ name: demo.name, email: demo.email, password: demo.password, location: demo.location });
      setIsSignup(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 crate-texture" style={{ background: C.paper }}>
      <div className="w-full max-w-md rounded-2xl p-6 sm:p-8 shadow-xl" style={{ background: C.card, border: `2px solid ${C.line}` }}>
        <div className="text-center mb-6">
          <div className="f-mono text-xs font-bold tracking-widest uppercase flex items-center justify-center gap-1.5 mb-1" style={{ color: C.crate }}>
            <Package size={16} color={C.marigold} /> Food Rescue Network
          </div>
          <h1 className="f-display text-3xl font-bold" style={{ color: C.ink }}>
            {isSignup ? "Create Account" : "Welcome Back"}
          </h1>
          <p className="f-body text-xs mt-1" style={{ color: C.ink, opacity: 0.7 }}>
            {isSignup ? "Join as a food provider or rescue organization" : "Sign in to access your rescue ledger"}
          </p>
        </div>

        {/* Quick Demo Pre-fills */}
        <div className="rounded-xl p-3 mb-5 border text-center" style={{ background: C.paperDark, borderColor: C.line }}>
          <div className="f-mono text-[10px] font-semibold uppercase mb-2 flex items-center justify-center gap-1" style={{ color: C.ink }}>
            <Sparkles size={12} color={C.marigold} /> Quick Test Credentials
          </div>
          <div className="flex gap-2 justify-center">
            <button
              type="button"
              onClick={() => fillQuickDemo("donor")}
              className="text-xs px-2.5 py-1 rounded bg-white border font-medium text-slate-700 hover:border-slate-400"
              style={{ borderColor: C.line }}
            >
              Demo Restaurant
            </button>
            <button
              type="button"
              onClick={() => fillQuickDemo("ngo")}
              className="text-xs px-2.5 py-1 rounded bg-white border font-medium text-slate-700 hover:border-slate-400"
              style={{ borderColor: C.line }}
            >
              Demo NGO
            </button>
          </div>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          {/* Role selector for Signup */}
          {isSignup && (
            <div>
              <label className="f-mono text-[11px] uppercase font-semibold block mb-1.5" style={{ color: C.ink }}>
                I am signing up as:
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRole("donor")}
                  className="rounded-lg p-2.5 flex items-center justify-center gap-2 border text-xs font-semibold"
                  style={{
                    borderColor: role === "donor" ? C.crate : C.line,
                    background: role === "donor" ? C.crate : "transparent",
                    color: role === "donor" ? "white" : C.ink,
                  }}
                >
                  <Store size={14} /> Restaurant / Donor
                </button>
                <button
                  type="button"
                  onClick={() => setRole("ngo")}
                  className="rounded-lg p-2.5 flex items-center justify-center gap-2 border text-xs font-semibold"
                  style={{
                    borderColor: role === "ngo" ? C.crate : C.line,
                    background: role === "ngo" ? C.crate : "transparent",
                    color: role === "ngo" ? "white" : C.ink,
                  }}
                >
                  <Building2 size={14} /> NGO / Rescue
                </button>
              </div>
            </div>
          )}

          {isSignup && (
            <div>
              <label className="f-mono text-[11px] uppercase font-semibold block mb-1" style={{ color: C.ink }}>
                {role === "donor" ? "Restaurant / Business Name" : "NGO / Charity Name"}
              </label>
              <div className="flex items-center gap-2 rounded-lg px-3 py-2 border bg-white" style={{ borderColor: C.line }}>
                <User size={15} color={C.ink} />
                <input
                  type="text"
                  placeholder={role === "donor" ? "e.g. Green Table Bistro" : "e.g. Seva Foundation"}
                  value={form.name}
                  onChange={setField("name")}
                  className="w-full bg-transparent text-sm outline-none f-body"
                />
              </div>
            </div>
          )}

          <div>
            <label className="f-mono text-[11px] uppercase font-semibold block mb-1" style={{ color: C.ink }}>
              Email Address
            </label>
            <div className="flex items-center gap-2 rounded-lg px-3 py-2 border bg-white" style={{ borderColor: C.line }}>
              <Mail size={15} color={C.ink} />
              <input
                type="email"
                placeholder="name@organization.com"
                value={form.email}
                onChange={setField("email")}
                className="w-full bg-transparent text-sm outline-none f-body"
              />
            </div>
          </div>

          <div>
            <label className="f-mono text-[11px] uppercase font-semibold block mb-1" style={{ color: C.ink }}>
              Password
            </label>
            <div className="flex items-center gap-2 rounded-lg px-3 py-2 border bg-white" style={{ borderColor: C.line }}>
              <Lock size={15} color={C.ink} />
              <input
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={setField("password")}
                className="w-full bg-transparent text-sm outline-none f-body"
              />
            </div>
          </div>

          {isSignup && (
            <div>
              <label className="f-mono text-[11px] uppercase font-semibold block mb-1" style={{ color: C.ink }}>
                Primary Location
              </label>
              <div className="flex items-center gap-2 rounded-lg px-3 py-2 border bg-white" style={{ borderColor: C.line }}>
                <MapPin size={15} color={C.ink} />
                <input
                  type="text"
                  placeholder="e.g. Sector 17, Chandigarh"
                  value={form.location}
                  onChange={setField("location")}
                  className="w-full bg-transparent text-sm outline-none f-body"
                />
              </div>
            </div>
          )}

          {error && (
            <div className="text-xs f-body font-semibold px-3 py-2 rounded-lg" style={{ background: "rgba(193,68,46,0.1)", color: C.tomato }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full rounded-lg py-2.5 f-body font-semibold text-white transition mt-2"
            style={{ background: C.crate }}
          >
            {isSignup ? "Complete Registration" : "Sign In"}
          </button>
        </form>

        <div className="mt-5 text-center pt-4 border-t" style={{ borderColor: C.line }}>
          <p className="f-body text-xs" style={{ color: C.ink }}>
            {isSignup ? "Already registered?" : "Don't have an account?"}{" "}
            <button
              onClick={() => {
                setIsSignup(!isSignup);
                setError("");
              }}
              className="font-bold underline ml-1"
              style={{ color: C.crate }}
            >
              {isSignup ? "Sign In" : "Register Now"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   IMPACT DASHBOARD
   ============================================================ */
function ImpactDashboard({ donations }) {
  const totals = useMemo(() => {
    return donations
      .filter((d) => d.status === "completed")
      .reduce(
        (acc, d) => {
          const im = estimateImpact(d);
          acc.meals += im.meals;
          acc.kg += im.kg;
          acc.co2 += im.co2;
          return acc;
        },
        { meals: 0, kg: 0, co2: 0 }
      );
  }, [donations]);

  const weekly = [
    { day: "Mon", meals: 18 },
    { day: "Tue", meals: 26 },
    { day: "Wed", meals: 14 },
    { day: "Thu", meals: 32 },
    { day: "Fri", meals: 22 },
    { day: "Sat", meals: totals.meals + 8 },
    { day: "Sun", meals: totals.meals },
  ];

  const stats = [
    { label: "Meals Saved", value: totals.meals, icon: Package },
    { label: "Kg Diverted from Waste", value: totals.kg, icon: Recycle },
    { label: "CO₂e Avoided (kg)", value: totals.co2, icon: Leaf },
  ];

  return (
    <div className="rounded-2xl p-6" style={{ background: C.crateDark }}>
      <div className="f-mono text-[11px] font-semibold tracking-widest uppercase mb-1" style={{ color: C.marigold }}>
        Ledger
      </div>
      <h2 className="f-display text-2xl font-semibold text-white mb-5">Impact Dashboard</h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl p-4" style={{ background: "rgba(255,255,255,0.06)" }}>
            <s.icon size={18} color={C.marigold} />
            <div className="f-display text-3xl font-semibold text-white mt-2">{s.value}</div>
            <div className="f-body text-xs text-white/70 mt-1">{s.label}</div>
          </div>
        ))}
      </div>
      <div className="rounded-xl p-3" style={{ background: "rgba(255,255,255,0.06)" }}>
        <div className="f-mono text-[10px] text-white/60 uppercase mb-2 px-1">Meals saved — last 7 days</div>
        <div style={{ height: 120 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weekly}>
              <XAxis dataKey="day" stroke="#ffffff80" fontSize={10} tickLine={false} axisLine={false} />
              <Tooltip
                cursor={{ fill: "rgba(255,255,255,0.08)" }}
                contentStyle={{ background: C.ink, border: "none", borderRadius: 8, fontSize: 12 }}
                labelStyle={{ color: C.marigold }}
              />
              <Bar dataKey="meals" fill={C.marigold} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   DONOR / RESTAURANT VIEW
   ============================================================ */
function BadgeStamps({ count }) {
  const tiers = [
    { name: "Food Saver", threshold: 0 },
    { name: "Food Hero", threshold: 10 },
    { name: "Champion", threshold: 30 },
  ];
  return (
    <div className="flex flex-wrap gap-3">
      {tiers.map((t, i) => {
        const active = count >= t.threshold;
        return (
          <div key={t.name} className="flex items-center gap-3">
            <div
              className="stamp w-16 h-16 rounded-full flex flex-col items-center justify-center"
              style={{ color: active ? C.crate : C.line, background: active ? "rgba(47,82,51,0.06)" : "transparent" }}
            >
              <Award size={18} color={active ? C.crate : C.line} />
              <span
                className="f-mono text-[8px] font-bold uppercase mt-0.5 text-center leading-none"
                style={{ color: active ? C.crate : C.line }}
              >
                {t.name.split(" ")[0]}
              </span>
            </div>
            {i < tiers.length - 1 && <ChevronRight size={14} color={C.line} />}
          </div>
        );
      })}
    </div>
  );
}

function NewListingForm({ onCreate, userLocation }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    foodName: "",
    category: "prepared",
    quantity: "",
    unit: "servings",
    location: userLocation || "",
    windowHrs: 6,
    pickupWindow: "",
    recipientType: "ngo",
    discountAudience: "public",
    discountPercent: 50,
    discountLimit: 1,
  });

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target?.value ?? e }));

  const submit = async () => {
    if (!form.foodName || !form.quantity || !form.location) return;
    await onCreate({
      foodName: form.foodName,
      category: form.category,
      quantity: Number(form.quantity),
      unit: form.unit,
      location: form.location,
      windowHrs: Number(form.windowHrs),
      expiryAt: now() + Number(form.windowHrs) * HR,
      pickupWindow: form.pickupWindow || "Flexible",
      recipientType: form.recipientType,
      discount:
        form.recipientType === "discount"
          ? { audience: form.discountAudience, percent: Number(form.discountPercent), limitPerPerson: Number(form.discountLimit) }
          : null,
    });
    setForm((f) => ({ ...f, foodName: "", quantity: "", pickupWindow: "" }));
    setOpen(false);
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="w-full rounded-2xl border-2 border-dashed p-5 flex items-center justify-center gap-2 f-body font-semibold transition hover:bg-white/40"
        style={{ borderColor: C.line, color: C.crate }}
      >
        <Plus size={18} /> List surplus food
      </button>
    );
  }

  return (
    <div className="rounded-2xl p-5" style={{ background: C.card, border: `1px solid ${C.line}` }}>
      <div className="flex items-center justify-between mb-4">
        <div className="f-display text-lg font-semibold" style={{ color: C.ink }}>
          New crate ticket
        </div>
        <button onClick={() => setOpen(false)}>
          <X size={18} color={C.ink} />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 f-body text-sm">
        <input
          placeholder="What food is it?"
          value={form.foodName}
          onChange={set("foodName")}
          className="col-span-2 rounded-lg px-3 py-2 border"
          style={{ borderColor: C.line }}
        />
        <select value={form.category} onChange={set("category")} className="rounded-lg px-3 py-2 border" style={{ borderColor: C.line }}>
          {Object.entries(CATEGORY_META).map(([k, v]) => (
            <option key={k} value={k}>
              {v.label}
            </option>
          ))}
        </select>
        <div className="flex gap-2">
          <input
            type="number"
            placeholder="Qty"
            value={form.quantity}
            onChange={set("quantity")}
            className="w-1/2 rounded-lg px-3 py-2 border"
            style={{ borderColor: C.line }}
          />
          <select value={form.unit} onChange={set("unit")} className="w-1/2 rounded-lg px-3 py-2 border" style={{ borderColor: C.line }}>
            {["servings", "pieces", "kg"].map((u) => (
              <option key={u}>{u}</option>
            ))}
          </select>
        </div>
        <input
          placeholder="Pickup location"
          value={form.location}
          onChange={set("location")}
          className="col-span-2 rounded-lg px-3 py-2 border"
          style={{ borderColor: C.line }}
        />
        <input
          placeholder="Pickup window (e.g. 6–8 PM)"
          value={form.pickupWindow}
          onChange={set("pickupWindow")}
          className="rounded-lg px-3 py-2 border"
          style={{ borderColor: C.line }}
        />
        <div className="flex items-center gap-2">
          <Clock size={14} color={C.ink} />
          <input
            type="number"
            value={form.windowHrs}
            onChange={set("windowHrs")}
            className="w-full rounded-lg px-3 py-2 border"
            style={{ borderColor: C.line }}
          />
          <span className="text-xs" style={{ color: C.ink }}>
            hrs until expiry
          </span>
        </div>

        <div className="col-span-2 mt-1">
          <div className="f-mono text-[10px] uppercase font-semibold mb-2" style={{ color: C.ink }}>
            Who gets it
          </div>
          <div className="flex gap-2">
            {Object.entries(RECIPIENT_META).map(([k, v]) => (
              <button
                key={k}
                onClick={() => setForm((f) => ({ ...f, recipientType: k }))}
                className="flex-1 rounded-lg px-2 py-2 flex items-center justify-center gap-1 text-xs font-semibold border"
                style={{
                  borderColor: form.recipientType === k ? C.crate : C.line,
                  background: form.recipientType === k ? C.crate : "transparent",
                  color: form.recipientType === k ? "white" : C.ink,
                }}
              >
                <v.icon size={14} /> {v.label}
              </button>
            ))}
          </div>
        </div>

        {form.recipientType === "discount" && (
          <div className="col-span-2 rounded-lg p-3 mt-1" style={{ background: C.paperDark }}>
            <div className="f-mono text-[10px] uppercase font-semibold mb-2 flex items-center gap-1" style={{ color: C.marigold }}>
              <Flame size={12} /> Smart flash discount
            </div>
            <div className="grid grid-cols-3 gap-2">
              <select
                value={form.discountAudience}
                onChange={set("discountAudience")}
                className="rounded-lg px-2 py-2 border text-xs"
                style={{ borderColor: C.line }}
              >
                <option value="public">Public</option>
                <option value="students">Students</option>
                <option value="low_income">Low-income users</option>
                <option value="community">Community</option>
              </select>
              <input
                type="number"
                value={form.discountPercent}
                onChange={set("discountPercent")}
                className="rounded-lg px-2 py-2 border text-xs"
                style={{ borderColor: C.line }}
                placeholder="% off"
              />
              <input
                type="number"
                value={form.discountLimit}
                onChange={set("discountLimit")}
                className="rounded-lg px-2 py-2 border text-xs"
                style={{ borderColor: C.line }}
                placeholder="Limit/person"
              />
            </div>
          </div>
        )}
      </div>

      <button onClick={submit} className="mt-4 w-full rounded-lg py-2.5 f-body font-semibold text-white" style={{ background: C.crate }}>
        Publish listing
      </button>
    </div>
  );
}

function DonorListingCard({ d }) {
  const Meta = CATEGORY_META[d.category];
  const RMeta = RECIPIENT_META[d.recipientType];
  const statusTone = d.status === "available" ? "crate" : d.status === "claimed" ? "marigold" : "ink";
  return (
    <div className="rounded-2xl p-4" style={{ background: C.card, border: `1px solid ${C.line}` }}>
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: C.paperDark }}>
            <Meta.icon size={16} color={C.crate} />
          </div>
          <div>
            <div className="f-body font-semibold text-sm" style={{ color: C.ink }}>
              {d.foodName}
            </div>
            <div className="f-mono text-[11px]" style={{ color: C.ink, opacity: 0.6 }}>
              {d.quantity} {d.unit}
            </div>
          </div>
        </div>
        <Pill tone={statusTone}>{d.status}</Pill>
      </div>

      <div className="mt-3 space-y-1 f-body text-xs" style={{ color: C.ink, opacity: 0.75 }}>
        <div className="flex items-center gap-1">
          <MapPin size={12} /> {d.location}
        </div>
        <div className="flex items-center gap-1">
          <RMeta.icon size={12} /> {RMeta.label}
          {d.discount && ` · ${d.discount.percent}% off · ${d.discount.audience.replace("_", " ")}`}
        </div>
      </div>

      <div className="mt-3">
        <RipenessGauge donation={d} />
      </div>
    </div>
  );
}

function DonorDashboard({ currentUser, donations, onCreate }) {
  const myDonations = donations.filter((d) => d.donorId === currentUser.id || d.donorName === currentUser.name);
  const completedCount = myDonations.filter((d) => d.status === "completed").length + 2;
  const badge = badgeForCount(completedCount);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl p-5" style={{ background: C.card, border: `1px solid ${C.line}` }}>
        <SectionLabel eyebrow="Donor status" title="Your Provider Badge" />
        <BadgeStamps count={completedCount} />
        <div className="f-body text-xs mt-3" style={{ color: C.ink, opacity: 0.7 }}>
          {completedCount} verified donations · Level: <b>{badge.name}</b>
        </div>
      </div>

      <NewListingForm onCreate={onCreate} userLocation={currentUser.location} />

      <div>
        <SectionLabel eyebrow="Active tickets" title="Your published listings" />
        {myDonations.length === 0 ? (
          <EmptyState text="You have no active food listings. Click above to list surplus food." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {myDonations.map((d) => (
              <DonorListingCard key={d.id} d={d} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================
   NGO / RESCUE VIEW
   ============================================================ */
function EmptyState({ text }) {
  return (
    <div className="rounded-2xl p-6 text-center f-body text-sm" style={{ border: `1px dashed ${C.line}`, color: C.ink, opacity: 0.6 }}>
      {text}
    </div>
  );
}

function BrowseCard({ d, onClaim }) {
  const Meta = CATEGORY_META[d.category];
  const expired = d.expiryAt <= now();
  return (
    <div className="rounded-2xl p-4" style={{ background: C.card, border: `1px solid ${C.line}` }}>
      <div className="flex items-center gap-2">
        <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: C.paperDark }}>
          <Meta.icon size={16} color={C.crate} />
        </div>
        <div>
          <div className="f-body font-semibold text-sm" style={{ color: C.ink }}>
            {d.foodName}
          </div>
          <div className="f-mono text-[11px]" style={{ color: C.ink, opacity: 0.6 }}>
            {d.donorName} · {d.quantity} {d.unit}
          </div>
        </div>
      </div>
      <div className="f-body text-xs mt-2 flex items-center gap-1" style={{ color: C.ink, opacity: 0.75 }}>
        <MapPin size={12} /> {d.location} · {d.pickupWindow}
      </div>
      <div className="mt-3">
        <RipenessGauge donation={d} />
      </div>
      <button
        disabled={expired}
        onClick={() => onClaim(d.id)}
        className="mt-3 w-full rounded-lg py-2 f-body text-sm font-semibold flex items-center justify-center gap-1 disabled:opacity-40"
        style={{ background: expired ? C.line : C.crate, color: "white" }}
      >
        <Hand size={14} /> {expired ? "Expired" : "Claim donation"}
      </button>
    </div>
  );
}

function DeliveryProofFlow({ d, onUpdate, onComplete, onClose }) {
  const [otpInput, setOtpInput] = useState("");
  const proof = d.proof || { pickup: false, photo: false, otp: "", receiver: false };

  const steps = [
    { key: "pickup", label: "Pickup verification", icon: MapPin, done: proof.pickup },
    { key: "photo", label: "Delivery photo / OTP", icon: Camera, done: proof.photo && proof.otp.length === 4 },
    { key: "receiver", label: "Receiver confirmation", icon: CheckCircle2, done: proof.receiver },
  ];
  const allDone = steps.every((s) => s.done);

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="rounded-2xl w-full max-w-sm p-5" style={{ background: C.card }}>
        <div className="flex items-center justify-between mb-1">
          <div className="f-display text-lg font-semibold" style={{ color: C.ink }}>
            Delivery proof
          </div>
          <button onClick={onClose}>
            <X size={18} color={C.ink} />
          </button>
        </div>
        <div className="f-mono text-[11px] mb-4" style={{ color: C.ink, opacity: 0.6 }}>
          {d.foodName} · claimed by {d.claimedBy}
        </div>

        <div className="space-y-3">
          <StepRow icon={MapPin} label="Pickup verification" done={proof.pickup}>
            {!proof.pickup && (
              <button
                onClick={() => onUpdate(d.id, { pickup: true })}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg text-white mt-1"
                style={{ background: C.crate }}
              >
                Mark picked up
              </button>
            )}
          </StepRow>

          <StepRow icon={Camera} label="Delivery photo / OTP" done={proof.photo && proof.otp.length === 4}>
            {!(proof.photo && proof.otp.length === 4) && proof.pickup && (
              <div className="flex flex-col gap-2 w-full mt-1">
                <button
                  onClick={() => onUpdate(d.id, { photo: true })}
                  className="text-xs font-semibold px-3 py-1.5 rounded-lg border flex items-center gap-1 justify-center"
                  style={{ borderColor: C.line, color: C.ink }}
                >
                  <Camera size={12} /> {proof.photo ? "Photo attached ✓" : "Attach delivery photo"}
                </button>
                <div className="flex gap-2">
                  <input
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, "").slice(0, 4))}
                    placeholder="4-digit OTP"
                    className="flex-1 rounded-lg px-2 py-1.5 border f-mono text-xs"
                    style={{ borderColor: C.line }}
                  />
                  <button
                    onClick={() => otpInput.length === 4 && onUpdate(d.id, { otp: otpInput })}
                    className="text-xs font-semibold px-3 rounded-lg text-white flex items-center gap-1"
                    style={{ background: C.crate }}
                  >
                    <KeyRound size={12} /> Verify
                  </button>
                </div>
              </div>
            )}
          </StepRow>

          <StepRow icon={CheckCircle2} label="Receiver confirmation" done={proof.receiver}>
            {!proof.receiver && proof.photo && proof.otp.length === 4 && (
              <button
                onClick={() => onUpdate(d.id, { receiver: true })}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg text-white mt-1"
                style={{ background: C.crate }}
              >
                Confirm receiver got it
              </button>
            )}
          </StepRow>
        </div>

        <button
          disabled={!allDone}
          onClick={() => onComplete(d.id)}
          className="mt-5 w-full rounded-lg py-2.5 f-body font-semibold text-white flex items-center justify-center gap-2 disabled:opacity-30"
          style={{ background: C.tomato }}
        >
          <ShieldCheck size={16} /> Mark donation completed
        </button>
      </div>
    </div>
  );
}

function StepRow({ icon: Icon, label, done, children }) {
  return (
    <div className="rounded-xl p-3 flex items-start gap-3" style={{ background: done ? "rgba(47,82,51,0.08)" : C.paperDark }}>
      <div
        className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
        style={{ background: done ? C.crate : "white", border: `1px solid ${done ? C.crate : C.line}` }}
      >
        <Icon size={13} color={done ? "white" : C.ink} />
      </div>
      <div className="flex-1">
        <div className="f-body text-xs font-semibold" style={{ color: C.ink }}>
          {label} {done && "✓"}
        </div>
        {children}
      </div>
    </div>
  );
}

function NgoDashboard({ currentUser, donations, onClaim, onUpdateProof, onCompleteDonation }) {
  const [proofFor, setProofFor] = useState(null);
  const [query, setQuery] = useState("");

  const available = donations
    .filter((d) => d.status === "available" && d.expiryAt > now())
    .filter((d) => d.foodName.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => urgencyPct(a) - urgencyPct(b));

  const claimed = donations.filter((d) => d.status === "claimed" && d.claimedBy === currentUser.name);

  return (
    <div className="space-y-6">
      <div>
        <SectionLabel eyebrow="Nearby crates" title="Available surplus food" />
        <div className="flex items-center gap-2 rounded-lg px-3 py-2 mb-3 border" style={{ borderColor: C.line, background: C.card }}>
          <Search size={14} color={C.ink} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search available food items..."
            className="flex-1 bg-transparent outline-none f-body text-sm"
            style={{ color: C.ink }}
          />
        </div>
        {available.length === 0 ? (
          <EmptyState text="Nothing urgent right now — check back soon." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {available.map((d) => (
              <BrowseCard key={d.id} d={d} onClaim={(id) => onClaim(id, currentUser.name)} />
            ))}
          </div>
        )}
      </div>

      <div>
        <SectionLabel eyebrow="In progress" title="Your claimed rescues" />
        {claimed.length === 0 ? (
          <EmptyState text="No active claims. Claim an available crate above to start rescue." />
        ) : (
          <div className="space-y-2">
            {claimed.map((d) => {
              const p = d.proof || {};
              const stepsDone = [p.pickup, p.photo && p.otp?.length === 4, p.receiver].filter(Boolean).length;
              return (
                <button
                  key={d.id}
                  onClick={() => setProofFor(d)}
                  className="w-full rounded-2xl p-4 flex items-center justify-between text-left"
                  style={{ background: C.card, border: `1px solid ${C.line}` }}
                >
                  <div>
                    <div className="f-body text-sm font-semibold" style={{ color: C.ink }}>
                      {d.foodName}
                    </div>
                    <div className="f-mono text-[11px]" style={{ color: C.ink, opacity: 0.6 }}>
                      {d.donorName} · proof step {stepsDone}/3
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Truck size={16} color={C.marigold} />
                    <ChevronRight size={16} color={C.ink} />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {proofFor && (
        <DeliveryProofFlow
          d={proofFor}
          onUpdate={onUpdateProof}
          onComplete={async (id) => {
            await onCompleteDonation(id);
            setProofFor(null);
          }}
          onClose={() => setProofFor(null)}
        />
      )}
    </div>
  );
}

/* ============================================================
   MAIN APP ROUTER & LAYOUT
   ============================================================ */
export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiListDonations().then((data) => {
      setDonations(data);
      setLoading(false);
    });
  }, []);

  const handleCreate = async (payload) => {
    const created = await apiCreateDonation(payload, currentUser);
    setDonations((prev) => [created, ...prev]);
  };

  const handleClaim = async (id, ngoName) => {
    const updated = await apiClaimDonation(id, ngoName);
    setDonations((prev) => prev.map((d) => (d.id === id ? updated : d)));
  };

  const handleUpdateProof = async (id, patch) => {
    const updated = await apiUpdateProof(id, patch);
    setDonations((prev) => prev.map((d) => (d.id === id ? updated : d)));
  };

  const handleComplete = async (id) => {
    const updated = await apiCompleteDonation(id);
    setDonations((prev) => prev.map((d) => (d.id === id ? updated : d)));
  };

  if (!currentUser) {
    return (
      <>
        <FontLoad />
        <AuthModal onLoginSuccess={(user) => setCurrentUser(user)} />
      </>
    );
  }

  return (
    <div className="min-h-screen crate-texture p-4 sm:p-8" style={{ background: C.paper }}>
      <FontLoad />
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header Navigation */}
        <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b" style={{ borderColor: C.line }}>
          <div>
            <div className="f-mono text-[11px] font-bold tracking-widest uppercase flex items-center gap-1.5" style={{ color: C.crate }}>
              <Package size={14} color={C.marigold} /> Food Rescue Network
            </div>
            <h1 className="f-display text-3xl font-bold" style={{ color: C.ink }}>
              Crate Ledger
            </h1>
          </div>

          {/* User Account Strip */}
          <div className="flex items-center gap-3 bg-white px-3 py-2 rounded-xl border" style={{ borderColor: C.line }}>
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white" style={{ background: C.crate }}>
              {currentUser.role === "donor" ? <Store size={15} /> : <Building2 size={15} />}
            </div>
            <div>
              <div className="f-body text-xs font-bold leading-tight" style={{ color: C.ink }}>
                {currentUser.name}
              </div>
              <div className="f-mono text-[10px] uppercase font-semibold" style={{ color: C.marigold }}>
                {currentUser.role === "donor" ? "Restaurant / Provider" : "NGO / Rescuer"}
              </div>
            </div>
            <button
              onClick={() => setCurrentUser(null)}
              title="Sign Out"
              className="ml-2 p-1.5 rounded-lg hover:bg-slate-100 transition"
              style={{ color: C.tomato }}
            >
              <LogOut size={16} />
            </button>
          </div>
        </header>

        {/* Global Impact Dashboard */}
        <ImpactDashboard donations={donations} />

        {/* Role-Based Dashboard View */}
        {loading ? (
          <div className="py-12 text-center f-mono text-sm" style={{ color: C.ink, opacity: 0.6 }}>
            Syncing ledger...
          </div>
        ) : currentUser.role === "donor" ? (
          <DonorDashboard currentUser={currentUser} donations={donations} onCreate={handleCreate} />
        ) : (
          <NgoDashboard
            currentUser={currentUser}
            donations={donations}
            onClaim={handleClaim}
            onUpdateProof={handleUpdateProof}
            onCompleteDonation={handleComplete}
          />
        )}
      </div>
    </div>
  );
}