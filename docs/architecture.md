# Architecture and model management

The detection workspace loads a COCO SSD graph lazily, applies class-aware suppression, associates temporary tracks, and renders detections in a fitted canvas. Analytics stores at most 120 actual inference observations in component memory. It reports per-frame category counts, not unique objects.

Advanced Recognition uses MobileNet V2, Tesseract.js and optional CLIP; motion/AR uses MediaPipe task models. Custom Training fits normalized nearest centroids to MobileNet embeddings, stores only centroids and labels in browser localStorage, and exposes import/export/delete. Camera and user media remain local to the browser. Model and OCR assets are fetched from their respective hosts. Model caching and unloading are not comprehensive; only the detection model has an explicit unload action.

The production service worker is emitted by Vite from the build's HTML asset references. It caches the shell and selected same-origin assets; external models are not precached. Waiting updates are activated on user request. It does not make all features available offline.
