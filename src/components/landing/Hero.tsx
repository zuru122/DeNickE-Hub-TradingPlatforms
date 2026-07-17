
import { Link } from "react-router-dom";

export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden bg-gradient-to-br from-[#0F4C81] via-[#0a3660] to-[#072a4a]">
      {/* Decorative background blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-[#00A86B]/10 blur-3xl" />
        <div className="absolute top-1/2 -left-40 w-80 h-80 rounded-full bg-[#F5B041]/10 blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-72 h-72 rounded-full bg-[#00A86B]/10 blur-3xl" />
        {/* Grid pattern overlay */}
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage:
              "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left column — copy */}
          <div className="text-white">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2 mb-8">
              <span className="w-2 h-2 rounded-full bg-[#00A86B] animate-pulse" />
              <span className="text-sm font-medium text-white/90">
                Trusted Gift Card Trading Platform
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight mb-6">
              Sell Your Gift Cards{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00A86B] to-[#00d688]">
                Instantly
              </span>{" "}
              &amp; Securely
            </h1>

            <p className="text-lg sm:text-xl text-white/70 leading-relaxed mb-10 max-w-xl">
              De Nick E-Hub gives you the best exchange rates for your unused gift cards.
              Fast payouts, zero hassle — trade Amazon, iTunes, Google Play, Steam, and
              more in minutes.
            </p>

            {/* CTA buttons */}
            <div className="flex flex-col sm:flex-row gap-4 mb-12">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 bg-[#00A86B] hover:bg-[#008f5a] text-white font-semibold px-8 py-4 rounded-xl transition-all duration-200 shadow-lg shadow-[#00A86B]/30 hover:shadow-[#00A86B]/50 hover:-translate-y-0.5"
              >
                Start Trading Now
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 text-white font-semibold px-8 py-4 rounded-xl transition-all duration-200"
              >
                Sign In
              </Link>
            </div>

            {/* Trust stats */}
            <div className="grid grid-cols-3 gap-6">
              {[
                { value: "10K+", label: "Happy Customers" },
                { value: "₦500M+", label: "Paid Out" },
                { value: "99.2%", label: "Satisfaction Rate" },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="text-2xl sm:text-3xl font-extrabold text-white">{stat.value}</p>
                  <p className="text-sm text-white/60 mt-1">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right column — card mockup */}
          <div className="relative flex justify-center lg:justify-end">
            {/* Glow */}
            <div className="absolute inset-0 bg-[#00A86B]/20 blur-3xl rounded-full scale-75" />

            <div className="relative w-full max-w-sm">
              {/* Main card */}
              <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-6 shadow-2xl">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <p className="text-white/60 text-xs font-medium uppercase tracking-widest">
                      Wallet Balance
                    </p>
                    <p className="text-white text-3xl font-extrabold mt-1">₦124,500.00</p>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-[#00A86B]/20 flex items-center justify-center">
                    <svg className="w-6 h-6 text-[#00A86B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                    </svg>
                  </div>
                </div>

                {/* Recent trade */}
                <div className="bg-white/10 rounded-2xl p-4 mb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#F5B041]/20 flex items-center justify-center text-lg">
                        🎁
                      </div>
                      <div>
                        <p className="text-white font-semibold text-sm">Amazon USA</p>
                        <p className="text-white/50 text-xs">$100 • E-code</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[#00A86B] font-bold text-sm">+₦150,000</p>
                      <span className="inline-block bg-[#00A86B]/20 text-[#00A86B] text-xs font-medium px-2 py-0.5 rounded-full mt-1">
                        Paid
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-white/10 rounded-2xl p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center text-lg">
                        🎵
                      </div>
                      <div>
                        <p className="text-white font-semibold text-sm">iTunes UK</p>
                        <p className="text-white/50 text-xs">£50 • Physical</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[#F5B041] font-bold text-sm">₦38,500</p>
                      <span className="inline-block bg-[#F5B041]/20 text-[#F5B041] text-xs font-medium px-2 py-0.5 rounded-full mt-1">
                        Processing
                      </span>
                    </div>
                  </div>
                </div>

                {/* Rate preview */}
                <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
                  <p className="text-white/50 text-xs">Current Rate: Amazon USA $100+</p>
                  <p className="text-white font-bold text-sm">₦1,500/$</p>
                </div>
              </div>

              {/* Floating badges */}
              <div className="absolute -top-4 -right-4 bg-[#00A86B] text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg shadow-[#00A86B]/40 animate-bounce">
                🔒 Secure
              </div>
              <div className="absolute -bottom-4 -left-4 bg-white text-[#0F4C81] text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                ⚡ Instant Payout
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom wave */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
          <path
            d="M0 80L48 72C96 64 192 48 288 42.7C384 37.3 480 42.7 576 48C672 53.3 768 58.7 864 56C960 53.3 1056 42.7 1152 37.3C1248 32 1344 32 1392 32L1440 32V80H1392C1344 80 1248 80 1152 80C1056 80 960 80 864 80C768 80 672 80 576 80C480 80 384 80 288 80C192 80 96 80 48 80H0Z"
            fill="white"
          />
        </svg>
      </div>
    </section>
  );
}
  