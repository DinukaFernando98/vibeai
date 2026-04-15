"use client";

import { useCallback, useRef, useState } from "react";

// ─── types ─────────────────────────────────────────────────────────────────

export type ProcessStatus =
  | "idle"
  | "loading_model"
  | "analyzing"
  | "processing"
  | "encoding"
  | "done"
  | "error";

export interface ProcessResult {
  url: string;
  mimeType: string;
}

type Lm = { x: number; y: number; z: number };

// ─── MediaPipe constants ────────────────────────────────────────────────────

const MEDIAPIPE_WASM =
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.34/wasm";

const FACE_MODEL =
  "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

const POSE_MODEL =
  "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task";

// Face oval indices for feathered face mask (MediaPipe 478-pt model)
const FACE_OVAL = [
  10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288,
  397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136,
  172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109,
];

// Eye centres for face alignment
const LEFT_EYE_IDX  = [33, 160, 158, 133, 153, 144];
const RIGHT_EYE_IDX = [362, 385, 387, 263, 373, 380];

// PoseLandmarker body keypoints
const L_SHOULDER = 11;
const R_SHOULDER = 12;

// ─── module-level model cache (survive hot-reload) ──────────────────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let _faceLandmarker: any = null;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let _poseLandmarker: any = null;

// ─── geometry helpers ───────────────────────────────────────────────────────

function eyeCentre(lms: Lm[], idx: number[], w: number, h: number) {
  let x = 0, y = 0;
  for (const i of idx) { x += lms[i].x * w; y += lms[i].y * h; }
  return { x: x / idx.length, y: y / idx.length };
}

function lmPx(lm: Lm, w: number, h: number) {
  return { x: lm.x * w, y: lm.y * h };
}

function dist(a: { x: number; y: number }, b: { x: number; y: number }) {
  return Math.sqrt((b.x - a.x) ** 2 + (b.y - a.y) ** 2);
}

function mid(a: { x: number; y: number }, b: { x: number; y: number }) {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

/**
 * Compute similarity transform (scale + rotation + translation) so that
 * srcA → dstA and srcB → dstB.
 * Returns canvas CTM parameters [cosS, sinS, tx, ty].
 */
function similarityTransform(
  srcA: { x: number; y: number }, srcB: { x: number; y: number },
  dstA: { x: number; y: number }, dstB: { x: number; y: number },
) {
  const srcAngle = Math.atan2(srcB.y - srcA.y, srcB.x - srcA.x);
  const dstAngle = Math.atan2(dstB.y - dstA.y, dstB.x - dstA.x);
  const scale = dist(dstA, dstB) / (dist(srcA, srcB) + 1e-8);
  const rot = dstAngle - srcAngle;
  const cosS = Math.cos(rot) * scale;
  const sinS = Math.sin(rot) * scale;
  const tx = dstA.x - (cosS * srcA.x - sinS * srcA.y);
  const ty = dstA.y - (sinS * srcA.x + cosS * srcA.y);
  return { cosS, sinS, tx, ty };
}

/** Apply a similarity transform to a canvas context and draw an image. */
function drawWithTransform(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | ImageBitmap,
  iw: number, ih: number,
  cosS: number, sinS: number, tx: number, ty: number,
) {
  ctx.save();
  ctx.transform(cosS, sinS, -sinS, cosS, tx, ty);
  ctx.drawImage(img, 0, 0, iw, ih);
  ctx.restore();
}

/**
 * Build a feathered mask canvas from a set of polygon points.
 * The mask is white inside the polygon, black outside, with blurred edges.
 */
function buildFeatheredMask(
  pts: { x: number; y: number }[],
  w: number, h: number,
  blur = 18,
) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d")!;
  ctx.filter = `blur(${blur}px)`;
  ctx.fillStyle = "white";
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.closePath();
  ctx.fill();
  return c;
}

/**
 * Mask a canvas in-place using destination-in composite.
 * Only pixels matching the maskCanvas remain visible.
 */
function applyMask(
  ctx: CanvasRenderingContext2D,
  maskCanvas: HTMLCanvasElement,
) {
  ctx.globalCompositeOperation = "destination-in";
  ctx.drawImage(maskCanvas, 0, 0);
  ctx.globalCompositeOperation = "source-over";
}

// ─── hook ───────────────────────────────────────────────────────────────────

