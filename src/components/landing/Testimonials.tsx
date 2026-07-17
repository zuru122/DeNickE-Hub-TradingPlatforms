
interface Testimonial {
  id: number;
  name: string;
  location: string;
  avatar: string;
  rating: number;
  text: string;
  amount: string;
  cardType: string;
}

const testimonials: Testimonial[] = [
  {
    id: 1,
    name: "Adaeze Okonkwo",
    location: "Lagos, Nigeria",
    avatar: "AO",
    rating: 5,
    text: "De Nick E-Hub is by far the fastest and most reliable platform I have used. I submitted my Amazon gift card and had cash in my wallet within the hour. Absolutely seamless!",
    amount: "$200",
    cardType: "Amazon USA",
  },
  {
    id: 2,
    name: "Chukwuemeka Nwosu",
    location: "Abuja, Nigeria",
    avatar: "CN",
    rating: 5,
    text: "I was skeptical at first, but after my first successful trade I was hooked. The rates are competitive and the customer service is top-notch. Highly recommended!",
    amount: "$500",
    cardType: "iTunes USA",
  },
  {
    id: 3,
    name: "Fatima Al-Hassan",
    location: "Kano, Nigeria",
    avatar: "FA",
    rating: 5,
    text: "The platform is very easy to navigate. I love how I can track the status of my trade in real time. The notification system keeps me updated every step of the way.",
    amount: "$150",
    cardType: "Google Play",
  },
  {
    id: 4,
    name: "Tunde Adeyemi",
    location: "Ibadan, Nigeria",
    avatar: "TA",
    rating: 4,
    text: "Great rates and quick processing. I have done over 10 trades here and each one has been smooth. The wallet system makes it easy to accumulate and withdraw funds.",
    amount: "$300",
    cardType: "Steam Gift Card",
  },
  {
    id: 5,
    name: "Ngozi Eze",
    location: "Enugu, Nigeria",
    avatar: "NE",
    rating: 5,
    text: "Finally a platform I can trust! I have tried many others but De Nick E-Hub stands out for its transparency, speed, and excellent exchange rates. Will not go anywhere else.",
    amount: "$100",
    cardType: "Walmart Gift Card",
  },
  {
    id: 6,
    name: "Segun Fashola",
    location: "Port Harcourt, Nigeria",
    avatar: "SF",
    rating: 5,
    text: "The withdrawal process is super fast. Once my trade was approved, I requested a withdrawal and it hit my bank account the same day. Truly impressive service!",
    amount: "$250",
    cardType: "eBay Gift Card",
  },
];

const avatarColors = [
  "bg-[#0F4C81]",
  "bg-[#00A86B]",
  "bg-purple-600",
  "bg-orange-500",
  "bg-pink-600",
  "bg-teal-600",
];

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          className={`w-4 h-4 ${star <= rating ? "text-[#F5B041]" : "text-gray-300 dark:text-gray-600"}`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

export function Testimonials() {
  return (
    <section id="testimonials" className="py-20 bg-white dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-14">
          <span className="inline-block px-4 py-1.5 rounded-full text-sm font-semibold bg-[#00A86B]/10 text-[#00A86B] dark:bg-[#00A86B]/20 mb-4">
            Customer Stories
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white">
            Trusted by Thousands of Traders
          </h2>
          <p className="mt-4 text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Don't just take our word for it. Here's what our customers have to say about their experience.
          </p>
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-14">
          {[
            { label: "Happy Customers", value: "12,000+" },
            { label: "Trades Completed", value: "48,000+" },
            { label: "Average Rating", value: "4.9 / 5" },
            { label: "Payout Success Rate", value: "99.8%" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="text-center p-5 rounded-2xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800"
            >
              <p className="text-2xl font-extrabold text-[#0F4C81] dark:text-blue-400">{stat.value}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Testimonial Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((t, index) => (
            <div
              key={t.id}
              className="relative flex flex-col p-6 rounded-2xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 hover:border-[#0F4C81]/30 hover:shadow-lg hover:shadow-[#0F4C81]/5 transition-all duration-300"
            >
              {/* Quote icon */}
              <svg
                className="absolute top-5 right-5 w-8 h-8 text-[#0F4C81]/10 dark:text-[#0F4C81]/20"
                fill="currentColor"
                viewBox="0 0 32 32"
              >
                <path d="M10 8C6.686 8 4 10.686 4 14v10h10V14H7.5c0-1.38 1.12-2.5 2.5-2.5V8zm18 0c-3.314 0-6 2.686-6 6v10h10V14h-6.5c0-1.38 1.12-2.5 2.5-2.5V8z" />
              </svg>

              {/* Rating */}
              <StarRating rating={t.rating} />

              {/* Text */}
              <p className="mt-4 text-gray-700 dark:text-gray-300 text-sm leading-relaxed flex-1">
                "{t.text}"
              </p>

              {/* Trade badge */}
              <div className="mt-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#00A86B]/10 text-[#00A86B] dark:bg-[#00A86B]/20 text-xs font-semibold w-fit">
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {t.cardType} · {t.amount}
              </div>

              {/* Author */}
              <div className="mt-5 flex items-center gap-3 pt-4 border-t border-gray-200 dark:border-gray-800">
                <div
                  className={`w-10 h-10 rounded-full ${avatarColors[index % avatarColors.length]} flex items-center justify-center text-white font-bold text-sm flex-shrink-0`}
                >
                  {t.avatar}
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">{t.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{t.location}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="mt-14 text-center">
          <a
            href="/register"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-[#0F4C81] text-white font-semibold text-lg hover:bg-[#0d3d6b] transition-colors duration-200 shadow-xl shadow-[#0F4C81]/20"
          >
            Join Thousands of Happy Traders
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
}
  