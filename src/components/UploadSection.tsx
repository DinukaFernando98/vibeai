"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  useCallback,
  useRef,
  useState,
  DragEvent,
  ChangeEvent,
  useEffect,
} from "react";
import {
  Upload,
  Image as ImageIcon,
  X,
  Film,
  Sparkles,
  CheckCircle2,
  Loader2,
  Download,
  AlertCircle,
  Play,
  RefreshCw,
} from "lucide-react";
import { ease } from "@/lib/motion";
import { useVideoProcessor } from "@/hooks/useVideoProcessor";

// ─── Dropzone: video ──────────────────────────────────────────────────────────

function VideoDropzone({
  onFile,
  file,
  onClear,
}: {
  onFile: (f: File) => void;
  file: File | null;
  onClear: () => void;
}) {
  const [over, setOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef<HTMLVideoElement>(null);

  const handleDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setOver(false);
      const f = e.dataTransfer.files[0];
      if (f?.type.startsWith("video/")) onFile(f);
    },
    [onFile]
  );

  if (file) {
    return (
      <div className="relative w-full aspect-video rounded-2xl overflow-hidden border-2 border-[#D4AF37]/40 bg-black">
        <video
          ref={previewRef}
          src={URL.createObjectURL(file)}
          className="w-full h-full object-cover"
          muted
          autoPlay
          loop
          playsInline
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
          <div className="flex items-center gap-2 bg-black/50 backdrop-blur-sm px-2.5 py-1.5 rounded-lg">
            <Film className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span className="text-white text-xs font-medium truncate max-w-[160px]">
              {file.name}
            </span>
          </div>
          <button
            onClick={onClear}
            className="w-7 h-7 rounded-full bg-white/20 hover:bg-white/40 transition-colors flex items-center justify-center cursor-pointer"
            aria-label="Remove video"
          >
            <X className="w-3.5 h-3.5 text-white" />
          </button>
        </div>
        <div className="absolute top-3 right-3 bg-[#D4AF37] text-white text-[10px] font-bold px-2 py-1 rounded-full flex items-center gap-1">
          <CheckCircle2 className="w-3 h-3" />
          Ready
        </div>
      </div>
    );
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`w-full aspect-video rounded-2xl border-2 border-dashed transition-all duration-200 cursor-pointer flex flex-col items-center justify-center gap-3 group
        ${over ? "border-[#D4AF37] bg-[#D4AF37]/5 scale-[1.01]" : "border-[#e5e7eb] bg-[#f9fafb] hover:border-[#D4AF37]/40 hover:bg-[#fefdf7]"}`}
    >
      <input ref={inputRef} type="file" accept="video/*" className="hidden"
        onChange={(e: ChangeEvent<HTMLInputElement>) => { const f = e.target.files?.[0]; if (f) onFile(f); }}
        aria-label="Upload your video"
      />
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-200 ${over ? "bg-[#D4AF37]" : "bg-[#f3f4f6] group-hover:bg-[#D4AF37]/10"}`}>
        <Upload className={`w-5 h-5 transition-colors ${over ? "text-white" : "text-[#9ca3af] group-hover:text-[#D4AF37]"}`} />
      </div>
      <div className="text-center">
        <p className="text-[#171717] font-semibold text-sm">{over ? "Drop your video" : "Drag & drop your video"}</p>
        <p className="text-[#9ca3af] text-xs mt-1">MP4, MOV, WebM · up to 500MB</p>
      </div>
      <span className="text-xs font-medium text-[#6b7280] bg-white border border-[#e5e7eb] px-3 py-1.5 rounded-lg">Browse files</span>
    </div>
  );
}

// ─── Dropzone: image ──────────────────────────────────────────────────────────

function ImageDropzone({
  onFile,
  file,
  onClear,
}: {
  onFile: (f: File) => void;
  file: File | null;
  onClear: () => void;
}) {
  const [over, setOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setOver(false);
      const f = e.dataTransfer.files[0];
      if (f?.type.startsWith("image/")) onFile(f);
    },
    [onFile]
  );

  if (file) {
    return (
      <div className="relative w-full aspect-square rounded-2xl overflow-hidden border-2 border-purple-200">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={URL.createObjectURL(file)} alt="Reference" className="w-full h-full object-cover" />
        <button
          onClick={onClear}
          className="absolute top-3 right-3 w-7 h-7 rounded-full bg-white/80 hover:bg-white transition-colors flex items-center justify-center cursor-pointer shadow"
          aria-label="Remove image"
        >
          <X className="w-3.5 h-3.5 text-[#171717]" />
        </button>
        <div className="absolute bottom-3 left-3 bg-white/90 text-[#171717] text-[10px] font-bold px-2 py-1 rounded-full flex items-center gap-1 shadow">
          <CheckCircle2 className="w-3 h-3 text-purple-500" />
          Reference set
        </div>
      </div>
    );
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`w-full aspect-square rounded-2xl border-2 border-dashed transition-all duration-200 cursor-pointer flex flex-col items-center justify-center gap-3 group
        ${over ? "border-purple-400 bg-purple-50 scale-[1.01]" : "border-[#e5e7eb] bg-[#f9fafb] hover:border-purple-200 hover:bg-purple-50/30"}`}
    >
      <input ref={inputRef} type="file" accept="image/*" className="hidden"
        onChange={(e: ChangeEvent<HTMLInputElement>) => { const f = e.target.files?.[0]; if (f) onFile(f); }}
        aria-label="Upload reference image"
      />
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-200 ${over ? "bg-purple-500" : "bg-[#f3f4f6] group-hover:bg-purple-100"}`}>
        <ImageIcon className={`w-5 h-5 transition-colors ${over ? "text-white" : "text-[#9ca3af] group-hover:text-purple-500"}`} />
      </div>
      <div className="text-center">
        <p className="text-[#171717] font-semibold text-sm">{over ? "Drop reference image" : "Reference person image"}</p>
        <p className="text-[#9ca3af] text-xs mt-1">JPG, PNG, WebP · up to 10MB</p>
      </div>
      <span className="text-xs font-medium text-[#6b7280] bg-white border border-[#e5e7eb] px-3 py-1.5 rounded-lg">Browse files</span>
    </div>
  );
}

