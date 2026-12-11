#!/usr/bin/env bash
set -euo pipefail
mkdir -p assets
curl -fL --connect-timeout 15 --max-time 90 --retry 2 --retry-delay 2 'https://opengameart.org/sites/default/files/the_final_battle.ogg' -o assets/the_final_battle.ogg
curl -fL --retry 3 'https://sfxmint.com/dl/ambience-room-tone-54.mp3' -o assets/room-tone.mp3
curl -fL --retry 3 'https://sfxmint.com/dl/transition-riser-37.mp3' -o assets/riser.mp3
curl -fL --retry 3 'https://sfxmint.com/dl/transition-impact-hit-76.mp3' -o assets/impact.mp3
printf 'Audio assets ready.\n'
