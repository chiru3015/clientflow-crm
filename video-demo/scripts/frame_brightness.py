import os
import subprocess
import sys
import tempfile
import numpy as np
from PIL import Image

video = sys.argv[1]
start = int(sys.argv[2]) if len(sys.argv) > 2 else 0
end = int(sys.argv[3]) if len(sys.argv) > 3 else 60
frame = os.path.join(tempfile.gettempdir(), "cf_frame.png")
for t in range(start, end):
    subprocess.run([
        "ffmpeg", "-y", "-ss", str(t), "-i", video, "-frames:v", "1",
        "-vf", "scale=480:-1", frame
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    im = Image.open(frame).convert("RGB")
    a = np.array(im)
    print(f"{t:3d}s mean={a.mean():6.1f} left={a[:, :120].mean():6.1f} center={a[:, 120:360].mean():6.1f}")
