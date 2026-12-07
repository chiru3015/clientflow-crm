import os
import subprocess
import tempfile
import winocr
from PIL import Image

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(BASE, "recordings", "raw_final")
TMP = os.path.join(BASE, "recordings", "analysis_frames")
os.makedirs(TMP, exist_ok=True)

for scene in sorted(os.listdir(RAW)):
    scene_dir = os.path.join(RAW, scene)
    if not os.path.isdir(scene_dir):
        continue
    videos = [f for f in os.listdir(scene_dir) if f.endswith(".webm")]
    if not videos:
        continue
    video = os.path.join(scene_dir, videos[0])
    print("\n###", scene)
    duration = float(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", video
    ]).decode().strip())
    t = 0
    while t < duration:
        out = os.path.join(TMP, f"{scene}_{t:05.1f}.png")
        subprocess.run([
            "ffmpeg", "-y", "-ss", str(t), "-i", video, "-frames:v", "1",
            "-vf", "scale=960:-1", out
        ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        if os.path.exists(out):
            try:
                result = winocr.recognize_pil_sync(Image.open(out), "en-US")
                text = " | ".join(line["text"] for line in result.get("lines", []))
                text = " ".join(text.split())
                print(f"{t:5.1f}s: {text[:220]}")
            except Exception as exc:
                print(f"{t:5.1f}s: OCR error {exc}")
        t += 2.0
