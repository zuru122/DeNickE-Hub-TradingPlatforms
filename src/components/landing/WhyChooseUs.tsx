
export function WhyChooseUs() {
  const features = [
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
      title: "Lightning-Fast Payouts",
      description:
        "Once your card is verified and approved, your wallet is credited immediately — no waiting days for payment.",
      color: "#F5B041",
      bg: "bg-[#F5B041]/10",
    },
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
      title: "Bank-Grade Security",
      description:
        "Your data is protected with end-to-end encryption, secure file storage, and Supabase Row-Level Security policies.",
      color: "#0F4C81",
      bg: "bg-[#0F4C81]/10",
    },
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      title: "Best Exchange Rates",
      description:
        "We continuously update our rates to give you the highest possible value for every gift card brand and denomination.",
      color: "#00A86B",
      bg: "bg-[#00A86B]/10",
    },
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
      title: "Human Verification",
      description:
        "Every card is manually reviewed by our expert team — not just automated checks — ensuring fair and accurate assessments.",
      color: "#7c3aed",
      bg: "bg-[#7c3aed]/10",
    },
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
        </svg>
      ),
      title: "Flexible Withdrawals",
      description:
        "Withdraw your balance directly to any Nigerian bank account. Multiple withdrawal requests supported with real-time tracking.",
      color: "#0F4C81",
      bg: "bg-[#0F4C81]/10",
    },
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
      title: "24/7 Support",
      description:
        "Our dedicated support team is always available to help you with any questions or issues you encounter on the platform.",
      color: "#00A86B",
      bg: "bg-[#00A86B]/10",
    },
  ];

  const brands = [
    { name: "Amazon", emoji: "📦" },
    { name: "iTunes", emoji: "🎵" },
    { name: "Google Play", emoji: "🎮" },
    { name: "Steam", emoji: "🕹️" },
    { name: "eBay", emoji: "🛒" },
    { name: "Visa", emoji: "💳" },
    { name: "Nordstrom", emoji: "👗" },
    { name: "Nike", emoji: "👟" },
  ];

  return (
    <section id="why-us" className="py-20 lg:py-28 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <span className="inline-block bg-[#00A86B]/10 text-[#00A86B] text-sm font-semibold px-4 py-1.5 rounded-full mb-4">
            Why De Nick E-Hub
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 mb-5">
            The Smarter Way to Sell Gift Cards
          </h2>
          <p className="text-lg text-gray-500 max-w-2xl mx-auto leading-relaxed">
            Thousands of customers trust us every day. Here is why De Nick E-Hub
            stands apart from the rest.
          </p>
        </div>

        {/* Features grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-20">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="bg-white rounded-2xl p-6 border border-gray-100 hover:border-gray-200 hover:shadow-lg transition-all duration-300 group"
            >
              <div
                className={`w-12 h-12 ${feature.bg} rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300`}
                style={{ color: feature.color }}
              >
                {feature.icon}
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">{feature.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>

        {/* Supported brands */}
        <div className="bg-white rounded-3xl border border-gray-100 p-8 lg:p-12">
          <div className="text-center mb-10">
            <h3 className="text-2xl font-extrabold text-gray-900 mb-3">
              Supported Gift Card Brands
            </h3>
            <p className="text-gray-500">
              We accept all major gift card brands. Don't see yours?{" "}
              <a href="#contact" className="text-[#0F4C81] font-semibold hover:underline">
                Contact us
              </a>
            </p>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-8 gap-4">
            {brands.map((brand) => (
              <div
                key={brand.name}
                className="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-gray-50 transition-colors duration-200 group cursor-default"
              >
                <span className="text-3xl group-hover:scale-110 transition-transform duration-200">
                  {brand.emoji}
                </span>
                <span className="text-xs font-medium text-gray-600 text-center leading-tight">
                  {brand.name}
                </span>
              </div>
            ))}
          </div>

          {/* Social proof bar */}
          <div className="mt-10 pt-8 border-t border-gray-100 grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
            {[
              { value: "10,000+", label: "Satisfied Customers" },
              { value: "₦500M+", label: "Total Paid Out" },
              { value: "50+", label: "Card Brands Supported" },
              { value: "< 2 hrs", label: "Avg. Processing Time" },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="text-2xl font-extrabold text-[#0F4C81]">{stat.value}</p>
                <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
  