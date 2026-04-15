"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Sparkles } from "lucide-react";
import { ease } from "@/lib/motion";

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    description: "Perfect for trying out VibeAI.",
    features: [
      "3 video transforms / month",
      "Up to 30 sec videos",
      "720p export",
      "VibeAI watermark",
      "Email support",
    ],
    cta: "Get started free",
    ctaStyle:
      "border border-[#e5e7eb] text-[#171717] hover:bg-[#f9fafb] hover:border-[#d1d5db]",
    highlight: false,
  },
  {
    name: "Pro",
    price: "$19",
    period: "/ month",
    description: "For creators who post daily.",
    badge: "Most Popular",
    features: [
      "Unlimited video transforms",
      "Up to 10 min videos",
      "4K export",
      "No watermark",
      "Priority processing",
      "Direct social share",
      "Priority support",
    ],
    cta: "Start Pro — 7 days free",
    ctaStyle:
      "bg-[#171717] text-white hover:bg-[#2d2d2d] shadow-lg shadow-black/10",
    highlight: true,
  },
  {
    name: "Studio",
    price: "$79",
    period: "/ month",
    description: "For teams and agencies at scale.",
    features: [
      "Everything in Pro",
      "5 team seats",
      "API access",
      "Custom model fine-tuning",
      "Batch processing",
      "SLA & uptime guarantee",
      "Dedicated account manager",
    ],
    cta: "Contact sales",
    ctaStyle:
      "border border-[#e5e7eb] text-[#171717] hover:bg-[#f9fafb] hover:border-[#d1d5db]",
    highlight: false,
  },
];

export default function Pricing() {
  return (
    <section id="pricing" className="py-24 px-6 bg-[#fafafa]">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-14">
          <motion.span
            className="inline-block text-xs font-semibold text-[#D4AF37] uppercase tracking-widest mb-4"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
          >
            Pricing
          </motion.span>
          <motion.h2
            className="text-4xl sm:text-5xl font-bold text-[#171717] tracking-tight mb-4"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: ease, delay: 0.1 }}
          >
            Simple, transparent pricing
          </motion.h2>
          <motion.p
            className="text-[#6b7280] text-lg max-w-xl mx-auto"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: ease, delay: 0.2 }}
          >
            Start free. Scale when you&apos;re ready. No surprises.
          </motion.p>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.name}
              className={`relative flex flex-col p-8 rounded-2xl transition-all duration-200
                ${plan.highlight
                  ? "bg-[#171717] text-white shadow-2xl shadow-black/15 scale-[1.02]"
                  : "bg-white border border-[#e5e7eb] hover:shadow-lg hover:shadow-black/5 hover:border-[#d1d5db]"
                }`}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, ease: ease, delay: i * 0.1 }}
            >
              {/* Badge */}
              {plan.badge && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#D4AF37] text-white text-xs font-bold px-4 py-1.5 rounded-full flex items-center gap-1 shadow-lg whitespace-nowrap">
                  <Sparkles className="w-3 h-3" />
                  {plan.badge}
                </div>
              )}

              {/* Plan name */}
              <div className="mb-6">
                <h3
                  className={`text-sm font-semibold uppercase tracking-widest mb-3
                    ${plan.highlight ? "text-[#D4AF37]" : "text-[#6b7280]"}`}
                >
                  {plan.name}
                </h3>
                <div className="flex items-baseline gap-1 mb-2">
                  <span
                    className={`text-5xl font-black tracking-tight
                      ${plan.highlight ? "text-white" : "text-[#171717]"}`}
                  >
                    {plan.price}
                  </span>
                  <span
                    className={`text-sm ${plan.highlight ? "text-white/60" : "text-[#9ca3af]"}`}
                  >
                    {plan.period}
                  </span>
                </div>
                <p
                  className={`text-sm ${plan.highlight ? "text-white/70" : "text-[#6b7280]"}`}
                >
                  {plan.description}
                </p>
              </div>

              {/* Divider */}
              <div
                className={`h-px mb-6 ${plan.highlight ? "bg-white/10" : "bg-[#f3f4f6]"}`}
              />

              {/* Features */}
              <ul className="flex-1 space-y-3 mb-8">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm">
                    <CheckCircle2
                      className={`w-4 h-4 mt-0.5 flex-shrink-0
                        ${plan.highlight ? "text-[#D4AF37]" : "text-emerald-500"}`}
                    />
                    <span className={plan.highlight ? "text-white/85" : "text-[#374151]"}>
                      {f}
                    </span>
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <a
                href="#upload"
                className={`w-full text-center py-3.5 rounded-xl font-semibold text-sm transition-all duration-200 cursor-pointer ${plan.ctaStyle}`}
              >
                {plan.cta}
              </a>
            </motion.div>
          ))}
        </div>

        {/* Footnote */}
        <motion.p
          className="text-center text-xs text-[#9ca3af] mt-8"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          All plans include SSL encryption, GDPR compliance, and automatic file deletion after 48 hours.
          Cancel anytime.
        </motion.p>
      </div>
    </section>
  );
}
