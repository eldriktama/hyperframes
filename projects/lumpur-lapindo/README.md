# Lumpur Lapindo · HyperFrames render test

This project tests the existing Three.js documentary scene with HyperFrames' deterministic HTML capture engine.

## Render settings
- 1080 × 1920 (9:16)
- 30 fps
- 128 seconds (the supplied VO.wav is 127.52 seconds; the final visual holds for the remaining fraction)
- HyperFrames HTML/Three.js capture, then FFmpeg muxes the complete narration as AAC.
- The source scene's timeline ends at 120 seconds, so the closing scene holds while the narration finishes.

## Add narration
Upload the provided narration file to this exact path in this repository:

`projects/lumpur-lapindo/assets/VO.wav`

The upload triggers the GitHub Actions render automatically. You can also run it manually from Actions → Render Lumpur Lapindo with HyperFrames → Run workflow.

## Download
When the run succeeds, download the artifact:
`lumpur-lapindo-hyperframes-mp4`

The final file is:
`lumpur_lapindo_hyperframes_1080x1920.mp4`
