#!/bin/bash
cd "$(dirname "$0")"; FF=$(python -c "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())")
[ -f _video.mp4 ] || python render.py "reel.html?q=0.667" --fps 30 --dur 14 --out _video.mp4 2>&1 | grep -E "^ok|rror|Trace|/ 420"
echo "video done $(date +%H:%M)"
until [ -f _mix.wav ]; do sleep 10; done
"$FF" -y -v error -i _video.mp4 -i _mix.wav -map 0:v -map 1:a -c:v libx264 -preset slow -b:v 4500k -maxrate 6M -bufsize 9M -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart reel.mp4 && echo "reel.mp4 ok"
