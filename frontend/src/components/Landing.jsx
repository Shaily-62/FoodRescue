import React from "react";
import {
  Package,
  Building2,
  Store,
  ArrowRight,
  ShieldCheck,
  Clock,
  HeartHandshake,
  Recycle,
  Sparkles,
  ChevronRight,
  MapPin,
  CheckCircle2,
} from "lucide-react";

/* ============================================================
   DESIGN TOKENS — "Produce Crate Ledger"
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

export default function Landing({ onGetStarted, onLoginClick }) {
  return (
    <div className="min-h-screen crate-texture f-body" style={{ background: C.paper, color: C.ink }}>
      {/* Font & Global Styles */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Oswald:wght@500;600;700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;600&display=swap');
        .f-display { font-family: 'Oswald', sans-serif; letter-spacing: 0.02em; }
        .f-body { font-family: 'Inter', sans-serif; }
        .f-mono { font-family: 'IBM Plex Mono', monospace; }
        .crate-texture {
          background-image: radial-gradient(${C.line} 1px, transparent 1px);
          background-size: 14px 14px;
        }
        .stamp-hero {
          border: 2px dashed ${C.crate};
          transform: rotate(-3deg);
        }
      `}</style>

      {/* Navigation Header */}
      <header className="max-w-6xl mx-auto px-4 sm:px-8 py-6 flex items-center justify-between border-b" style={{ borderColor: C.line }}>
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white" style={{ background: C.crate }}>
            <Package size={22} color={C.marigold} />
          </div>
          <div>
            <span className="f-display text-2xl font-bold tracking-tight block leading-none" style={{ color: C.ink }}>
              Crate Ledger
            </span>
            <span className="f-mono text-[10px] font-semibold tracking-widest uppercase" style={{ color: C.crate }}>
              Food Rescue Network
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onLoginClick()}
            className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition border"
            style={{ borderColor: C.line, background: C.card, color: C.ink }}
          >
            Sign In
          </button>
          <button
            onClick={() => onGetStarted("donor")}
            className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white transition flex items-center gap-1.5 shadow-sm"
            style={{ background: C.crate }}
          >
            Get Started <ArrowRight size={14} />
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-8 py-12 sm:py-20 text-center sm:text-left grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border bg-white/60" style={{ borderColor: C.line }}>
            <Sparkles size={14} color={C.marigold} />
            <span className="f-mono text-xs font-semibold uppercase" style={{ color: C.crate }}>
              Zero-Waste Hyperlocal Logistics
            </span>
          </div>

          <h1 className="f-display text-4xl sm:text-6xl font-extrabold leading-none uppercase" style={{ color: C.ink }}>
            Turn Surplus Meals Into <span style={{ color: C.crate }}>Community Impact.</span>
          </h1>

          <p className="text-base sm:text-lg max-w-xl leading-relaxed" style={{ color: C.ink, opacity: 0.85 }}>
            A real-time ledger connecting restaurants, bakeries, and grocery providers with local rescue NGOs. Track food freshness, coordinate instant pickups, and verify distribution with end-to-end delivery proof.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
            <button
              onClick={() => onGetStarted("donor")}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2 shadow-md transition hover:opacity-95"
              style={{ background: C.crate }}
            >
              <Store size={18} /> Join as Restaurant / Donor
            </button>
            <button
              onClick={() => onGetStarted("ngo")}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 border transition hover:bg-white/50"
              style={{ borderColor: C.crate, color: C.crate, background: C.card }}
            >
              <Building2 size={18} /> Register as Rescue NGO
            </button>
          </div>

          <div className="pt-4 flex flex-wrap items-center justify-center sm:justify-start gap-6 text-xs f-mono font-semibold" style={{ opacity: 0.7 }}>
            <span className="flex items-center gap-1.5"><ShieldCheck size={14} color={C.crate} /> OTP Verified Delivery</span>
            <span className="flex items-center gap-1.5"><Clock size={14} color={C.marigold} /> Ripeness Timer</span>
            <span className="flex items-center gap-1.5"><Recycle size={14} color={C.crate} /> Automated CO₂ Tracking</span>
          </div>
        </div>

        {/* Hero Card Preview */}
        <div className="lg:col-span-5 relative">
          <div className="rounded-2xl p-6 shadow-xl relative z-10" style={{ background: C.card, border: `2px solid ${C.line}` }}>
            <div className="flex items-center justify-between mb-4 border-b pb-3" style={{ borderColor: C.line }}>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ background: C.tomato }}></div>
                <div className="w-3 h-3 rounded-full" style={{ background: C.marigold }}></div>
                <div className="w-3 h-3 rounded-full" style={{ background: C.crate }}></div>
              </div>
              <span className="f-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded" style={{ background: C.paperDark, color: C.ink }}>
                Live Ticket #1042
              </span>
            </div>

            <div className="space-y-4">
              <div>
                <span className="f-mono text-[10px] uppercase tracking-wider font-semibold" style={{ color: C.marigold }}>
                  Green Table Bistro
                </span>
                <h3 className="f-display text-xl font-bold" style={{ color: C.ink }}>
                  Vegetable Biryani Trays (12 Servings)
                </h3>
              </div>

              <div className="p-3 rounded-xl space-y-2 text-xs" style={{ background: C.paperDark }}>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1 font-medium"><MapPin size={12} /> Sector 17, Chandigarh</span>
                  <span className="font-semibold" style={{ color: C.crate }}>NGO Direct</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1 font-medium"><Clock size={12} /> Pickup Window: 6 PM - 8 PM</span>
                  <span className="f-mono font-bold" style={{ color: C.tomato }}>4h remaining</span>
                </div>
              </div>

              {/* Fake Ripeness Bar */}
              <div>
                <div className="flex items-center justify-between text-[10px] f-mono font-bold mb-1">
                  <span>FRESHNESS GAUGE</span>
                  <span style={{ color: C.crate }}>80% OPTIMAL</span>
                </div>
                <div className="flex gap-1">
                  <div className="h-2 flex-1 rounded-sm" style={{ background: C.crate }}></div>
                  <div className="h-2 flex-1 rounded-sm" style={{ background: C.crate }}></div>
                  <div className="h-2 flex-1 rounded-sm" style={{ background: C.crate }}></div>
                  <div className="h-2 flex-1 rounded-sm" style={{ background: C.crate }}></div>
                  <div className="h-2 flex-1 rounded-sm" style={{ background: C.line }}></div>
                </div>
              </div>

              <button
                onClick={() => onGetStarted("ngo")}
                className="w-full py-2.5 rounded-lg f-body text-xs font-semibold text-white flex items-center justify-center gap-1"
                style={{ background: C.crate }}
              >
                Claim This Crate <ChevronRight size={14} />
              </button>
            </div>
          </div>

          {/* Decorative Stamp Background */}
          <div className="absolute -bottom-4 -right-4 stamp-hero p-4 rounded-xl hidden sm:block bg-white/40 z-0">
            <span className="f-mono text-xs font-bold uppercase tracking-widest" style={{ color: C.crate }}>
              VERIFIED LEDGER
            </span>
          </div>
        </div>
      </section>

      {/* Impact Numbers Banner */}
      <section style={{ background: C.crateDark }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-10 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div>
            <div className="f-display text-3xl sm:text-4xl font-bold text-white">1,420+</div>
            <div className="f-body text-xs text-white/70 mt-1">Meals Diverted</div>
          </div>
          <div>
            <div className="f-display text-3xl sm:text-4xl font-bold" style={{ color: C.marigold }}>
              580 kg
            </div>
            <div className="f-body text-xs text-white/70 mt-1">Food Waste Prevented</div>
          </div>
          <div>
            <div className="f-display text-3xl sm:text-4xl font-bold text-white">1.45 Tons</div>
            <div className="f-body text-xs text-white/70 mt-1">CO₂e Offset</div>
          </div>
          <div>
            <div className="f-display text-3xl sm:text-4xl font-bold" style={{ color: C.marigold }}>
              100%
            </div>
            <div className="f-body text-xs text-white/70 mt-1">Proof Verified</div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-8 py-16">
        <div className="text-center max-w-xl mx-auto mb-12">
          <span className="f-mono text-xs font-bold tracking-widest uppercase" style={{ color: C.marigold }}>
            Two Sides, One Mission
          </span>
          <h2 className="f-display text-3xl sm:text-4xl font-bold mt-1" style={{ color: C.ink }}>
            How Crate Ledger Works
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* For Restaurants */}
          <div className="rounded-2xl p-6 sm:p-8 space-y-4" style={{ background: C.card, border: `1px solid ${C.line}` }}>
            <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white" style={{ background: C.crate }}>
              <Store size={22} />
            </div>
            <h3 className="f-display text-2xl font-bold" style={{ color: C.ink }}>
              For Restaurants & Businesses
            </h3>
            <ul className="space-y-3 text-sm" style={{ color: C.ink, opacity: 0.85 }}>
              <li className="flex items-start gap-2">
                <CheckCircle2 size={16} color={C.crate} className="shrink-0 mt-0.5" />
                <span><b>Post surplus in 30 seconds</b> — specify quantity, expiry window, and pickup instructions.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 size={16} color={C.crate} className="shrink-0 mt-0.5" />
                <span><b>Automated Flash Discounts</b> — optional public student & low-income flash discounts.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 size={16} color={C.crate} className="shrink-0 mt-0.5" />
                <span><b>Earn Recognition Badges</b> — unlock Food Saver, Hero, and Champion provider stamps.</span>
              </li>
            </ul>
            <button
              onClick={() => onGetStarted("donor")}
              className="w-full mt-2 py-2.5 rounded-lg text-xs font-semibold border flex items-center justify-center gap-1"
              style={{ borderColor: C.crate, color: C.crate }}
            >
              Start Donating Food <ChevronRight size={14} />
            </button>
          </div>

          {/* For NGOs */}
          <div className="rounded-2xl p-6 sm:p-8 space-y-4" style={{ background: C.card, border: `1px solid ${C.line}` }}>
            <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white" style={{ background: C.crateDark }}>
              <HeartHandshake size={22} color={C.marigold} />
            </div>
            <h3 className="f-display text-2xl font-bold" style={{ color: C.ink }}>
              For Rescue NGOs & Communities
            </h3>
            <ul className="space-y-3 text-sm" style={{ color: C.ink, opacity: 0.85 }}>
              <li className="flex items-start gap-2">
                <CheckCircle2 size={16} color={C.crate} className="shrink-0 mt-0.5" />
                <span><b>Real-time Ripeness Alerts</b> — filter available crates by urgency and distance.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 size={16} color={C.crate} className="shrink-0 mt-0.5" />
                <span><b>One-Click Claim System</b> — hold crates instantly to avoid food spoilage.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 size={16} color={C.crate} className="shrink-0 mt-0.5" />
                <span><b>Transparent Delivery Proof</b> — complete 3-step OTP photo verification on completion.</span>
              </li>
            </ul>
            <button
              onClick={() => onGetStarted("ngo")}
              className="w-full mt-2 py-2.5 rounded-lg text-xs font-semibold text-white flex items-center justify-center gap-1"
              style={{ background: C.crate }}
            >
              Register Rescue NGO <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </section>

      {/* Footer Callout */}
      <footer className="border-t py-8 px-4 sm:px-8 text-center" style={{ borderColor: C.line, background: C.paperDark }}>
        <div className="max-w-xl mx-auto space-y-3">
          <div className="f-display text-xl font-bold" style={{ color: C.ink }}>
            Ready to reduce waste in your local neighborhood?
          </div>
          <div className="flex justify-center gap-4 text-xs font-semibold">
            <button onClick={() => onGetStarted("donor")} className="underline" style={{ color: C.crate }}>
              Sign Up as Restaurant
            </button>
            <span>·</span>
            <button onClick={() => onGetStarted("ngo")} className="underline" style={{ color: C.crate }}>
              Sign Up as NGO
            </button>
            <span>·</span>
            <button onClick={() => onLoginClick()} className="underline" style={{ color: C.ink }}>
              Sign In
            </button>
          </div>
          <p className="f-mono text-[10px] pt-4" style={{ color: C.ink, opacity: 0.5 }}>
            © 2026 Crate Ledger · Zero Waste Food Logistics Network
          </p>
        </div>
      </footer>
    </div>
  );
}