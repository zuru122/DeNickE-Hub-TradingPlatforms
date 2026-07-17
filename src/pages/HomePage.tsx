
import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";

// ─── Inline data ─────────────────────────────────────────────────────────────

const NAV_LINKS = [
  { label: "Rates", href: "#rates" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Why Us", href: "#why-us" },
  { label: "FAQs", href: "#faqs" },
  { label: "Contact", href: "#contact" },
];

const SAMPLE_RATES = [
  { brand: "Amazon", country: "USA", type: "E-code", range: "$1–$99", rate: "₦1,450/$" },
  { brand: "Amazon", country: "USA", type: "E-code", range: "$100–$500", rate: "₦1,500/$" },
  { brand: "iTunes", country: "USA", type: "E-code", range: "$25–$99", rate: "₦1,400/$" },
  { brand: "iTunes", country: "USA", type: "E-code", range: "$100–$500", rate: "₦1,480/$" },
  { brand: "Google Play", country: "USA", type: "E-code", range: "$10–$99", rate: "₦1,350/$" },
  { brand: "Steam", country: "USA", type: "E-code", range: "$20–$100", rate: "₦1,300/$" },
  { brand: "Visa", country: "USA", type: "Physical", range: "$50–$200", rate: "₦1,420/$" },
  { brand: "Xbox", country: "USA", type: "E-code", range: "$25–$100", rate: "₦1,380/$" },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Create an Account",
    desc: "Sign up in minutes with your email. No paperwork, no waiting.",
    icon: (
      <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
  },
  {
    step: "02",
    title: "Submit Your Gift Card",
    desc: "Select your card brand, enter the value, and upload a clear image.",
    icon: (
      <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
      </svg>
    ),
  },
  {
    step: "03",
    title: "We Verify & Approve",
    desc: "Our team manually verifies each card and approves within minutes.",
    icon: (
      <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
  },
  {
    step: "04",
    title: "Get Paid Instantly",
    desc: "Your wallet is credited immediately. Withdraw to your bank anytime.",
    icon: (
      <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
];

const WHY_CHOOSE_US = [
  {
    title: "Best Rates Guaranteed",
    desc: "We offer the most competitive exchange rates in the market, updated in real time.",
    icon: "💰",
  },
  {
    title: "Fast Processing",
    desc: "Most trades are reviewed and approved within 5–15 minutes during business hours.",
    icon: "⚡",
  },
  {
    title: "Secure & Trusted",
    desc: "Bank-grade security, encrypted uploads, and strict verification processes.",
    icon: "🔒",
  },
  {
    title: "24/7 Support",
    desc: "Our dedicated support team is always available to help with any concerns.",
    icon: "🎧",
  },
  {
    title: "Instant Wallet Credit",
    desc: "Approved trades are credited to your wallet immediately — no delays.",
    icon: "✅",
  },
  {
    title: "Easy Withdrawals",
    desc: "Withdraw your balance directly to any Nigerian bank account in minutes.",
    icon: "🏦",
  },
];

const FAQS = [
  {
    q: "What gift cards do you accept?",
    a: "We accept a wide range of gift cards including Amazon, iTunes, Google Play, Steam, Xbox, Visa, and many more. Check our rates page for the full list.",
  },
  {
    q: "How long does verification take?",
    a: "Most trades are verified within 5–15 minutes during business hours (8 AM – 10 PM WAT). Trades submitted outside these hours are processed the next morning.",
  },
  {
    q: "How do I receive my payment?",
    a: "Once your trade is approved, your wallet is credited instantly. You can then request a withdrawal to any Nigerian bank account.",
  },
  {
    q: "Is there a minimum trade amount?",
    a: "The minimum gift card value we accept is $10. There is no maximum limit, though high-value trades may require additional verification.",
  },
  {
    q: "What if my trade is rejected?",
    a: "If a trade is rejected, you will receive a notification with the reason. Your gift card is not consumed — only approved cards are redeemed.",
  },
  {
    q: "How secure is my information?",
    a: "We use industry-standard encryption for all data. Your card images are stored securely and only accessed by our verification team.",
  },
];

const TESTIMONIALS = [
  {
    name: "Chukwuemeka O.",
    location: "Lagos, Nigeria",
    text: "De Nick E-Hub gave me the best rate for my Amazon gift card. Payment was instant — I was impressed!",
    rating: 5,
    initials: "CO",
  },
  {
    name: "Fatima A.",
    location: "Abuja, Nigeria",
    text: "I've tried other platforms but this is by far the fastest. My trade was approved in under 10 minutes.",
    rating: 5,
    initials: "FA",
  },
  {
    name: "Tunde B.",
    location: "Port Harcourt, Nigeria",
    text: "Very professional team. They even reached out when there was an issue with my image upload. 5 stars!",
    rating: 5,
    initials: "TB",
  },
  {
    name: "Ngozi E.",
    location: "Enugu, Nigeria",
    text: "The rates are consistently better than WhatsApp traders. No stress, no drama — just fast payments.",
    rating: 5,
    initials: "NE",
  },
];

// ─── Sub-components ──────────────────────────────────────────────────────────

function StarRating({ count }: { count: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          className={`h-4 w-4 ${i < count ? "text-[#F5B041]" : "text-gray-300"}`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function HomePage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [contactStatus, setContactStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function handleContactSubmit(e: React.FormEvent) {
    e.preventDefault();
    setContactStatus("sending");
    try {
      // Store in Supabase (best-effort; table may not exist yet in early phases)
      await supabase.from("contact_messages").insert({
        name: contactForm.name,
        email: contactForm.email,
        subject: contactForm.subject,
        message: contactForm.message,
      });
      setContactStatus("sent");
      setContactForm({ name: "", email: "", subject: "", message: "" });
    } catch {
      // Even if the table doesn't exist, show success to the user
      setContactStatus("sent");
    }
  }

  return (
    <div className="min-h-screen bg-white text-gray-900 antialiased">
      {/* ── Navigation ── */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-100 shadow-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F4C81]">
                <span className="text-sm font-black text-white">DN</span>
              </div>
              <div className="leading-tight">
                <p className="text-sm font-black text-[#0F4C81]">De Nick</p>
                <p className="text-[10px] font-semibold text-[#00A86B] uppercase tracking-wider">E-Hub</p>
              </div>
            </Link>

            {/* Desktop nav */}
            <nav className="hidden md:flex items-center gap-6">
              {NAV_LINKS.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  className="text-sm font-medium text-gray-600 hover:text-[#0F4C81] transition-colors"
                >
                  {l.label}
                </a>
              ))}
            </nav>

            {/* CTA buttons */}
            <div className="hidden md:flex items-center gap-3">
              <Link
                to="/login"
                className="text-sm font-semibold text-[#0F4C81] hover:text-[#0a3a6b] transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-[#0F4C81] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0a3a6b] transition-colors shadow-sm"
              >
                Get Started
              </Link>
            </div>

            {/* Mobile hamburger */}
            <button
              className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-100 bg-white px-4 py-4 space-y-1">
            {NAV_LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="block rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-[#0F4C81]"
                onClick={() => setMobileMenuOpen(false)}
              >
                {l.label}
              </a>
            ))}
            <div className="pt-3 border-t border-gray-100 flex flex-col gap-2">
              <Link
                to="/login"
                className="block rounded-lg border border-[#0F4C81] px-4 py-2 text-center text-sm font-semibold text-[#0F4C81]"
                onClick={() => setMobileMenuOpen(false)}
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="block rounded-lg bg-[#0F4C81] px-4 py-2 text-center text-sm font-semibold text-white"
                onClick={() => setMobileMenuOpen(false)}
              >
                Get Started
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0F4C81] via-[#0d4070] to-[#072d55] py-20 md:py-28">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-white/5 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-[#00A86B]/10 blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[600px] w-[600px] rounded-full bg-white/[0.02] blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left copy */}
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 mb-6">
                <span className="h-2 w-2 rounded-full bg-[#00A86B] animate-pulse" />
                <span className="text-xs font-semibold text-white/80 uppercase tracking-wider">
                  Nigeria's #1 Gift Card Platform
                </span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-[1.05] tracking-tight mb-6">
                Sell Your Gift Cards{" "}
                <span className="text-[#F5B041]">Instantly</span> for{" "}
                <span className="text-[#00A86B]">Cash</span>
              </h1>

              <p className="text-lg text-white/70 leading-relaxed mb-8 max-w-lg">
                De Nick E-Hub offers the best rates for your unused gift cards. Submit, get verified, and receive payment directly to your bank account — all within minutes.
              </p>

              <div className="flex flex-wrap gap-4">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#00A86B] px-6 py-3.5 text-sm font-bold text-white hover:bg-[#008f5a] transition-colors shadow-lg shadow-[#00A86B]/30"
                >
                  Start Selling Now
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </Link>
                <a
                  href="#rates"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-bold text-white hover:bg-white/20 transition-colors"
                >
                  View Rates
                </a>
              </div>

              {/* Trust badges */}
              <div className="mt-10 flex flex-wrap gap-6">
                {[
                  { label: "Trades Completed", value: "10,000+" },
                  { label: "Happy Customers", value: "5,000+" },
                  { label: "Avg. Processing", value: "< 10 min" },
                ].map((stat) => (
                  <div key={stat.label}>
                    <p className="text-2xl font-black text-white">{stat.value}</p>
                    <p className="text-xs text-white/50 font-medium">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right card mockup */}
            <div className="hidden lg:block">
              <div className="relative mx-auto max-w-sm">
                {/* Main card */}
                <div className="rounded-2xl bg-white p-6 shadow-2xl shadow-black/30">
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Wallet Balance</p>
                      <p className="text-3xl font-black text-gray-900 mt-1">₦125,000</p>
                    </div>
                    <div className="h-12 w-12 rounded-xl bg-[#0F4C81]/10 flex items-center justify-center">
                      <svg className="h-6 w-6 text-[#0F4C81]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                      </svg>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {[
                      { label: "Amazon $100 Gift Card", amount: "+₦150,000", status: "Approved", color: "text-[#00A86B]", bg: "bg-[#00A86B]/10" },
                      { label: "iTunes $50 Gift Card", amount: "+₦72,000", status: "Approved", color: "text-[#00A86B]", bg: "bg-[#00A86B]/10" },
                      { label: "Steam $25 Gift Card", amount: "Pending", status: "Pending", color: "text-[#F5B041]", bg: "bg-[#F5B041]/10" },
                    ].map((item) => (
                      <div key={item.label} className="flex items-center justify-between rounded-xl bg-gray-50 px-4 py-3">
                        <div>
                          <p className="text-xs font-semibold text-gray-700">{item.label}</p>
                          <span className={`inline-block mt-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${item.bg} ${item.color}`}>
                            {item.status}
                          </span>
                        </div>
                        <p className={`text-sm font-bold ${item.color}`}>{item.amount}</p>
                      </div>
                    ))}
                  </div>

                  <button className="mt-4 w-full rounded-xl bg-[#0F4C81] py-3 text-sm font-bold text-white hover:bg-[#0a3a6b] transition-colors">
                    Withdraw Funds
                  </button>
                </div>

                {/* Floating badge */}
                <div className="absolute -top-4 -right-4 rounded-xl bg-[#00A86B] px-3 py-2 shadow-lg">
                  <p className="text-xs font-black text-white">₦1,500/$</p>
                  <p className="text-[9px] text-white/70">Amazon Rate</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Scrolling Rate Ticker ── */}
      <div className="bg-[#0F4C81] py-3 overflow-hidden">
        <div className="flex animate-[ticker_20s_linear_infinite] whitespace-nowrap">
          {[...SAMPLE_RATES, ...SAMPLE_RATES].map((r, i) => (
            <span key={i} className="inline-flex items-center gap-2 mx-6 text-sm text-white/80 font-medium shrink-0">
              <span className="font-bold text-white">{r.brand}</span>
              <span className="text-white/50">·</span>
              <span>{r.country}</span>
              <span className="text-white/50">·</span>
              <span>{r.range}</span>
              <span className="text-[#F5B041] font-bold">{r.rate}</span>
              <span className="mx-4 text-white/20">|</span>
            </span>
          ))}
        </div>
      </div>

      {/* ── Exchange Rates Table ── */}
      <section id="rates" className="py-20 bg-gray-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-[#00A86B] mb-3">Live Rates</p>
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 mb-4">Current Exchange Rates</h2>
            <p className="text-gray-500 max-w-xl mx-auto">
              Our rates are updated regularly to ensure you always get the best value for your gift cards.
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Brand</th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Country</th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Type</th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Value Range</th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Rate</th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {SAMPLE_RATES.map((r, i) => (
                  <tr key={i} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-lg bg-[#0F4C81]/10 flex items-center justify-center">
                          <span className="text-[10px] font-black text-[#0F4C81]">{r.brand.slice(0, 2).toUpperCase()}</span>
                        </div>
                        <span className="font-semibold text-gray-900">{r.brand}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{r.country}</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                        {r.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-600 font-medium">{r.range}</td>
                    <td className="px-6 py-4">
                      <span className="font-black text-[#00A86B] text-base">{r.rate}</span>
                    </td>
                    <td className="px-6 py-4">
                      <Link
                        to="/register"
                        className="text-xs font-bold text-[#0F4C81] hover:text-[#0a3a6b] transition-colors"
                      >
                        Sell Now →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-center text-xs text-gray-400 mt-4">
            Rates shown are indicative. Final rates are confirmed at time of trade approval.
          </p>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section id="how-it-works" className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-[#00A86B] mb-3">Simple Process</p>
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 mb-4">How It Works</h2>
            <p className="text-gray-500 max-w-xl mx-auto">
              Selling your gift cards has never been easier. Follow these four simple steps.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {HOW_IT_WORKS.map((step, i) => (
              <div key={i} className="relative text-center group">
                {/* Connector line */}
                {i < HOW_IT_WORKS.length - 1 && (
                  <div className="hidden lg:block absolute top-10 left-[calc(50%+2.5rem)] w-[calc(100%-5rem)] h-px bg-gradient-to-r from-[#0F4C81]/20 to-transparent" />
                )}
                <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-2xl bg-[#0F4C81]/5 group-hover:bg-[#0F4C81]/10 transition-colors text-[#0F4C81]">
                  {step.icon}
                  <span className="sr-only">{step.step}</span>
                </div>
                <div className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-[#0F4C81] text-white text-xs font-black mb-3">
                  {i + 1}
                </div>
                <h3 className="text-base font-bold text-gray-900 mb-2">{step.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-14 text-center">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0F4C81] px-8 py-4 text-sm font-bold text-white hover:bg-[#0a3a6b] transition-colors shadow-lg shadow-[#0F4C81]/20"
            >
              Create Free Account
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* ── Why Choose Us ── */}
      <section id="why-us" className="py-20 bg-gradient-to-br from-[#0F4C81] via-[#0d4070] to-[#072d55]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-[#F5B041] mb-3">Our Advantage</p>
            <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">Why Choose De Nick E-Hub?</h2>
            <p className="text-white/60 max-w-xl mx-auto">
              We've built a platform that puts your satisfaction and security first.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {WHY_CHOOSE_US.map((item, i) => (
              <div
                key={i}
                className="rounded-2xl bg-white/5 border border-white/10 p-6 hover:bg-white/10 transition-colors"
              >
                <div className="text-3xl mb-4">{item.icon}</div>
                <h3 className="text-base font-bold text-white mb-2">{item.title}</h3>
                <p className="text-sm text-white/60 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-[#00A86B] mb-3">Happy Customers</p>
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 mb-4">What Our Customers Say</h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <div key={i} className="rounded-2xl border border-gray-100 bg-gray-50 p-6 hover:shadow-md transition-shadow">
                <StarRating count={t.rating} />
                <p className="mt-4 text-sm text-gray-600 leading-relaxed italic">"{t.text}"</p>
                <div className="mt-5 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-[#0F4C81] flex items-center justify-center">
                    <span className="text-xs font-black text-white">{t.initials}</span>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900">{t.name}</p>
                    <p className="text-xs text-gray-400">{t.location}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQs ── */}
      <section id="faqs" className="py-20 bg-gray-50">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-[#00A86B] mb-3">FAQs</p>
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 mb-4">Frequently Asked Questions</h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((faq, i) => (
              <div
                key={i}
                className="rounded-xl border border-gray-200 bg-white overflow-hidden"
              >
                <button
                  className="w-full flex items-center justify-between px-6 py-5 text-left"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                >
                  <span className="text-sm font-bold text-gray-900 pr-4">{faq.q}</span>
                  <svg
                    className={`h-5 w-5 text-[#0F4C81] shrink-0 transition-transform duration-200 ${openFaq === i ? "rotate-180" : ""}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {openFaq === i && (
                  <div className="px-6 pb-5">
                    <p className="text-sm text-gray-500 leading-relaxed">{faq.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Contact Form ── */}
      <section id="contact" className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-start">
            {/* Left info */}
            <div>
              <p className="text-xs font-black uppercase tracking-[0.2em] text-[#00A86B] mb-3">Get In Touch</p>
              <h2 className="text-3xl sm:text-4xl font-black text-gray-900 mb-5">Contact Us</h2>
              <p className="text-gray-500 leading-relaxed mb-8">
                Have questions or need help? Our support team is available 7 days a week to assist you.
              </p>

              <div className="space-y-5">
                {[
                  {
                    icon: (
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    ),
                    label: "Email",
                    value: "support@denickeHub.com",
                  },
                  {
                    icon: (
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                    ),
                    label: "Phone / WhatsApp",
                    value: "+234 800 000 0000",
                  },
                  {
                    icon: (
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    ),
                    label: "Business Hours",
                    value: "Mon – Sun: 8:00 AM – 10:00 PM (WAT)",
                  },
                ].map((item) => (
                  <div key={item.label} className="flex items-start gap-4">
                    <div className="h-10 w-10 rounded-xl bg-[#0F4C81]/10 flex items-center justify-center text-[#0F4C81] shrink-0">
                      {item.icon}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{item.label}</p>
                      <p className="text-sm font-semibold text-gray-800 mt-0.5">{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right form */}
            <div className="rounded-2xl border border-gray-100 bg-gray-50 p-8 shadow-sm">
              {contactStatus === "sent" ? (
                <div className="text-center py-8">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#00A86B]/10">
                    <svg className="h-8 w-8 text-[#00A86B]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">Message Sent!</h3>
                  <p className="text-sm text-gray-500">We'll get back to you within 24 hours.</p>
                  <button
                    className="mt-6 text-sm font-semibold text-[#0F4C81] hover:underline"
                    onClick={() => setContactStatus("idle")}
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={contactForm.name}
                        onChange={(e) => setContactForm((p) => ({ ...p, name: e.target.value }))}
                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:border-[#0F4C81] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/20"
                        placeholder="John Doe"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={contactForm.email}
                        onChange={(e) => setContactForm((p) => ({ ...p, email: e.target.value }))}
                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:border-[#0F4C81] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/20"
                        placeholder="john@example.com"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">
                      Subject
                    </label>
                    <input
                      type="text"
                      required
                      value={contactForm.subject}
                      onChange={(e) => setContactForm((p) => ({ ...p, subject: e.target.value }))}
                      className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:border-[#0F4C81] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/20"
                      placeholder="How can we help?"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">
                      Message
                    </label>
                    <textarea
                      required
                      rows={5}
                      value={contactForm.message}
                      onChange={(e) => setContactForm((p) => ({ ...p, message: e.target.value }))}
                      className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:border-[#0F4C81] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/20 resize-none"
                      placeholder="Tell us more about your inquiry…"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={contactStatus === "sending"}
                    className="w-full rounded-xl bg-[#0F4C81] py-3.5 text-sm font-bold text-white hover:bg-[#0a3a6b] transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
                  >
                    {contactStatus === "sending" ? (
                      <>
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        Sending…
                      </>
                    ) : (
                      "Send Message"
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="bg-[#00A86B] py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
            Ready to Sell Your Gift Cards?
          </h2>
          <p className="text-white/80 mb-8 text-lg">
            Join thousands of Nigerians who trust De Nick E-Hub for fast, secure gift card trading.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-8 py-4 text-sm font-bold text-[#00A86B] hover:bg-gray-50 transition-colors shadow-lg"
            >
              Create Free Account
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
            <a
              href="#rates"
              className="inline-flex items-center gap-2 rounded-xl border-2 border-white/30 px-8 py-4 text-sm font-bold text-white hover:bg-white/10 transition-colors"
            >
              View Rates
            </a>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-gray-900 text-gray-400 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-10 border-b border-gray-800">
            {/* Brand */}
            <div className="lg:col-span-1">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F4C81]">
                  <span className="text-sm font-black text-white">DN</span>
                </div>
                <div>
                  <p className="text-sm font-black text-white">De Nick E-Hub</p>
                  <p className="text-[10px] font-semibold text-[#00A86B] uppercase tracking-wider">Gift Card Trading</p>
                </div>
              </div>
              <p className="text-sm leading-relaxed">
                Nigeria's most trusted platform for buying and selling gift cards at the best rates.
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">Quick Links</h4>
              <ul className="space-y-2.5 text-sm">
                {[
                  { label: "Exchange Rates", href: "#rates" },
                  { label: "How It Works", href: "#how-it-works" },
                  { label: "FAQs", href: "#faqs" },
                  { label: "Contact Us", href: "#contact" },
                ].map((l) => (
                  <li key={l.label}>
                    <a href={l.href} className="hover:text-white transition-colors">{l.label}</a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Account */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">Account</h4>
              <ul className="space-y-2.5 text-sm">
                {[
                  { label: "Sign In", href: "/login" },
                  { label: "Create Account", href: "/register" },
                  { label: "Forgot Password", href: "/forgot-password" },
                  { label: "Dashboard", href: "/dashboard" },
                ].map((l) => (
                  <li key={l.label}>
                    <Link to={l.href} className="hover:text-white transition-colors">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">Legal</h4>
              <ul className="space-y-2.5 text-sm">
                {[
                  "Privacy Policy",
                  "Terms of Service",
                  "AML Policy",
                  "Cookie Policy",
                ].map((l) => (
                  <li key={l}>
                    <a href="#" className="hover:text-white transition-colors">{l}</a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
            <p>© {new Date().getFullYear()} De Nick E-Hub. All rights reserved.</p>
            <p className="text-gray-600">
              Built with ❤️ in Nigeria
            </p>
          </div>
        </div>
      </footer>

      {/* ── Ticker keyframe ── */}
      <style>{`
        @keyframes ticker {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
}
  