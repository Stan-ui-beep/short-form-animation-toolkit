#!/usr/bin/env bash
# Preview v2 sound: recorded CC0 Foley (fetch_foley.sh) mixed by sfx_v2.py, +28 dB make-up gain,
# true-peak limited at 4x oversampling. Output audio/mix_v2.wav (48 kHz stereo, 30.000 s). No music.
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd)"
[ -d "$here/audio/foley" ] || "$here/src/fetch_foley.sh"
tmp="$(mktemp -d)"
python3 "$here/src/sfx_v2.py" "$here/audio/cues.json" "$here/audio/foley" "$tmp/raw.wav"
ffmpeg -hide_banner -y -loglevel error -i "$tmp/raw.wav" \
  -af "volume=28dB,aresample=192000,alimiter=limit=0.63:attack=1:release=80:level=false,aresample=48000" \
  -c:a pcm_s16le "$here/audio/mix_v2.wav"
rm -rf "$tmp"
ffmpeg -hide_banner -nostats -i "$here/audio/mix_v2.wav" -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|LRA|Peak):"
