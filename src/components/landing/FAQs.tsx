
import { useState } from "react";

interface FAQItem {
  question: string;
  answer: string;
}

const faqs: FAQItem[] = [
  {
    question: "How does De Nick E-Hub work?",
    answer:
      "It's simple! Create a free account, select your gift card brand and details, upload clear images of your card, and submit your trade. Our team reviews and verifies every card manually before processing your payment.",
  },
  {
    question: "How long does it take to process my trade?",
    answer:
      "Most trades are reviewed and processed within 30 minutes to 2 hours during business hours. You will receive real-time notifications at every step of the process.",
  },
  {
    question: "What gift card brands do you accept?",
    answer:
      "We accept a wide range of popular gift cards including Amazon, iTunes, Google Play, Steam, Visa, Walmart, Target, eBay, and many more. Check our exchange rates page for the full list and current rates.",
  },
  {
    question: "How do I receive my payment?",
    answer:
      "Once your trade is approved, your wallet is credited instantly. You can then request a withdrawal to your bank account at any time. Withdrawals are typically processed within 24 hours.",
  },
  {
    question: "Is my information safe with De Nick E-Hub?",
    answer:
      "Absolutely. We use industry-standard encryption, secure authentication, and strict data privacy practices. Your personal and banking information is protected at all times.",
  },
  {
    question: "What happens if my trade is rejected?",
    answer:
      "If your trade is rejected, you will receive a notification with the reason. Common reasons include unclear images, invalid card details, or an already-redeemed card. You can resubmit with corrected information.",
  },
  {
    question: "Are there any fees for withdrawals?",
    answer:
      "We charge a small, transparent processing fee on withdrawals. The exact fee is displayed before you confirm your withdrawal request so there are never any surprises.",
  },
  {
    question: "What is the minimum withdrawal amount?",
    answer:
      "The minimum withdrawal amount is displayed in your wallet dashboard. We keep the threshold low to ensure you can access your funds quickly and conveniently.",
  },
];

export function FAQs() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faqs" className="py-20 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-14">
          <span className="inline-block px-4 py-1.5 rounded-full text-sm font-semibold bg-[#0F4C81]/10 text-[#0F4C81] dark:bg-[#0F4C81]/20 dark:text-blue-300 mb-4">
            Got Questions?
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white">
            Frequently Asked Questions
          </h2>
          <p className="mt-4 text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Everything you need to know about trading your gift cards on De Nick E-Hub.
          </p>
        </div>

        {/* Accordion */}
        <div className="space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={index}
                className={`rounded-xl border transition-all duration-200 overflow-hidden ${
                  isOpen
                    ? "border-[#0F4C81] bg-white dark:bg-gray-800 shadow-md"
                    : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
                }`}
              >
                <button
                  onClick={() => toggle(index)}
                  className="w-full flex items-center justify-between px-6 py-5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] focus-visible:ring-offset-2 rounded-xl"
                  aria-expanded={isOpen}
                >
                  <span
                    className={`text-base font-semibold pr-4 ${
                      isOpen
                        ? "text-[#0F4C81] dark:text-blue-300"
                        : "text-gray-900 dark:text-white"
                    }`}
                  >
                    {faq.question}
                  </span>
                  <span
                    className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center transition-colors duration-200 ${
                      isOpen
                        ? "bg-[#0F4C81] text-white"
                        : "bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400"
                    }`}
                  >
                    <svg
                      className={`w-3.5 h-3.5 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2.5}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </span>
                </button>

                <div
                  className={`overflow-hidden transition-all duration-300 ease-in-out ${
                    isOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
                  }`}
                >
                  <p className="px-6 pb-5 text-gray-600 dark:text-gray-400 text-base leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* CTA */}
        <div className="mt-12 text-center">
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Still have questions? We are here to help.
          </p>
          <a
            href="#contact"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0F4C81] text-white font-semibold hover:bg-[#0d3d6b] transition-colors duration-200 shadow-lg shadow-[#0F4C81]/20"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            Contact Support
          </a>
        </div>
      </div>
    </section>
  );
}
  