// ─── Status label ─────────────────────────────────────────────────────────────

const STATUS_LABELS: Record<string, string> = {
  loading_model: "Loading Google MediaPipe AI model (~10MB, one-time)…",
  analyzing: "Detecting face landmarks in reference image…",
  processing: "Swapping face frame by frame with AI…",
  encoding: "Encoding output video…",
};

// ─── Result Preview ──────────────────────────────────────────────────────────

function ResultPreview({
  url,
  onDownload,
  onReset,
}: {
  url: string;
  onDownload: () => void;
  onReset: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    // auto-play once url is ready
    videoRef.current?.play().then(() => setPlaying(true)).catch(() => {});
  }, [url]);

  const toggle = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) { v.play(); setPlaying(true); }
    else { v.pause(); setPlaying(false); }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease }}
      className="mt-6 rounded-2xl overflow-hidden border border-[#e5e7eb] shadow-lg shadow-black/5"
    >
      {/* header */}
      <div className="flex items-center justify-between px-5 py-3.5 bg-gradient-to-r from-emerald-50 to-green-50 border-b border-emerald-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-500 flex items-center justify-center">
            <CheckCircle2 className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-[#171717] font-semibold text-sm">AI transformation complete</p>
            <p className="text-[#6b7280] text-xs">Reinhard colour transfer applied · Ready to download</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onReset}
            className="flex items-center gap-1.5 text-xs font-medium text-[#6b7280] bg-white border border-[#e5e7eb] hover:border-[#d1d5db] hover:bg-[#f9fafb] px-3 py-2 rounded-lg transition-all cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            New video
          </button>
          <button
            onClick={onDownload}
            className="flex items-center gap-1.5 text-xs font-semibold text-white bg-[#171717] hover:bg-[#2d2d2d] px-3 py-2 rounded-lg transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download
          </button>
        </div>
      </div>

      {/* video preview */}
      <div className="relative bg-black" onClick={toggle}>
        <video
          ref={videoRef}
          src={url}
          className="w-full max-h-[480px] object-contain cursor-pointer"
          loop
          playsInline
          muted
        />
        <AnimatePresence>
          {!playing && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center cursor-pointer"
            >
              <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <Play className="w-7 h-7 text-white fill-white ml-1" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* footer hint */}
      <div className="px-5 py-3 bg-[#fafafa] border-t border-[#f0f0f0]">
        <p className="text-xs text-[#9ca3af]">
          Click video to play/pause · Output format: WebM (compatible with all modern browsers &amp; social platforms)
        </p>
      </div>
    </motion.div>
  );
}

// ─── Main section ─────────────────────────────────────────────────────────────

