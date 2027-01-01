<img src="public/ikaris-logo.jpg" alt="IKARIS winged eye logo" width="280">

# IKARIS

**Real-Time Visual Intelligence** · Detect. Understand. Augment.

IKARIS is an early, local-first browser object-detection workspace. It uses TensorFlow.js COCO-SSD Lite to detect a fixed set of 80 common object classes in camera frames and uploaded images or videos. Detection happens in the browser; the model is fetched from Google's hosting on first use. No media upload to a server is implemented.

## Status

This is an incomplete implementation, not a production release. Camera and upload workflows, object detection, basic tracking, on-demand MobileNet image classification, English OCR, and hand/body landmarks are implemented. AR Studio contains eight procedural landmark-anchored effects, including Web Casting and Mystic Shield. The prototypes do not yet satisfy the full effect and gesture specifications and require physical-camera testing. Open-vocabulary detection, validated character identification, instance segmentation, and depth estimation remain unimplemented. A local embedding-based classifier and a basic installable app shell are available. An experimental CLIP comparison can rank a versioned text catalogue of 36 fictional characters and general scene descriptions for a manually selected region, but cannot confirm an identity or identify anything outside that list. No accuracy or performance guarantees are made.

## Development

Requires Node.js 22 and npm. Run `npm install`, `npm run dev`, and open the localhost URL. Run `npm test` for unit tests and `npm run build` for the production build. Camera access requires localhost or HTTPS and user permission. The model download requires an internet connection. WebGL is attempted first, with CPU fallback.

Transformers.js includes `onnxruntime-node` as a dependency, but IKARIS runs CLIP in a browser worker using `onnxruntime-web` and WASM. On Vercel and in CI, `ONNXRUNTIME_NODE_INSTALL_CUDA=skip` tells the ONNX install script not to download its optional Linux CUDA provider; other dependency installation scripts remain enabled. This avoids an incompatibility between that installer's archive-stream API and the security-patched `tar` override. Node-side CUDA inference is not part of IKARIS. Vercel project settings that override the repository's install command must use the same environment variable. Model files still download on demand to the browser.

## Privacy and models

