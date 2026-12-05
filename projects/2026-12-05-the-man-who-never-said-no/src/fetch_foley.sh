#!/usr/bin/env bash
# Fetch the CC0 Foley recordings used by sfx_v2.py into audio/foley/ (git-ignored).
# Sources (all CC0 1.0 by Kenney Vleugels, kenney.nl):
#   Impact Sounds + RPG Audio  — GitHub ports by Boyquotes (CC0 LICENSE file included in each repo)
#   Casino Audio (card/paper)  — mirrored in pigdevstudio/assets (Kenney "Casino Audio (1.1)", CC0)
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd)"
dst="$here/audio/foley"; mkdir -p "$dst"
tmp="$(mktemp -d)"
for r in kenney-impact-sounds-for-godot kenney-rpg-audio-for-godot; do
  GIT_LFS_SKIP_SMUDGE=1 git clone -q --depth 1 "https://github.com/Boyquotes/$r" "$tmp/$r"
  find "$tmp/$r/addons" -name '*.ogg' -exec cp {} "$dst/" \;
done
B=https://raw.githubusercontent.com/pigdevstudio/assets/master/sandbox/audio/cassino_sfx
for n in cardFan1 cardFan2 cardOpenPackage1 cardOpenPackage2 cardPlace1 cardPlace2 cardPlace3 cardPlace4 \
         cardShove1 cardShove2 cardShove3 cardShove4 cardShuffle cardSlide1 cardSlide2 cardSlide3 cardSlide4 \
         cardSlide5 cardSlide6 cardSlide7 cardSlide8 cardTakeOutPackage1 cardTakeOutPackage2; do
  curl -sfL -o "$dst/$n.ogg" "$B/$n.ogg"
done
rm -rf "$tmp"
ls "$dst" | wc -l
