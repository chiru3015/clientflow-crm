import sys
from PIL import Image
import winocr

path = sys.argv[1]
im = Image.open(path).convert("RGB")
for y in range(0, im.height, 100):
    crop = im.crop((0, y, im.width, min(im.height, y + 100)))
    try:
        lines = winocr.recognize_pil_sync(crop, "en-US")["lines"]
        text = " | ".join(line["text"] for line in lines)
    except Exception as exc:
        text = f"ERROR {exc}"
    print(f"{y:4d}: {text[:220]}")
