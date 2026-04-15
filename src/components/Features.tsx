"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Cpu, Layers, Clock, ShieldCheck, Wand2, Download } from "lucide-react";
import { ease } from "@/lib/motion";

const features = [
  {
    icon: Cpu,
    title: "Neural Style Transfer",
    description:
      "State-of-the-art diffusion models analyze and apply facial features, skin tone, and style from your reference image with stunning accuracy.",
  },
  {
    icon: Layers,
    title: "Frame-by-Frame Precision",
    description:
      "Every single frame is processed individually for seamless, temporally consistent transformations — no flickering, no artifacts.",
  },
  {
    icon: Clock,
    title: "Fast Processing",
    description:
      "Optimized GPU pipelines deliver results in seconds, not hours. A 60-second video ready in under 2 minutes.",
  },
  {
    icon: Wand2,
    title: "Auto Enhancement",
    description:
      "Built-in upscaling and color grading ensures your output looks cinematic, even if your source was shot on a phone.",
  },
  {
    icon: ShieldCheck,
    title: "Private by Default",
    description:
      "Your videos and images are encrypted in transit and at rest. We never use your content to train models.",
  },
  {
    icon: Download,
    title: "Export Anywhere",
    description:
      "Download in MP4, MOV, or GIF. Share directly to Instagram Reels, TikTok, or YouTube Shorts in one click.",
  },
];

const container = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const cardVariant = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: ease as [number, number, number, number] },
  },
};

export default function Features() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-10%" });

  return (
    <section id="features" className="py-24 px-6 bg-white">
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
            Features
          </motion.span>
          <motion.h2
            className="text-4xl sm:text-5xl font-bold text-[#171717] tracking-tight mb-4"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: ease, delay: 0.1 }}
          >
            Everything you need to clone a vibe
          </motion.h2>
          <motion.p
            className="text-[#6b7280] text-lg max-w-2xl mx-auto leading-relaxed"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: ease, delay: 0.2 }}
          >
            Professional-grade AI tooling distilled into a dead-simple interface.
            No technical knowledge required.
          </motion.p>
        </div>

        {/* Grid */}
        <motion.div
          ref={ref}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          variants={container}
          initial="hidden"
          animate={inView ? "show" : "hidden"}
        >
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.title}
                variants={cardVariant}
                className="group p-7 rounded-2xl bg-[#f9fafb] border border-[#e5e7eb] hover:border-[#d1d5db] hover:shadow-lg hover:shadow-black/5 transition-all duration-200 cursor-default"
              >
                <div className="w-11 h-11 rounded-xl bg-[#171717] flex items-center justify-center mb-5 group-hover:scale-105 transition-transform duration-200">
                  <Icon className="w-5 h-5 text-[#D4AF37]" />
                </div>
                <h3 className="text-[#171717] font-semibold text-base mb-2">
                  {f.title}
                </h3>
                <p className="text-[#6b7280] text-sm leading-relaxed">
                  {f.description}
                </p>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
