import React, { useState, useEffect, useMemo, use } from "react";
import {
  Package, MapPin, Clock, Search, Hand, Truck, ShieldCheck, Award,
  Flame, Users, Building2, Coins, Camera, CheckCircle2, Leaf, Apple,
  Wheat, Carrot, BarChart3, Recycle, Plus, X, ChevronRight, KeyRound,
} from "lucide-react";
import { BarChart, Bar, XAxis, ResponsiveContainer, Tooltip } from "recharts";

/* ============================================================
   DESIGN TOKENS — "Produce Crate Ledger"
   Paper + deep crate-green + marigold urgency + tomato alert.
   Display type: Oswald (stencil/stamped feel), Body: Inter,
   Data/codes: IBM Plex Mono.
   Signature element: the Ripeness Gauge — a segmented freshness
   bar on every listing, and rubber-stamp Donor Badges.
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
   MOCK "API" LAYER — swap these for real fetch() calls later.
   Signatures are written the way a REST backend would return
   them, so wiring a real API means replacing the function
   bodies, not the calling code.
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

let _id = 100;
const seedDonation = (overrides) => ({
  id: "don_" + _id++,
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
    donorName: "Fresh Fruit Co.",
    foodName: "Overripe bananas & papayas",
    category: "fruits",
    quantity: 25,
    unit: "kg",
    windowHrs: 8,
    expiryAt: now() - HR * 0.2,
    recipientType: "ngo",
    status: "claimed",
    claimedBy: "Seva Foundation",
    proof: { pickup: true, photo: true, otp: "", receiver: false },
  }),
  seedDonation({
    donorName: "Green Table Bistro",
    foodName: "Paneer curry, packed",
    category: "prepared",
    quantity: 8,
    unit: "servings",
    windowHrs: 5,
    expiryAt: now() - HR * 5,
    recipientType: "ngo",
    status: "completed",
    claimedBy: "Seva Foundation",
    proof: { pickup: true, photo: true, otp: "4821", receiver: true },
  }),
];

const wait = (ms = 300) => new Promise((r) => setTimeout(r, ms));

async function apiListDonations() {
  await wait();
  return [...DONATIONS];
}
async function apiCreateDonation(payload) {
  await wait();
  const d = seedDonation(payload);
  DONATIONS = [d, ...DONATIONS];
  return d;
}
async function apiClaimDonation(id, claimedBy) {
  await wait(200);
  DONATIONS = DONATIONS.map((d) =>
    d.id === id
      ? { ...d, status: "claimed", claimedBy, proof: { pickup: false, photo: false, otp: "", receiver: false } }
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
  const co2 = kg * 2.5; // kg CO2e per kg food diverted, rough factor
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
      <div
        className="f-mono text-[11px] mt-1 font-semibold"
        style={{ color }}
      >
        {expired ? "EXPIRED — remove listing" : timeLeftLabel(donation).toUpperCase()}
      </div>
    </div>
  );
}

function Pill({ children, tone = "crate" }) {
  const bg = { crate: C.crate, marigold: C.marigold, tomato: C.tomato, ink: C.ink }[tone];
  return (
    <span
      className="f-mono text-[10px] font-semibold uppercase px-2 py-1 rounded-full text-white"
      style={{ background: bg }}
    >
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
   IMPACT DASHBOARD (shared strip)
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
   DONOR / PROVIDER VIEW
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

function NewListingForm({ onCreate }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    foodName: "",
    category: "prepared",
    quantity: "",
    unit: "servings",
    location: "",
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
      donorName: "You",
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
    setForm((f) => ({ ...f, foodName: "", quantity: "", location: "", pickupWindow: "" }));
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

      <button
        onClick={submit}
        className="mt-4 w-full rounded-lg py-2.5 f-body font-semibold text-white"
        style={{ background: C.crate }}
      >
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
          {d.discount && ` · ${d.discount.percent}% off · ${d.discount.audience.replace("_", " ")} · 1/${d.discount.limitPerPerson} per person`}
        </div>
      </div>

      <div className="mt-3">
        <RipenessGauge donation={d} />
      </div>
    </div>
  );
}

function DonorView({ donations, onCreate }) {
  const myDonations = donations.filter((d) => d.donorName === "You" || d.donorName === "Green Table Bistro");
  const completedCount = myDonations.filter((d) => d.status === "completed").length + 6; // seed history
  const badge = badgeForCount(completedCount);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl p-5" style={{ background: C.card, border: `1px solid ${C.line}` }}>
        <SectionLabel eyebrow="Donor status" title="Your badge" />
        <BadgeStamps count={completedCount} />
        <div className="f-body text-xs mt-3" style={{ color: C.ink, opacity: 0.7 }}>
          {completedCount} verified donations · Currently <b>{badge.name}</b>
          {badge.name !== "Champion" && ` · ${(badge.name === "Food Saver" ? 10 : 30) - completedCount} more to next tier`}
        </div>
      </div>

      <NewListingForm onCreate={onCreate} />

      <div>
        <SectionLabel eyebrow="Active tickets" title="Your listings" />
        {myDonations.length === 0 ? (
          <EmptyState text="No listings yet — every crate starts with one." />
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
   NGO / VOLUNTEER VIEW
   ============================================================ */
