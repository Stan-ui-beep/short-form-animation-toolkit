#!/usr/bin/env bash
# Rebuild the sound-effects mix: synthesise (sfx.py, +21 dB make-up gain) then true-peak limit at 4x oversampling.
# Result: audio/mix_v1.wav (48 kHz stereo, 30.000 s). No music; silence after ~29.05 s stays digital zero.
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd)"
tmp="$(mktemp -d)"
python3 "$here/src/sfx.py" "$here/audio/cues.json" "$tmp/pre.wav" 21
ffmpeg -hide_banner -y -loglevel error -i "$tmp/pre.wav" \
  -af "aresample=192000,alimiter=limit=0.63:attack=1:release=60:level=false,aresample=48000" \
  -c:a pcm_s16le "$here/audio/mix_v1.wav"
rm -rf "$tmp"
ffmpeg -hide_banner -nostats -i "$here/audio/mix_v1.wav" -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|LRA|Peak):"
