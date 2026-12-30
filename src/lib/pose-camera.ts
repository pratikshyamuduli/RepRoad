// Opens the front camera and loads the pose model. Everything runs in the browser from our
// own files in /public/mediapipe, so no picture ever leaves the phone.
// The library also tries to send usage figures to Google. The header in next.config.ts stops that.
import type { PoseLandmarker } from "@mediapipe/tasks-vision";

const FILES = "/mediapipe/1.5.0"; // same version as in package.json

let model: Promise<PoseLandmarker> | undefined;

/** Loads once and keeps it for the next move. A failed load can be tried again. */
export function loadPoseModel() {
  model ??= createModel().catch((error) => {
    model = undefined;
    throw error;
  });
  return model;
}

async function createModel() {
  const { FilesetResolver, PoseLandmarker } = await import("@mediapipe/tasks-vision");
  const files = await FilesetResolver.forVisionTasks(FILES);
  const create = (delegate: "GPU" | "CPU") =>
    PoseLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: `${FILES}/pose_landmarker_lite.task`, delegate },
      runningMode: "VIDEO",
      numPoses: 1,
    });
  // Some phones cannot run it on the graphics chip.
  return create("GPU").catch(() => create("CPU"));
}

export async function openCamera() {
  if (!navigator.mediaDevices?.getUserMedia) throw new DOMException("No camera support", "NotFoundError");
  return navigator.mediaDevices.getUserMedia({
    audio: false,
    video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
  });
}

/** Plain words for what went wrong. Tapping always still works. */
export function cameraProblem(error: unknown) {
  const name = error instanceof Error ? error.name : "";
  if (name === "NotAllowedError") return "The camera is blocked for this site. Tap to count instead.";
  if (name === "NotFoundError" || name === "OverconstrainedError") return "We can't find a camera. Tap to count instead.";
  if (name === "NotReadableError") return "Another app is using the camera. Tap to count instead.";
  return "The camera counter didn't start. Tap to count instead.";
}
