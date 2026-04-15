"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Play, Zap } from "lucide-react";

import { ease as easing } from "@/lib/motion";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: easing, delay },
  }),
};

export default function Hero() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center pt-20 pb-16 px-6 overflow-hidden">
      {/* Subtle background orbs */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
      >
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-gradient-to-br from-[#D4AF37]/8 via-transparent to-transparent rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-gradient-to-tl from-[#171717]/4 via-transparent to-transparent rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-5xl mx-auto text-center">
        {/* Badge */}
        <motion.div
          className="inline-flex items-center gap-2 bg-[#171717]/5 border border-[#171717]/10 text-[#171717] text-xs font-medium px-4 py-2 rounded-full mb-8"
          initial={reduceMotion ? false : { opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <Zap className="w-3.5 h-3.5 text-[#D4AF37] fill-[#D4AF37]" />
          AI-Powered Video Transformation
          <span className="bg-[#D4AF37] text-white text-[10px] font-semibold px-2 py-0.5 rounded-full">
            NEW
          </span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          className="text-5xl sm:text-6xl md:text-7xl font-bold text-[#171717] leading-[1.08] tracking-tight mb-6"
          initial={reduceMotion ? false : "hidden"}
          animate="show"
          custom={0.1}
          variants={fadeUp}
        >
          Clone any vibe.
          <br />
          <span className="relative inline-block">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#D4AF37] to-[#b8960a]">
              Instantly.
            </span>
          </span>
        </motion.h1>

        {/* Subheadline */}
        <motion.p
          className="text-lg sm:text-xl text-[#6b7280] max-w-2xl mx-auto leading-relaxed mb-10"
          initial={reduceMotion ? false : "hidden"}
          animate="show"
          custom={0.2}
          variants={fadeUp}
        >
          Upload your video, drop a reference image, and let VibeAI
          transfer the look, style, and presence — frame by frame.
          No editing skills required.
        </motion.p>

        {/* CTAs */}
        <motion.div
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
          initial={reduceMotion ? false : "hidden"}
          animate="show"
          custom={0.3}
          variants={fadeUp}
        >
          <a
            href="#upload"
            className="group inline-flex items-center gap-2 bg-[#171717] text-white font-semibold px-7 py-3.5 rounded-xl hover:bg-[#2d2d2d] transition-colors duration-200 cursor-pointer text-sm shadow-lg shadow-black/10"
          >
            Start for free
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-200" />
          </a>
          <a
            href="#how-it-works"
            className="inline-flex items-center gap-2 text-[#171717] font-medium text-sm px-6 py-3.5 rounded-xl border border-[#e5e7eb] hover:border-[#d1d5db] hover:bg-[#f9fafb] transition-all duration-200 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            See how it works
          </a>
        </motion.div>

        {/* Social proof strip */}
        <motion.div
          className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-6 text-sm text-[#9ca3af]"
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.6 }}
        >
          <div className="flex items-center gap-1.5">
            <div className="flex -space-x-2">
              {[
                "bg-gradient-to-br from-purple-400 to-pink-400",
                "bg-gradient-to-br from-blue-400 to-cyan-400",
                "bg-gradient-to-br from-amber-400 to-orange-400",
                "bg-gradient-to-br from-green-400 to-emerald-400",
              ].map((cls, i) => (
                <div
                  key={i}
                  className={`w-7 h-7 rounded-full ${cls} border-2 border-white`}
                />
              ))}
            </div>
            <span>12,000+ creators</span>
          </div>
          <span className="hidden sm:block text-[#e5e7eb]">•</span>
          <span>4.9/5 average rating</span>
          <span className="hidden sm:block text-[#e5e7eb]">•</span>
          <span>No watermarks on Pro</span>
        </motion.div>

        {/* Preview card */}
        <motion.div
          className="mt-16 relative mx-auto max-w-3xl"
          initial={reduceMotion ? false : { opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.8, ease: easing }}
        >
          <div className="relative rounded-2xl overflow-hidden border border-[#e5e7eb] shadow-2xl shadow-black/8 bg-[#f9fafb]">
            {/* Simulated product screenshot */}
            <div className="aspect-[16/9] bg-gradient-to-br from-[#f8f8f8] to-[#f0f0f0] flex items-center justify-center">
              <div className="w-full h-full p-6 flex gap-4">
                {/* Left: original video placeholder */}
                <div className="flex-1 rounded-xl bg-gradient-to-br from-[#e5e7eb] to-[#d1d5db] flex flex-col items-center justify-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white/60 flex items-center justify-center">
                    <Play className="w-5 h-5 text-[#6b7280] fill-[#6b7280]" />
                  </div>
                  <span className="text-xs text-[#9ca3af] font-medium">Your Video</span>
                </div>

                {/* Arrow */}
                <div className="flex items-center">
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-[#171717] flex items-center justify-center shadow-lg">
                      <Zap className="w-4 h-4 text-[#D4AF37] fill-[#D4AF37]" />
                    </div>
                    <div className="w-px h-6 bg-gradient-to-b from-[#171717]/20 to-transparent" />
                  </div>
                </div>

                {/* Right: result video placeholder */}
                <div className="flex-1 rounded-xl bg-gradient-to-br from-[#D4AF37]/20 to-[#b8960a]/20 border-2 border-[#D4AF37]/30 flex flex-col items-center justify-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white/80 flex items-center justify-center">
                    <Zap className="w-5 h-5 text-[#D4AF37] fill-[#D4AF37]" />
                  </div>
                  <span className="text-xs text-[#b8960a] font-semibold">AI Result</span>
                </div>
              </div>
            </div>
            {/* Bottom bar */}
            <div className="px-6 py-4 border-t border-[#e5e7eb] flex items-center justify-between bg-white">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-[#22c55e] animate-pulse" />
                <span className="text-xs text-[#6b7280]">Processing complete · 12 sec</span>
              </div>
              <button className="text-xs font-semibold text-[#171717] bg-[#f3f4f6] hover:bg-[#e5e7eb] transition-colors px-3 py-1.5 rounded-lg cursor-pointer">
                Download
              </button>
            </div>
          </div>
          {/* Floating badge */}
          <div className="absolute -top-3 -right-3 bg-[#D4AF37] text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
            AI Powered
          </div>
        </motion.div>
      </div>
    </section>
  );
}