Camera permission is requested only after starting the camera. Stop the camera using the square button. Uploaded files stay in browser memory. The application requests model files from Google and other model hosts; analytics are stored only in memory and no account is required. The [TensorFlow.js COCO-SSD package](https://github.com/tensorflow/tfjs-models/tree/master/coco-ssd) is Apache-2.0; inspect upstream model terms and dependencies before distribution. The model is a general object detector, not a face-identification or open-vocabulary system.

## Architecture

React renders the workspace. `src/App.tsx` manages media streams, lazy model loading and the inference loop. `src/detection.ts` handles filtering and export formatting. The canvas shares the intrinsic dimensions of its input and is rendered over the media element. On unmount, media tracks and the detector are released.

## Known limitations

Tracking uses a basic class-aware bounding-box overlap method. IDs are temporary, non-identifying, and can switch during overlaps or occlusions. Instance segmentation, depth, open-vocabulary detection, validated fictional-character identification, and recording are not implemented. The offline application shell works after a successful online load; external model downloads and inference are not guaranteed offline. OCR is currently English-only; MobileNet is a fixed-label ImageNet classifier and can be uncertain. The AR effects are early prototypes, not complete versions of the requested effects. Video playback and inference run independently. Fullscreen and overlay alignment require browser/device testing. Model assets are network-hosted and not cached for offline use. Actual model inference has been tested with browser fixtures, but physical-camera landmark and effects testing is outstanding. Home, Vision, AR Studio, and Settings are the primary destinations; optional training, analytics, motion tracking, and model management are under Settings.

## Browser tests

Run `npm run test:browser` with Microsoft Edge installed at the path in `playwright.config.ts`. These tests download the real COCO-SSD model from its upstream host and require network access. The browser suite uses a public-domain Wikimedia cat image, exercises model inference, overlay sizing, filtering, source replacement, a fake camera and browser-recorded video. A fake camera is not a physical camera test. Results depend on device and browser; the model can misclassify objects. Run `npm run typecheck` and `npm run lint` for additional checks.

Appearance controls support dark, light, and system preferences; animations can be disabled in Settings. The detection workspace also supports snapshots and collapsible navigation and inspector panels.

Detection cards can be expanded to view a local crop and source-pixel coordinates. The telemetry chart shows measured inference durations for the current session; it is not a rendering or camera frame-rate graph.

Detector notes: Fast Scan uses SSD Lite MobileNet V2; Accurate Scan uses SSD MobileNet V2. Both are fixed-category COCO detectors, not open-vocabulary models. They load on demand. Post-processing uses class-aware overlap suppression with an IoU threshold separate from the minimum candidate score. This can preserve overlapping objects of different classes but does not guarantee recognition of a phone. Tracker display numbers are per category and session-local; overlap or occlusion can still cause switches. See THIRD_PARTY_NOTICES.md for the class map license.

## Recognition and motion

Vision accepts JPEG, PNG and WebP images, MP4/WebM video frames, or a camera snapshot for character and text analysis. Deep Scan runs MobileNet V2 classification locally and displays probabilities; it does not localize objects or identify fictional characters. OCR runs Tesseract.js for English text locally, with editable, copyable and downloadable output. Both download their model or language data on first use.

Motion Tracking loads MediaPipe Hand Landmarker and Pose Landmarker Lite, reports up to two hands, a basic pinch heuristic, and body pose landmarks. AR Studio draws eight procedural effects on the detected landmarks. These visualizations are not identity recognition, and are not yet a complete gesture or effects system. Models and runtime assets require network access.

Advanced Recognition also offers on-demand CLIP comparisons on a manually selected image region and a separate physical-object detector. CLIP scores are relative to a fixed candidate list, not calibrated confidence; neither a high score nor a top rank confirms an identification. The quantized model is approximately 154 MB plus runtime resources and runs on the local WASM CPU backend. Actual memory usage and compatibility on 8 GB laptops have not been established. See docs/vision-language.md.

AR Studio runs local landmark inference in a worker and animates effects independently. Live preview favors responsiveness, but tracking can lag behind a moving hand; **Frame-synchronized preview** instead displays the captured frame sent to inference and may update more slowly. Tracking overlays are off by default. Use **Calibration and diagnostics** to show a reference grid and landmark dots, inspect source dimensions, render FPS and inference time, and adjust or reset normalized offsets. Mirror mode transforms the displayed frame and effect layer together. Primary hand/person controls select by apparent size or screen side. Temporal filtering can reduce some false positives but cannot guarantee that photographs or background objects will never be detected. Auto quality adjusts inference and shader resolution according to observed performance; Low, Medium and High can also be selected. WebGL is optional and effects fall back to canvas glows if it is unavailable. Hand occlusion is not implemented: pose segmentation masks are person-level and do not reliably separate the palm from an effect. Physical-device tracking, latency and effect quality require user validation.

## Custom training

Custom Training fits a nearest-centroid classifier on MobileNet V2 image embeddings. Add at least two classes with at least two images each. One image per class is held out for evaluation; remaining examples fit the evaluation centroids, then all examples fit the saved model. A tiny holdout or duplicate images can produce misleading accuracy. Similarity scores are cosine similarities, not probabilities. Images remain in memory and are cleared when the page is left; the classifier itself is saved in localStorage and can be imported, exported, or deleted. It is a whole-image classifier, not an object detector.

## Install and offline shell

In a supported secure context, use the Install button when the browser offers it, or your browser's install-app menu. The service worker caches the application shell after the first successful online visit and offers an update button when a new version waits. The shell can reload offline; model assets hosted on other domains, OCR language data and previously unvisited lazy features are not guaranteed to work offline. An operating-system installation has not yet been manually verified.

## Analytics and AR

Analytics contains up to 120 recent inference samples held in memory, with actual measured latency and per-frame category observations at 50% detection confidence. Observations are not unique-object counts. The AR workspace supports effect selection, size, intensity, speed, color and optional pinch activation; Web Casting adds length and thickness, and Mystic Shield adds particle density; the procedural effects remain early versions and have not been visually validated with a physical camera.
