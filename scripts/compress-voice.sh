#!/bin/bash
# 큐비 음성 줄이기: public/voice 안의 mp3 중 비트레이트가 80kbps보다 큰 파일만 64kbps 모노로 다시 만든다.
# 앱에 음성을 넣어 오프라인으로 쓰려면 용량을 줄여야 한다 (320kbps 약 96MB → 64kbps 약 19MB).
# 새 음성을 public/voice에 복사한 뒤 한 번 실행하면 된다: npm run voice:compress (ffmpeg 필요)
set -e
cd "$(dirname "$0")/.."
tmp="$(mktemp -d)"
count=0
for f in public/voice/*.mp3 public/voice/en/*.mp3; do
  rate=$(ffprobe -v error -select_streams a:0 -show_entries stream=bit_rate -of csv=p=0 "$f")
  if [ "${rate:-0}" -gt 80000 ]; then
    ffmpeg -v error -y -i "$f" -ac 1 -b:a 64k -map_metadata -1 "$tmp/out.mp3"
    cp "$tmp/out.mp3" "$f"
    count=$((count + 1))
  fi
done
echo "줄인 파일: $count 개"
du -sh public/voice