export default function UploadSection() {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const { status, progress, result, errorMsg, process, reset, download } = useVideoProcessor();

  const isProcessing = status === "loading_model" || status === "analyzing" || status === "processing" || status === "encoding";
  const canProcess = !!videoFile && !!imageFile && status === "idle";

  const handleProcess = () => {
    if (canProcess) process(videoFile!, imageFile!);
  };

  const handleReset = () => {
    reset();
    setVideoFile(null);
    setImageFile(null);
  };

  return (
    <section id="upload" className="py-24 px-6 bg-white">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <motion.span
            className="inline-block text-xs font-semibold text-[#D4AF37] uppercase tracking-widest mb-4"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
          >
            Try it now
          </motion.span>
          <motion.h2
            className="text-4xl sm:text-5xl font-bold text-[#171717] tracking-tight mb-4"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease, delay: 0.1 }}
          >
            Transform your video
          </motion.h2>
          <motion.p
            className="text-[#6b7280] text-lg max-w-xl mx-auto"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease, delay: 0.2 }}
          >
            Drop your video and a reference image — AI applies the visual style
            of the reference onto your video, frame by frame.
          </motion.p>
        </div>

        <motion.div
          className="bg-white rounded-3xl border border-[#e5e7eb] shadow-xl shadow-black/5 p-8"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease, delay: 0.15 }}
        >
          {/* Dropzones */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-[#171717] mb-3">
                <Film className="w-4 h-4 text-[#D4AF37]" />
                Your Video
              </label>
              <VideoDropzone onFile={setVideoFile} file={videoFile} onClear={() => setVideoFile(null)} />
            </div>
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-[#171717] mb-3">
                <ImageIcon className="w-4 h-4 text-purple-500" />
                Reference Person Image
              </label>
              <ImageDropzone onFile={setImageFile} file={imageFile} onClear={() => setImageFile(null)} />
            </div>
          </div>

          {/* Progress bar */}
          <AnimatePresence>
            {isProcessing && (
              <motion.div
                className="mb-5"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
              >
                <div className="flex items-center justify-between text-xs text-[#6b7280] mb-2">
                  <span className="flex items-center gap-1.5">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    {STATUS_LABELS[status] ?? "Processing…"}
                  </span>
                  <span className="font-medium">{Math.round(progress)}%</span>
                </div>
                <div className="w-full h-2.5 bg-[#f3f4f6] rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-[#D4AF37] to-[#b8960a]"
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
                <p className="mt-2 text-[10px] text-[#9ca3af]">
                  Processing runs locally in your browser — no files are uploaded to any server.
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Error */}
          <AnimatePresence>
            {status === "error" && (
              <motion.div
                className="mb-5 p-4 rounded-xl bg-red-50 border border-red-100 flex items-start gap-3"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
              >
                <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-red-700">Processing failed</p>
                  <p className="text-xs text-red-500 mt-0.5">{errorMsg ?? "Unknown error. Please try again."}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* CTA button */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={handleProcess}
              disabled={!canProcess}
              className={`flex-1 flex items-center justify-center gap-2.5 py-4 rounded-xl font-semibold text-sm transition-all duration-200
                ${canProcess
                  ? "bg-[#171717] text-white hover:bg-[#2d2d2d] shadow-lg shadow-black/10 cursor-pointer"
                  : "bg-[#f3f4f6] text-[#9ca3af] cursor-not-allowed"
                }`}
            >
              {isProcessing
                ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing…</>
                : <><Sparkles className={`w-4 h-4 ${canProcess ? "text-[#D4AF37]" : "text-[#d1d5db]"}`} /> Generate AI Video</>
              }
            </button>

            {(videoFile || imageFile || status !== "idle") && (
              <button
                onClick={handleReset}
                className="sm:w-auto px-5 py-4 rounded-xl border border-[#e5e7eb] text-[#6b7280] text-sm font-medium hover:bg-[#f9fafb] hover:border-[#d1d5db] transition-all cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>

          {!videoFile && !imageFile && (
            <p className="text-center text-xs text-[#9ca3af] mt-4">
              Upload both files to enable processing · Processed entirely in your browser · No data sent to servers
            </p>
          )}
        </motion.div>

        {/* Result preview */}
        {status === "done" && result && (
          <ResultPreview
            url={result.url}
            onDownload={() => download("vibeai-output.webm")}
            onReset={handleReset}
          />
        )}
      </div>
    </section>
  );
}
