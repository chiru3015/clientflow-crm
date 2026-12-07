import os
import subprocess
import sys
import winocr
from PIL import Image

video = sys.argv[1]
step = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0
start = float(sys.argv[3]) if len(sys.argv) > 3 else 0.0
end = float(sys.argv[4]) if len(sys.argv) > 4 else 1e9
BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TMP = os.path.join(BASE, "recordings", "ocr_tmp")
os.makedirs(TMP, exist_ok=True)

t = start
while t < end:
    out = os.path.join(TMP, f"frame_{t:07.2f}.png")
    subprocess.run([
        "ffmpeg", "-y", "-ss", str(t), "-i", video, "-frames:v", "1",
        "-vf", "scale=1100:-1", out
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    if os.path.exists(out):
        try:
            result = winocr.recognize_pil_sync(Image.open(out), "en-US")
            text = " | ".join(line["text"] for line in result.get("lines", []))
            text = " ".join(text.split())
            print(f"{t:6.1f}s: {text[:260]}")
        except Exception as exc:
            print(f"{t:6.1f}s: OCR error {exc}")
    t += step
