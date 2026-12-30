"use client";
// Live camera picture with a skeleton on top. The counting itself is in src/lib/rep-counter.ts.
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { cameraProblem, loadPoseModel, openCamera } from "@/lib/pose-camera";
import { countFrame, startCounter, type CounterKind, type Point } from "@/lib/rep-counter";

const FRAME_EVERY_MS = 45; // about 20 pictures a second is enough and saves battery
const SLOW_AFTER_MS = 6000;
const GIVE_UP_AFTER_MS = 40_000;
const BONES = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28]];

type CameraCounterProps = {
  kind: CounterKind;
  /** Timed moves show the count here, because the big number is the timer. */
  showCount: boolean;
  onRep: () => void;
  onReady: (ready: boolean) => void;
  onProblem: (message: string) => void;
};

export function CameraCounter({ kind, showCount, ...events }: CameraCounterProps) {
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [view, setView] = useState<{ cue: string | null; count: number }>({ cue: "Starting the camera", count: 0 });
  const onRep = useEffectEvent(events.onRep);
  const onReady = useEffectEvent(events.onReady);
  const onProblem = useEffectEvent(events.onProblem);

  useEffect(() => {
    let stopped = false;
    let stream: MediaStream | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const slow = setTimeout(() => setView({ cue: "Still loading. You can use taps meanwhile", count: 0 }), SLOW_AFTER_MS);
    const giveUp = setTimeout(() => fail(new Error("Loading took too long")), GIVE_UP_AFTER_MS);

    function stop() {
      stopped = true;
      clearTimeout(slow);
      clearTimeout(giveUp);
      clearTimeout(timer);
      stream?.getTracks().forEach((track) => track.stop());
    }

    function fail(error: unknown) {
      if (stopped) return;
      console.warn("Camera counter stopped", error);
      stop();
      onProblem(cameraProblem(error));
    }

    async function start() {
      stream = await openCamera();
      // The person may have left while the browser was asking for permission.
      if (stopped) return stop();
      stream.getVideoTracks()[0].addEventListener("ended", () => fail(new Error("Camera ended")));
      const picture = video.current!;
      picture.srcObject = stream;
      await picture.play();
      setView({ cue: "Loading the counter", count: 0 });
      const model = await loadPoseModel();
      if (stopped) return;
      clearTimeout(slow);
      clearTimeout(giveUp);

      let counter = startCounter(kind);
      const look = () => {
        if (stopped) return;
        const began = performance.now();
        try {
          if (picture.readyState >= 2) {
            const points: Point[] | null = model.detectForVideo(picture, began).landmarks[0] ?? null;
            const next = countFrame(counter, { points, aspect: picture.videoWidth / picture.videoHeight, time: began });
            draw(canvas.current, picture, points);
            if (next.count > counter.count) onRep();
            if (next.phase !== counter.phase) onReady(next.phase === "counting");
            if (next.cue !== counter.cue || next.count !== counter.count) setView({ cue: next.cue, count: next.count });
            counter = next;
          }
          timer = setTimeout(look, Math.max(5, FRAME_EVERY_MS - (performance.now() - began)));
        } catch (error) {
          fail(error);
        }
      };
      look();
    }

    onReady(false);
    start().catch(fail);
    return () => {
      stop();
      onReady(false);
    };
  }, [kind]);

  return (
    <div className="flex h-full flex-col">
      <div className="relative min-h-0 flex-1 overflow-hidden rounded-[20px] bg-black">
        {/* Mirrored, like a mirror on the wall. */}
        <video ref={video} muted playsInline className="absolute inset-0 size-full -scale-x-100 object-contain" />
        <canvas ref={canvas} className="absolute inset-0 size-full -scale-x-100 object-contain" />
        {view.cue && (
          <p role="status" className="absolute inset-x-3 bottom-3 rounded-[14px] bg-black/70 px-4 py-3 text-center text-lg font-bold text-white">
            {view.cue}
          </p>
        )}
        {showCount && !view.cue && (
          <p className="absolute bottom-3 left-3 rounded-[14px] bg-black/70 px-4 py-2 text-4xl font-extrabold text-white tabular-nums">
            {view.count}
          </p>
        )}
      </div>
      <p className="pt-2 text-center text-sm font-semibold text-soft">Video never leaves your phone</p>
    </div>
  );
}

function draw(canvas: HTMLCanvasElement | null, picture: HTMLVideoElement, points: Point[] | null) {
  const pen = canvas?.getContext("2d");
  if (!canvas || !pen) return;
  if (canvas.width !== picture.videoWidth) canvas.width = picture.videoWidth;
  if (canvas.height !== picture.videoHeight) canvas.height = picture.videoHeight;
  pen.clearRect(0, 0, canvas.width, canvas.height);
  if (!points) return;

  const { width, height } = canvas;
  pen.lineWidth = width / 90;
  pen.lineCap = "round";
  pen.strokeStyle = getComputedStyle(canvas).getPropertyValue("--accent");
  pen.beginPath();
  for (const [a, b] of BONES) {
    if ((points[a].visibility ?? 1) < 0.5 || (points[b].visibility ?? 1) < 0.5) continue;
    pen.moveTo(points[a].x * width, points[a].y * height);
    pen.lineTo(points[b].x * width, points[b].y * height);
  }
  pen.stroke();
}
