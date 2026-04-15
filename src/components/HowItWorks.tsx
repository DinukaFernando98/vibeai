"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Upload, Image, Sparkles, Download } from "lucide-react";
import { ease } from "@/lib/motion";

const steps = [
  {
    step: "01",
    icon: Upload,
    title: "Upload your video",
    description:
      "Drag and drop any video of yourself — selfie, dance, speech, anything. MP4, MOV, and WebM supported up to 500MB.",
    color: "from-blue-50 to-indigo-50",
    borderColor: "border-blue-100",
    iconBg: "bg-blue-500",
  },
  {
    step: "02",
    icon: Image,
    title: "Add a reference image",
    description:
      "Upload a photo of any person whose look you want to apply — a celebrity, model, or your own styled photo.",
    color: "from-purple-50 to-pink-50",
    borderColor: "border-purple-100",
    iconBg: "bg-purple-500",
  },
  {
    step: "03",
    icon: Sparkles,
    title: "Let VibeAI work",
    description:
      "Our AI analyzes both inputs and applies the reference style frame by frame. Processing takes 60–120 seconds.",
    color: "from-amber-50 to-yellow-50",
    borderColor: "border-amber-100",
    iconBg: "bg-[#D4AF37]",
  },
  {
    step: "04",
    icon: Download,
    title: "Download & share",
    description:
      "Preview your transformed video in-browser, then export in your preferred format ready for social media.",
    color: "from-green-50 to-emerald-50",
    borderColor: "border-green-100",
    iconBg: "bg-emerald-500",
  },
];

export default function HowItWorks() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-10%" });

  return (
    <section id="how-it-works" className="py-24 px-6 bg-[#fafafa]">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <motion.span
            className="inline-block text-xs font-semibold text-[#D4AF37] uppercase tracking-widest mb-4"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
          >
            How it Works
          </motion.span>
          <motion.h2
            className="text-4xl sm:text-5xl font-bold text-[#171717] tracking-tight mb-4"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: ease, delay: 0.1 }}
          >
            Four steps to your new vibe
          </motion.h2>
          <motion.p
            className="text-[#6b7280] text-lg max-w-xl mx-auto leading-relaxed"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: ease, delay: 0.2 }}
          >
            From upload to ready-to-post in under 3 minutes.
          </motion.p>
        </div>

        {/* Steps */}
        <div ref={ref} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {/* Connector line (desktop) */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-14 left-[12.5%] right-[12.5%] h-px bg-gradient-to-r from-transparent via-[#e5e7eb] to-transparent"
          />

          {steps.map((s, i) => {
            const Icon = s.icon;
            return (
              <motion.div
                key={s.step}
                className={`relative p-7 rounded-2xl bg-gradient-to-br ${s.color} border ${s.borderColor}`}
                initial={{ opacity: 0, y: 24 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{
                  duration: 0.55,
                  ease: ease,
                  delay: i * 0.1,
                }}
              >
                {/* Step number */}
                <span className="absolute top-4 right-5 text-3xl font-black text-black/5 select-none">
                  {s.step}
                </span>

                {/* Icon */}
                <div
                  className={`w-11 h-11 rounded-xl ${s.iconBg} flex items-center justify-center mb-5 shadow-lg`}
                >
                  <Icon className="w-5 h-5 text-white" />
                </div>

                <h3 className="text-[#171717] font-semibold text-base mb-2">
                  {s.title}
                </h3>
                <p className="text-[#6b7280] text-sm leading-relaxed">
                  {s.description}
                </p>
              </motion.div>
            );
          })}
        </div>

        {/* CTA under steps */}
        <motion.div
          className="text-center mt-12"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <a
            href="#upload"
            className="inline-flex items-center gap-2 bg-[#171717] text-white font-semibold px-8 py-3.5 rounded-xl hover:bg-[#2d2d2d] transition-colors duration-200 cursor-pointer text-sm shadow-lg shadow-black/10"
          >
            <Sparkles className="w-4 h-4 text-[#D4AF37]" />
            Try it now — it&apos;s free
          </a>
        </motion.div>
      </div>
    </section>
  );
}