export function useVideoProcessor() {
  const [status, setStatus] = useState<ProcessStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<ProcessResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const abortRef = useRef(false);

  const process = useCallback(async (videoFile: File, imageFile: File) => {
    abortRef.current = false;
    setStatus("loading_model");
    setProgress(0);
    setResult(null);
    setErrorMsg(null);

    try {
      // ── 1. Load MediaPipe models (cached after first load) ────────────────
      const { FaceLandmarker, PoseLandmarker, FilesetResolver } =
        await import("@mediapipe/tasks-vision");

      if (!_faceLandmarker || !_poseLandmarker) {
        setProgress(4);
        const filesetResolver = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM);
        setProgress(10);

        [_faceLandmarker, _poseLandmarker] = await Promise.all([
          FaceLandmarker.createFromOptions(filesetResolver, {
            baseOptions: { modelAssetPath: FACE_MODEL, delegate: "GPU" },
            runningMode: "IMAGE",
            numFaces: 1,
          }),
          PoseLandmarker.createFromOptions(filesetResolver, {
            baseOptions: { modelAssetPath: POSE_MODEL, delegate: "GPU" },
            runningMode: "IMAGE",
            numPoses: 1,
            outputSegmentationMasks: true,
          }),
        ]);
      }
      setProgress(22);
      setStatus("analyzing");

      // ── 2. Load reference image as HTMLImageElement ───────────────────────
      // HTMLImageElement is the most reliably supported detect() input.
      const refImgEl = await new Promise<HTMLImageElement>((res, rej) => {
        const img = new Image();
        img.onload = () => res(img);
        img.onerror = () => rej(new Error("Could not load reference image."));
        img.src = URL.createObjectURL(imageFile);
      });
      const rw = refImgEl.naturalWidth;
      const rh = refImgEl.naturalHeight;

      // Detect face on reference
      const refFaceResult = _faceLandmarker.detect(refImgEl);
      if (!refFaceResult.faceLandmarks?.length) {
        throw new Error(
          "No face detected in the reference image. Please use a clear, front-facing photo with good lighting."
        );
      }
      const refFaceLms: Lm[] = refFaceResult.faceLandmarks[0];

      // Detect pose on reference (body + segmentation)
      const refPoseResult = _poseLandmarker.detect(refImgEl);
      const refPoseLms: Lm[] | null =
        refPoseResult.landmarks?.length ? refPoseResult.landmarks[0] : null;

      setProgress(30);

      // ── 3. Pre-compute reference geometry ────────────────────────────────
      // Face: eye centres
      const refLE = eyeCentre(refFaceLms, LEFT_EYE_IDX, rw, rh);
      const refRE = eyeCentre(refFaceLms, RIGHT_EYE_IDX, rw, rh);

      // Body: shoulder centres (if pose detected)
      const refBodyReady = refPoseLms !== null;
      const refLS = refPoseLms ? lmPx(refPoseLms[L_SHOULDER], rw, rh) : null;
      const refRS = refPoseLms ? lmPx(refPoseLms[R_SHOULDER], rw, rh) : null;

      // ── 4. Build pre-masked reference body canvas ─────────────────────────
      // Extract just the person from the reference image (background removed)
      // so warping won't bleed reference background into the video.
      const refPersonCanvas = document.createElement("canvas");
      refPersonCanvas.width = rw;
      refPersonCanvas.height = rh;
      const refPersonCtx = refPersonCanvas.getContext("2d")!;
      refPersonCtx.drawImage(refImgEl, 0, 0);

      const refSegMasks = refPoseResult.segmentationMasks;
      if (refSegMasks?.length) {
        const rawMask = refSegMasks[0].getAsFloat32Array() as Float32Array;
        // Build RGBA mask from float confidence values
        const segImgData = new ImageData(rw, rh);
        for (let i = 0; i < rawMask.length; i++) {
          segImgData.data[i * 4]     = 255;
          segImgData.data[i * 4 + 1] = 255;
          segImgData.data[i * 4 + 2] = 255;
          segImgData.data[i * 4 + 3] = Math.round(rawMask[i] * 255);
        }
        const segCanvas = document.createElement("canvas");
        segCanvas.width = rw; segCanvas.height = rh;
        const segCtx = segCanvas.getContext("2d")!;
        segCtx.putImageData(segImgData, 0, 0);

        // Feather the edges
        const featheredSeg = document.createElement("canvas");
        featheredSeg.width = rw; featheredSeg.height = rh;
        const fsCtx = featheredSeg.getContext("2d")!;
        fsCtx.filter = "blur(6px)";
        fsCtx.drawImage(segCanvas, 0, 0);

        // Apply mask to reference person canvas
        applyMask(refPersonCtx, featheredSeg);
      }

      setProgress(36);

      // ── 5. Load video ─────────────────────────────────────────────────────
      const videoUrl = URL.createObjectURL(videoFile);
      const video = document.createElement("video");
      video.src = videoUrl;
      video.muted = true;
      video.playsInline = true;
      await new Promise<void>((res, rej) => {
        video.onloadedmetadata = () => res();
        video.onerror = () => rej(new Error("Could not load video."));
      });

      const { videoWidth: vw, videoHeight: vh, duration } = video;
      const PROCESS_FPS = 12; // 12fps for real-time AI processing headroom
      const totalFrames = Math.min(
        Math.ceil(duration * PROCESS_FPS),
        duration > 60 ? 60 * PROCESS_FPS : 9999, // cap very long videos
      );

      // ── 6. Set up output canvas + recorder ───────────────────────────────
      const outCanvas = document.createElement("canvas");
      outCanvas.width = vw; outCanvas.height = vh;
      const outCtx = outCanvas.getContext("2d")!;

      const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
        ? "video/webm;codecs=vp9"
        : "video/webm";

      const stream = outCanvas.captureStream(PROCESS_FPS);
      const recorder = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond: 5_000_000,
      });
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => e.data.size > 0 && chunks.push(e.data);
      recorder.start(200);

      setStatus("processing");

      // Reusable scratch canvases (allocated once, cleared per frame)
      const frameHtmlImg = new Image();
      const frameCanvas = document.createElement("canvas");
      frameCanvas.width = vw; frameCanvas.height = vh;
      const frameCtx = frameCanvas.getContext("2d")!;

      const bodyLayer = document.createElement("canvas");
      bodyLayer.width = vw; bodyLayer.height = vh;
      const bodyCtx = bodyLayer.getContext("2d")!;

      const faceLayer = document.createElement("canvas");
      faceLayer.width = vw; faceLayer.height = vh;
      const faceCtx = faceLayer.getContext("2d")!;

      // ── 7. Process frames ─────────────────────────────────────────────────
      await new Promise<void>((res, rej) => {
        let frame = 0;

        const processFrame = () => {
          if (abortRef.current) { rej(new Error("Aborted")); return; }
          video.currentTime = frame / PROCESS_FPS;
        };

        video.onseeked = async () => {
          if (abortRef.current) { rej(new Error("Aborted")); return; }

          try {
            // Draw frame to scratch canvas for detection
            frameCtx.clearRect(0, 0, vw, vh);
            frameCtx.drawImage(video, 0, 0, vw, vh);

            // Convert frame canvas to HTMLImageElement for detect()
            await new Promise<void>((imgRes) => {
              frameHtmlImg.onload = () => imgRes();
              frameHtmlImg.src = frameCanvas.toDataURL("image/jpeg", 0.85);
            });

            // Base: original frame
            outCtx.clearRect(0, 0, vw, vh);
            outCtx.drawImage(video, 0, 0, vw, vh);

            // ── A. Body / full-person warp ──────────────────────────────────
            const poseResult = _poseLandmarker.detect(frameHtmlImg);
            const framePoseLms: Lm[] | null =
              poseResult.landmarks?.length ? poseResult.landmarks[0] : null;

            if (refBodyReady && framePoseLms) {
              const frameLS = lmPx(framePoseLms[L_SHOULDER], vw, vh);
              const frameRS = lmPx(framePoseLms[R_SHOULDER], vw, vh);

              // Similarity transform: align ref shoulders → frame shoulders
              const { cosS, sinS, tx, ty } = similarityTransform(
                refLS!, refRS!, frameLS, frameRS,
              );

              // Draw warped reference person (pre-masked, no background)
              bodyCtx.clearRect(0, 0, vw, vh);
              drawWithTransform(bodyCtx, refPersonCanvas, rw, rh, cosS, sinS, tx, ty);

              // Feather body blend edges using frame's person segmentation
              const frameSeg = poseResult.segmentationMasks;
              if (frameSeg?.length) {
                const rawSeg = frameSeg[0].getAsFloat32Array() as Float32Array;
                const segImgData = new ImageData(vw, vh);
                for (let i = 0; i < rawSeg.length; i++) {
                  segImgData.data[i * 4]     = 255;
                  segImgData.data[i * 4 + 1] = 255;
                  segImgData.data[i * 4 + 2] = 255;
                  segImgData.data[i * 4 + 3] = Math.round(rawSeg[i] * 255);
                }
                const frameMaskCanvas = document.createElement("canvas");
                frameMaskCanvas.width = vw; frameMaskCanvas.height = vh;
                const fmCtx = frameMaskCanvas.getContext("2d")!;
                fmCtx.putImageData(segImgData, 0, 0);

                const blurredFrameMask = document.createElement("canvas");
                blurredFrameMask.width = vw; blurredFrameMask.height = vh;
                const bfmCtx = blurredFrameMask.getContext("2d")!;
                bfmCtx.filter = "blur(8px)";
                bfmCtx.drawImage(frameMaskCanvas, 0, 0);

                applyMask(bodyCtx, blurredFrameMask);
              }

              // Composite body layer over original frame
              outCtx.drawImage(bodyLayer, 0, 0);
            }

            // ── B. Precise face warp (on top of body) ──────────────────────
            const faceResult = _faceLandmarker.detect(frameHtmlImg);
            const frameFaceLms: Lm[] | null =
              faceResult.faceLandmarks?.length
                ? faceResult.faceLandmarks[0]
                : null;

            if (frameFaceLms) {
              const fLE = eyeCentre(frameFaceLms, LEFT_EYE_IDX, vw, vh);
              const fRE = eyeCentre(frameFaceLms, RIGHT_EYE_IDX, vw, vh);

              // Similarity transform: align ref eyes → frame eyes
              const { cosS, sinS, tx, ty } = similarityTransform(
                refLE, refRE, fLE, fRE,
              );

              // Draw aligned reference face
              faceCtx.clearRect(0, 0, vw, vh);
              drawWithTransform(faceCtx, refImgEl, rw, rh, cosS, sinS, tx, ty);

              // Feathered face oval mask based on frame face oval
              const ovalPts = FACE_OVAL.map((i) => ({
                x: frameFaceLms[i].x * vw,
                y: frameFaceLms[i].y * vh,
              }));
              const faceMask = buildFeatheredMask(ovalPts, vw, vh, 16);
              applyMask(faceCtx, faceMask);

              // Composite face layer over body
              outCtx.drawImage(faceLayer, 0, 0);
            }
          } catch (frameErr) {
            // On per-frame errors, keep original frame (don't abort)
            console.warn("[VibeAI] frame error:", frameErr);
          }

          frame++;
          setProgress(Math.min(94, Math.round((frame / totalFrames) * 58) + 36));

          if (frame < totalFrames) {
            requestAnimationFrame(processFrame);
          } else {
            res();
          }
        };

        processFrame();
      });

      // ── 8. Finalise ───────────────────────────────────────────────────────
      setStatus("encoding");
      setProgress(97);
      recorder.stop();
      stream.getTracks().forEach((t) => t.stop());

      const blob = await new Promise<Blob>((res) => {
        recorder.onstop = () => res(new Blob(chunks, { type: mimeType }));
      });

      setResult({ url: URL.createObjectURL(blob), mimeType });
      setProgress(100);
      setStatus("done");
      URL.revokeObjectURL(videoUrl);
    } catch (err) {
      if (!abortRef.current) {
        console.error("[VibeAI]", err);
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "Processing failed. Please try again."
        );
        setStatus("error");
      }
    }
  }, []);

  const reset = useCallback(() => {
    abortRef.current = true;
    setStatus("idle");
    setProgress(0);
    setResult(null);
    setErrorMsg(null);
  }, []);

  const download = useCallback(
    (filename = "vibeai-output.webm") => {
      if (!result) return;
      const a = document.createElement("a");
      a.href = result.url;
      a.download = filename;
      a.click();
    },
    [result],
  );

  return { status, progress, result, errorMsg, process, reset, download };
}
