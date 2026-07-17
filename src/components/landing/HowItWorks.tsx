
export function HowItWorks() {
  const steps = [
    {
      number: "01",
      icon: (
        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      ),
      title: "Create Your Account",
      description:
        "Sign up for free in under 2 minutes. Verify your email and set up your secure wallet to get started.",
      color: "from-[#0F4C81] to-[#1a6db5]",
      accent: "#0F4C81",
    },
    {
      number: "02",
      icon: (
        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      ),
      title: "Submit Your Gift Card",
      description:
        "Select the gift card brand, country, and type. Enter the card value and upload clear images of the card.",
      color: "from-[#00A86B] to-[#00c97e]",
      accent: "#00A86B",
    },
    {
      number: "03",
      icon: (
        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      title: "We Verify &amp; Approve",
      description:
        "Our team manually verifies every card to ensure authenticity. You'll receive real-time status updates throughout.",
      color: "from-[#F5B041] to-[#f7c56e]",
      accent: "#F5B041",
    },
    {
      number: "04",
      icon: (
        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      title: "Get Paid Instantly",
      description:
        "Once approved, your wallet is credited immediately. Withdraw directly to your bank account at any time.",
      color: "from-[#7c3aed] to-[#9d5cf5]",
      accent: "#7c3aed",
    },
  ];

  return (
    <section id="how-it-works" className="py-20 lg:py-28 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <span className="inline-block bg-[#0F4C81]/10 text-[#0F4C81] text-sm font-semibold px-4 py-1.5 rounded-full mb-4">
            Simple Process
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 mb-5">
            How It Works
          </h2>
          <p className="text-lg text-gray-500 max-w-2xl mx-auto leading-relaxed">
            Trading your gift cards has never been easier. Follow these four simple
            steps and get paid in minutes.
          </p>
        </div>

        {/* Steps grid */}
        <div className="relative">
          {/* Connector line (desktop) */}
          <div className="hidden lg:block absolute top-16 left-[12.5%] right-[12.5%] h-0.5 bg-gradient-to-r from-[#0F4C81] via-[#00A86B] via-[#F5B041] to-[#7c3aed] opacity-20" />

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <div
                key={step.number}
                className="relative flex flex-col items-center text-center group"
              >
                {/* Number badge */}
                <div
                  className={`relative w-16 h-16 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center text-white shadow-lg mb-6 group-hover:-translate-y-1 transition-transform duration-300`}
                  style={{ boxShadow: `0 8px 24px ${step.accent}30` }}
                >
                  {step.icon}
                  <span
                    className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-white border-2 flex items-center justify-center text-xs font-extrabold"
                    style={{ borderColor: step.accent, color: step.accent }}
                  >
                    {index + 1}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-gray-900 mb-3">{step.title}</h3>
                <p
                  className="text-gray-500 text-sm leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: step.description }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center mt-16">
          <a
            href="/register"
            className="inline-flex items-center gap-2 bg-[#0F4C81] hover:bg-[#0a3660] text-white font-semibold px-8 py-4 rounded-xl transition-all duration-200 shadow-lg shadow-[#0F4C81]/20 hover:-translate-y-0.5"
          >
            Get Started for Free
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
}
  