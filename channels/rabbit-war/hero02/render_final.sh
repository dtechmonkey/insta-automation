#!/bin/bash
cd "$(dirname "$0")"
python render.py "reel.html?q=0.667" --fps 30 --dur 15 --out _video.mp4 > _render.log 2>&1
echo "video done $(date +%H:%M)" >> _render.log
