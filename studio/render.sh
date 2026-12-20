#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
clang++ -std=c++17 -O3 studio/session.cpp -o studio/render
for i in 0 1 2 3; do
  studio/render "$i" | ffmpeg -loglevel error -y -f f32le -ar 32000 -ac 2 -i - -b:a 160k "music/$i.mp3"
done
rm studio/render
python3 studio/levels.py