function EmptyState({ text }) {
  return (
    <div
      className="rounded-2xl p-6 text-center f-body text-sm"
      style={{ border: `1px dashed ${C.line}`, color: C.ink, opacity: 0.6 }}
    >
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
          {/* Step 1: pickup */}
          <StepRow icon={MapPin} label="Pickup verification" done={proof.pickup}>
            {!proof.pickup && (
              <button
                onClick={() => onUpdate(d.id, { pickup: true })}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg text-white"
                style={{ background: C.crate }}
              >
                Mark picked up
              </button>
            )}
          </StepRow>

          {/* Step 2: photo + OTP */}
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

          {/* Step 3: receiver confirmation */}
          <StepRow icon={CheckCircle2} label="Receiver confirmation" done={proof.receiver}>
            {!proof.receiver && proof.photo && proof.otp.length === 4 && (
              <button
                onClick={() => onUpdate(d.id, { receiver: true })}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg text-white"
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

function NgoView({ donations, onClaim, onUpdateProof, onCompleteDonation }) {
  const [proofFor, setProofFor] = useState(null);
  const [query, setQuery] = useState("");

  const available = donations
    .filter((d) => d.status === "available" && d.expiryAt > now())
    .filter((d) => d.foodName.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => urgencyPct(a) - urgencyPct(b));

  const claimed = donations.filter((d) => d.status === "claimed");

  return (
    <div className="space-y-6">
      <div>
        <SectionLabel eyebrow="Nearby crates" title="Available donations" />
        <div className="flex items-center gap-2 rounded-lg px-3 py-2 mb-3 border" style={{ borderColor: C.line, background: C.card }}>
          <Search size={14} color={C.ink} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search available food…"
            className="flex-1 bg-transparent outline-none f-body text-sm"
            style={{ color: C.ink }}
          />
        </div>
        {available.length === 0 ? (
          <EmptyState text="Nothing urgent right now — check back soon." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {available.map((d) => (
              <BrowseCard key={d.id} d={d} onClaim={onClaim} />
            ))}
          </div>
        )}
      </div>

      <div>
        <SectionLabel eyebrow="In progress" title="Your claimed pickups" />
        {claimed.length === 0 ? (
          <EmptyState text="No active pickups — claimed donations show up here." />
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
          d={donations.find((x) => x.id === proofFor.id) || proofFor}
          onUpdate={onUpdateProof}
          onComplete={(id) => {
            onCompleteDonation(id);
            setProofFor(null);
          }}
          onClose={() => setProofFor(null)}
        />
      )}
    </div>
  );
}

/* ============================================================
   LOGIN — mock for now. Replace handleContinue's body with a
   real Supabase auth call later; the role returned from your
   users table can plug straight into onLogin(role, name).
   ============================================================ */
function LoginPage({ onLogin }) {
  const [role, setRole] = useState(null); // "donor" | "ngo"
  const [name, setName] = useState("");

  const canContinue = role && name.trim().length > 0;

  return (
    <div className="min-h-screen crate-texture flex items-center justify-center px-4" style={{ background: C.paper }}>
      <FontLoad />
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="f-mono text-[10px] font-semibold tracking-widest uppercase" style={{ color: C.marigold }}>
            Surplus → Saved
          </div>
          <h1 className="f-display text-3xl font-bold" style={{ color: C.ink }}>
            FOOD RESCUE <span style={{ color: C.crate }}>NETWORK</span>
          </h1>
        </div>

        <div className="rounded-2xl p-5" style={{ background: C.card, border: `1px solid ${C.line}` }}>
          <div className="f-mono text-[10px] uppercase font-semibold mb-2" style={{ color: C.ink }}>
            I am a
          </div>
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setRole("donor")}
              className="flex-1 rounded-xl px-3 py-3 flex flex-col items-center gap-1 border"
              style={{
                borderColor: role === "donor" ? C.crate : C.line,
                background: role === "donor" ? C.crate : "transparent",
                color: role === "donor" ? "white" : C.ink,
              }}
            >
              <Package size={18} />
              <span className="f-body text-xs font-semibold">Donor / Provider</span>
            </button>
            <button
              onClick={() => setRole("ngo")}
              className="flex-1 rounded-xl px-3 py-3 flex flex-col items-center gap-1 border"
              style={{
                borderColor: role === "ngo" ? C.crate : C.line,
                background: role === "ngo" ? C.crate : "transparent",
                color: role === "ngo" ? "white" : C.ink,
              }}
            >
              <Building2 size={18} />
              <span className="f-body text-xs font-semibold">NGO / Volunteer</span>
            </button>
          </div>

          <div className="f-mono text-[10px] uppercase font-semibold mb-2" style={{ color: C.ink }}>
            Name
          </div>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={role === "ngo" ? "e.g. Seva Foundation" : "e.g. Green Table Bistro"}
            className="w-full rounded-lg px-3 py-2 border f-body text-sm mb-4"
            style={{ borderColor: C.line }}
          />

          <button
            disabled={!canContinue}
            onClick={() => onLogin(role, name.trim())}
            className="w-full rounded-lg py-2.5 f-body font-semibold text-white disabled:opacity-30"
            style={{ background: C.crate }}
          >
            Continue
          </button>
        </div>

        <div className="f-body text-[11px] text-center mt-4" style={{ color: C.ink, opacity: 0.5 }}>
          Mock login for now — swap for Supabase auth when ready.
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   ROOT APP
   ============================================================ */
export default function FoodRescueApp() {
  const [user, setUser] = useState(null); // { role: "donor"|"ngo", name }
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    apiListDonations().then((d) => {
      setDonations(d);
      setLoading(false);
    });
  }, [user]);

  if (!user) {
    return <LoginPage onLogin={(role, name) => setUser({ role, name })} />;
  }
  const role = user.role;

  const refresh = async () => setDonations(await apiListDonations());

  const handleCreate = async (payload) => {
    await apiCreateDonation(payload);
    refresh();
  };
  const handleClaim = async (id) => {
    await apiClaimDonation(id, "Seva Foundation");
    refresh();
  };
  const handleUpdateProof = async (id, patch) => {
    await apiUpdateProof(id, patch);
    refresh();
  };
  const handleComplete = async (id) => {
    await apiCompleteDonation(id);
    refresh();
  };

  return (
    <div className="min-h-screen crate-texture f-body" style={{ background: C.paper }}>
      <FontLoad />
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="f-mono text-[10px] font-semibold tracking-widest uppercase" style={{ color: C.marigold }}>
              Surplus → Saved
            </div>
            <h1 className="f-display text-3xl font-bold" style={{ color: C.ink }}>
              FOOD RESCUE <span style={{ color: C.crate }}>NETWORK</span>
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="f-body text-sm font-semibold" style={{ color: C.ink }}>
                {user.name}
              </div>
              <div className="f-mono text-[10px] uppercase" style={{ color: C.crate }}>
                {role === "donor" ? "Donor / Provider" : "NGO / Volunteer"}
              </div>
            </div>
            <button
              onClick={() => setUser(null)}
              className="px-3 py-1.5 rounded-full text-xs font-semibold f-body border"
              style={{ borderColor: C.line, color: C.ink }}
            >
              Log out
            </button>
          </div>
        </div>

        {loading ? (
          <div className="f-body text-sm" style={{ color: C.ink, opacity: 0.6 }}>
            Loading crates…
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              {role === "donor" ? (
                <DonorView donations={donations} onCreate={handleCreate} />
              ) : (
                <NgoView
                  donations={donations}
                  onClaim={handleClaim}
                  onUpdateProof={handleUpdateProof}
                  onCompleteDonation={handleComplete}
                />
              )}
            </div>
            <div>
              <ImpactDashboard donations={donations} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}