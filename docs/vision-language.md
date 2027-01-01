# Vision-language model selection

IKARIS uses the optional `Xenova/clip-vit-base-patch32` quantized ONNX model with Transformers.js in a browser worker using WASM. The model repository declares MIT licensing; its quantized combined model is approximately 154 MB. Browser runtime memory is higher than file size and depends on device, backend, and other open applications; no 8 GB compatibility guarantee is made. The model and runtime are downloaded on demand, and image data is processed in the browser.

CLIP compares an image against a candidate list. The returned softmax values are relative to that list, are not calibrated confidence, and do not demonstrate the presence of a character absent from the list. Small, reflective, angled and occluded screens can fail. Selection is manually drawn; it is not screen segmentation or arbitrary open-vocabulary object detection. The physical-object detector and content comparison are separate. User-provided images are not transmitted by the inference code; the model assets are requested from Hugging Face and runtime assets from the library's configured distribution.

Florence-2 base is MIT-licensed and can perform captioning and detection, but uses a more complex multi-component encoder-decoder graph. Its quantized components total substantially more than CLIP's 154 MB combined model, and performance on an ordinary 8 GB laptop was not established. SigLIP's original model is Apache-2.0 licensed; however browser ONNX model selection, memory and fictional-character evaluation were not verified here. These remain candidates for future measured comparison rather than unsupported claims of superior accuracy.

Sources: https://huggingface.co/Xenova/clip-vit-base-patch32 ; https://huggingface.co/Xenova/clip-vit-base-patch32/tree/main/onnx ; https://huggingface.co/microsoft/Florence-2-base ; https://huggingface.co/onnx-community/Florence-2-base-ft/tree/main/onnx ; https://huggingface.co/google/siglip-base-patch16-224 ; https://github.com/openai/CLIP/blob/main/model-card.md .


## Fictional-character comparison catalogue

Catalogue v1.0 contains 36 text-only candidates across Marvel, DC, Naruto, One Piece, Dragon Ball, Jujutsu Kaisen, Demon Slayer and Pokémon, plus general-scene alternatives. Names, aliases, franchise names and short non-spoiler descriptions are authored metadata; no reference artwork or image embeddings are distributed. Franchise filtering narrows character choices while retaining selected general-scene alternatives. A simple relative-score rule displays an unknown/uncertain warning, but it is not a calibrated probability or a validated rejection threshold. Results depend heavily on the candidate set and can be incorrect even when a character ranks first. There has been no controlled held-out evaluation of character accuracy, art-style robustness or out-of-catalogue rejection; do not report top-k accuracy.

The character mode uses whole-image or selected-region comparison and an optional separate physical-object detector. It does not identify real people or upload the image. Model downloads, cancellation and browser memory limits are described above.

## Observed smoke-test results

In one browser run on two existing unrelated fixtures, the cat image was flagged unknown/uncertain but ranked Monkey D. Luffy first (10.2% relative match); this is a clear false suggestion. The whole phone image was also flagged unknown/uncertain, with “blank screen” first (17.3%). The separate object detector reported person and cell phone on that phone fixture. CLIP's separate device comparison ranked tablet above smartphone (29.5% versus 20.6%). These scores depend on their candidate lists and are not probabilities. This two-image smoke test does not measure fictional-character accuracy; no licensed independent character test set was available.
