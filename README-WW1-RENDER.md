# WWI Hybrid Three.js + PixiJS — HyperFrames render

Upload both original files into `ww1-input/` on this branch:
- `ww1-input/source.html` — supplied `ww1_hybrid_three_pixi_demo.html`
- `ww1-input/narration.wav` — supplied 24 kHz mono WAV (114.55 seconds)

After both files are committed, GitHub Actions builds a seekable HyperFrames composition, validates it, renders MP4, and publishes the output as the downloadable artifact `ww1-hyperframes-mp4`.

Target: 1080×1920 (9:16), 30 FPS, 114.55 seconds, H.264 MP4, full narration. The original seven scene sections are remapped across the full audio duration.

The source HTML and WAV are intentionally not included in this commit; add the two files above to start the render.
