<img src="public/ikaris-logo.jpg" alt="IKARIS winged eye logo" width="280">

# IKARIS

**Real-Time Visual Intelligence** · Detect. Understand. Augment.

IKARIS is an early, local-first browser object-detection workspace. It uses TensorFlow.js COCO-SSD Lite to detect a fixed set of 80 common object classes in camera frames and uploaded images or videos. Detection happens in the browser; the model is fetched from Google's hosting on first use. No media upload to a server is implemented.

## Status

This is an incomplete implementation, not a production release. Camera and upload workflows, object detection, basic tracking, on-demand MobileNet image classification, English OCR, and hand/body landmarks are implemented. AR Studio contains six early procedural landmark-anchored effect prototypes. The prototypes do not yet satisfy the full effect and gesture specifications and require physical-camera testing. Open-vocabulary detection, fictional-character recognition, custom training, segmentation, depth, and PWA/offline functionality remain unimplemented. No accuracy or performance guarantees are made.

## Development

Requires Node.js and npm. Run `npm install`, `npm run dev`, and open the localhost URL. Run `npm test` for unit tests and `npm run build` for the production build. Camera access requires localhost or HTTPS and user permission. The model download requires an internet connection. WebGL is attempted first, with CPU fallback.

## Privacy and models

Camera permission is requested only after starting the camera. Stop the camera using the square button. Uploaded files stay in browser memory. The application requests model files from Google; it does not include analytics or account creation. The [TensorFlow.js COCO-SSD package](https://github.com/tensorflow/tfjs-models/tree/master/coco-ssd) is Apache-2.0; inspect upstream model terms and dependencies before distribution. The model is a general object detector, not a face-identification or open-vocabulary system.

## Architecture

React renders the workspace. `src/App.tsx` manages media streams, lazy model loading and the inference loop. `src/detection.ts` handles filtering and export formatting. The canvas shares the intrinsic dimensions of its input and is rendered over the media element. On unmount, media tracks and the detector are released.

## Known limitations

Tracking uses a basic class-aware bounding-box overlap method. IDs are temporary, non-identifying, and can switch during overlaps or occlusions. Segmentation, depth, custom training, open-vocabulary and fictional-character recognition, recording, installation and offline support are not implemented. OCR is currently English-only; MobileNet is a fixed-label ImageNet classifier and can be uncertain. The AR effects are early prototypes, not complete versions of the requested effects. Video playback and inference run independently. Fullscreen and overlay alignment require browser/device testing. Model assets are network-hosted and not cached for offline use. Actual model inference has been tested with browser fixtures, but physical-camera landmark and effects testing is outstanding. The interface includes navigation entries for planned work, explicitly marked as unimplemented.

## Browser tests

Run `npm run test:browser` with Microsoft Edge installed at the path in `playwright.config.ts`. These tests download the real COCO-SSD model from its upstream host and require network access. The browser suite uses a public-domain Wikimedia cat image, exercises model inference, overlay sizing, filtering, source replacement, a fake camera and browser-recorded video. A fake camera is not a physical camera test. Results depend on device and browser; the model can misclassify objects. Run `npm run typecheck` and `npm run lint` for additional checks.

Appearance controls support dark, light, and system preferences; animations can be disabled in Settings. The detection workspace also supports snapshots and collapsible navigation and inspector panels.

Detection cards can be expanded to view a local crop and source-pixel coordinates. The telemetry chart shows measured inference durations for the current session; it is not a rendering or camera frame-rate graph.

Detector notes: Fast Scan uses SSD Lite MobileNet V2; Accurate Scan uses SSD MobileNet V2. Both are fixed-category COCO detectors, not open-vocabulary models. They load on demand. Post-processing uses class-aware overlap suppression with an IoU threshold separate from the minimum candidate score. This can preserve overlapping objects of different classes but does not guarantee recognition of a phone. Tracker display numbers are per category and session-local; overlap or occlusion can still cause switches. See THIRD_PARTY_NOTICES.md for the class map license.

## Recognition and motion

Advanced Recognition accepts JPEG, PNG, and WebP images or captures a camera frame. Deep Scan runs MobileNet V2 classification locally and displays probabilities; it does not localize objects or identify fictional characters. OCR runs Tesseract.js for English text locally, with editable, copyable and downloadable output. Both download their model or language data on first use.

Motion Tracking loads MediaPipe Hand Landmarker and Pose Landmarker Lite, reports up to two hands, a basic pinch heuristic, and body pose landmarks. AR Studio draws early procedural effects on the detected landmarks. These visualizations are not identity recognition, and are not yet a complete gesture or effects system. Models and runtime assets require network access.
