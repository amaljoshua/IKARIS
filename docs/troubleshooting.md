# Troubleshooting

- **Camera unavailable:** use HTTPS or localhost, grant camera permission, and close other applications that exclusively use the camera. Stop the camera before switching workspaces.
- **Model fails to load:** connect to the internet and retry. Model and runtime files are fetched from their original providers. The offline application shell does not guarantee model availability.
- **Custom classifier accuracy is poor:** use varied, clearly labelled images; avoid duplicates or near-duplicates, and evaluate with more independent examples. Similarities are not probabilities and a one-image-per-class holdout is not a robust benchmark.
- **AR effect is missing:** show the relevant hand or body to the camera. In pinch mode hold thumb and index finger close together. Landmark tracking may fail due to lighting, occlusion, hardware or browser support. Use manual activation as an alternative.
- **App update is waiting:** use the Update available button when shown. Reload after installation. Service worker support and install prompts vary by browser.
- **Offline shell is blank:** visit the application once online, wait for its service worker to install, and reload; lazy models and previously unopened modules may still need network access.

- **Character suggestion looks wrong:** compare a tighter crop, inspect several alternatives and try a franchise filter. CLIP ranks selected text candidates; it cannot verify an identity, and uncertainty warnings are heuristic.
- **AR tracking is displaced or slow:** open Advanced tracking & diagnostics in AR Studio, compare landmark dots with the hand, try mirror and frame-synchronized preview, and lower quality. These options do not guarantee alignment for occluded or upward-facing palms.
