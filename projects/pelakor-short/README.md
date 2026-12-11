# Di Balik Meja — 10-second vertical animated short

A self-contained HyperFrames composition for a 10-second 9:16 dramatic relationship-confrontation scene.

## Specs
- 1080 × 1920, 24 fps, exactly 10 seconds
- Anime-inspired character illustration with layered cinematic restaurant environment
- Three distinct characters; camera push-ins, reaction beats, hand contact, entrance, confrontation and final close-up
- CC0 orchestral bed, room ambience, riser and final impact (downloaded by the helper script)
- No paid generation API

## Requirements
- Node.js 22.19+
- FFmpeg + FFprobe
- Chrome Headless Shell (HyperFrames can provision it)

## Run locally
From this folder:

```bash
bash scripts/fetch-assets.sh
npx --yes hyperframes@0.10.10 doctor --json
npx --yes hyperframes@0.10.10 check --json
npx --yes hyperframes@0.10.10 snapshot --at 0,2.5,3.4,4.8,6.8,8.5,9.7
npx --yes hyperframes@0.10.10 render --fps 24 --quality looks --output renders/pelakor-10s.mp4
```

The render is local; no account or paid API is required. The helper script fetches three openly licensed audio files. The orchestral track is CC0 from OpenGameArt; room tone, riser and impact are CC0 from SFXMint.

## Notes
The characters and environment are original vector artwork authored for this project, not stock images. The final frame is a tight emotional close-up, with no burned-in subtitles or logos.
