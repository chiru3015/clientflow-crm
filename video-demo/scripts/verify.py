import json
import os
import re
import subprocess
import urllib.request

import winocr
from PIL import Image

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(BASE, "output")
FINAL = os.path.join(OUT, "ClientFlow_CRM_Demo_Final.mp4")
SILENT = os.path.join(OUT, "ClientFlow_CRM_Demo_Silent.mp4")
VOICE = os.path.join(OUT, "ClientFlow_CRM_Narration.mp3")
MUSIC = os.path.join(OUT, "ClientFlow_CRM_Background_Music.mp3")
QA_DIR = os.path.join(BASE, "assets", "screenshots")
os.makedirs(QA_DIR, exist_ok=True)


def run(args):
    proc = subprocess.run(args, cwd=BASE, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    return proc.returncode, proc.stdout


def probe(path):
    code, out = run([
        "ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json", path
    ])
    if code != 0:
        raise RuntimeError(out)
    return json.loads(out)


def duration_of(path):
    return float(probe(path)["format"]["duration"])


def url_status(url):
    request = urllib.request.Request(url, headers={"User-Agent": "ClientFlow-CRM-Video-QA/1.0"})
    try:
        with urllib.request.urlopen(request, timeout=25) as response:
            return response.status
    except Exception as exc:
        return f"ERROR: {exc}"


def image_size(path):
    with Image.open(path) as image:
        return image.size


def volume_info(path, audio_only=True):
    args = ["ffmpeg", "-hide_banner", "-i", path]
    if audio_only:
        args += ["-vn"]
    args += ["-af", "volumedetect", "-f", "null", "-"]
    _, out = run(args)
    mean = re.search(r"mean_volume:\s*([-+\d.]+) dB", out)
    maxv = re.search(r"max_volume:\s*([-+\d.]+) dB", out)
    return {
        "mean_db": float(mean.group(1)) if mean else None,
        "max_db": float(maxv.group(1)) if maxv else None,
    }


def decode_check(path):
    code, out = run(["ffmpeg", "-v", "error", "-i", path, "-f", "null", "-"])
    return code == 0 and not out.strip(), out.strip()[:500]


def black_check(path):
    _, out = run([
        "ffmpeg", "-hide_banner", "-i", path,
        "-vf", "blackdetect=d=0.5:pix_th=0.05", "-an", "-f", "null", "-"
    ])
    hits = re.findall(r"black_start:([\d.]+).*black_end:([\d.]+)", out)
    return hits


def silence_check(path):
    _, out = run([
        "ffmpeg", "-hide_banner", "-i", path, "-vn",
        "-af", "silencedetect=noise=-42dB:d=1.5", "-f", "null", "-"
    ])
    starts = [float(x) for x in re.findall(r"silence_start:\s*([\d.]+)", out)]
    ends = [float(x) for x in re.findall(r"silence_end:\s*([\d.]+)", out)]
    durations = []
    for i, start in enumerate(starts):
        if i < len(ends):
            durations.append(ends[i] - start)
    return durations


def extract_frame(path, t, name):
    out = os.path.join(QA_DIR, name)
    code, _ = run([
        "ffmpeg", "-y", "-i", path, "-ss", f"{t:.2f}",
        "-frames:v", "1", "-update", "1", out
    ])
    return out if code == 0 and os.path.exists(out) else None


def ocr(path):
    if not path or not os.path.exists(path):
        return ""
    try:
        result = winocr.recognize_pil_sync(Image.open(path), "en-US")
        return " ".join(line["text"] for line in result.get("lines", [])).strip()
    except Exception as exc:
        return f"OCR_ERROR:{exc}"


def normalize(text):
    t = text.lower()
    replacements = {"0": "o", "1": "l", "|": "i", "5": "s", "8": "b"}
    for a, b in replacements.items():
        t = t.replace(a, b)
    return re.sub(r"[^a-z0-9]+", " ", t)


def has_needle(text, needle):
    raw = text.lower()
    if needle == "wd crm 001":
        return bool(re.search(r"wd[\s-]*crm[\s-]*[o0]{2}[il1]", raw))
    if needle == "das crm 001":
        return bool(re.search(r"das[\s-]*crm[\s-]*[o0]{2}[il1]", raw))
    return needle in normalize(text)


def main():
    results = {}
    results["files_exist"] = all(os.path.exists(p) for p in [FINAL, SILENT, VOICE, MUSIC])
    final_probe = probe(FINAL)
    final_format = final_probe["format"]
    video_stream = next(s for s in final_probe["streams"] if s["codec_type"] == "video")
    audio_stream = next(s for s in final_probe["streams"] if s["codec_type"] == "audio")

    results["duration"] = float(final_format["duration"])
    results["size_mb"] = int(final_format["size"]) / 1024 / 1024
    results["resolution"] = f"{video_stream['width']}x{video_stream['height']}"
    results["fps"] = video_stream["r_frame_rate"]
    results["video_codec"] = video_stream["codec_name"]
    results["audio_codec"] = audio_stream["codec_name"]
    results["audio_channels"] = audio_stream.get("channels")
    results["audio_sample_rate"] = audio_stream.get("sample_rate")

    results["duration_ok"] = 180 <= results["duration"] <= 300
    results["resolution_ok"] = results["resolution"] == "1920x1080"
    results["fps_ok"] = results["fps"] in ("30/1", "60/2")
    results["codec_ok"] = results["video_codec"] == "h264" and results["audio_codec"] == "aac"

    results["decode_ok"], decode_err = decode_check(FINAL)
    results["decode_error"] = decode_err
    results["black_gaps"] = black_check(FINAL)
    results["silence_durations"] = silence_check(FINAL)
    results["longest_silence"] = max(results["silence_durations"], default=0.0)
    results["voice_volume"] = volume_info(VOICE)
    results["music_volume"] = volume_info(MUSIC)
    results["final_volume"] = volume_info(FINAL)
    results["github_status"] = url_status("https://github.com/chiru3015/clientflow-crm")
    results["live_status"] = url_status("https://clientflow-crm-navy.vercel.app")
    thumbnail = os.path.join(OUT, "ClientFlow_CRM_Thumbnail.jpg")
    results["thumbnail_size"] = image_size(thumbnail) if os.path.exists(thumbnail) else None

    # Representative frames and OCR checks
    checks = [
        ("opening", 4.0, ["clientflow crm", "wd crm 001", "das crm 001"]),
        ("dashboard", 30.0, ["dashboard", "total customers", "lead conversion"]),
        ("customers", 55.0, ["customers", "search"]),
        ("activities_leads", 82.0, ["activities", "leads"]),
        ("reports_settings", 110.0, ["reports", "settings"]),
        ("mobile", 135.0, ["dashboard", "customers"]),
        ("closing", 170.0, ["thank you", "github", "clientflow crm", "vercel app"]),
    ]
    frame_results = []
    for name, t, needles in checks:
        frame = extract_frame(FINAL, t, f"qa_{name}.png")
        text = ocr(frame)
        hits = {needle: has_needle(text, needle) for needle in needles}
        frame_results.append({
            "name": name,
            "time": t,
            "text": text[:300],
            "hits": hits,
        })
    results["frames"] = frame_results

    # Write report
    lines = []
    lines.append("# ClientFlow CRM Demo Video - Production Report\n")
    lines.append("Generated automatically after final encode and verification.\n")
    lines.append("## Deliverables\n")
    for path in [FINAL, SILENT, VOICE, MUSIC, os.path.join(OUT, "ClientFlow_CRM_Thumbnail.jpg")]:
        lines.append(f"- `{os.path.relpath(path, BASE)}` — {os.path.getsize(path) / 1024 / 1024:.2f} MB")
    lines.append("\n## Final video properties\n")
    lines.append(f"- Duration: **{results['duration']:.2f} s** ({int(results['duration'] // 60)}:{results['duration'] % 60:05.2f})")
    lines.append(f"- File size: **{results['size_mb']:.2f} MB**")
    lines.append(f"- Resolution: **{results['resolution']}**")
    lines.append(f"- Frame rate: **{results['fps']}**")
    lines.append(f"- Video codec: **H.264 / {results['video_codec']}**")
    lines.append(f"- Audio codec: **AAC / {results['audio_codec']}**, {results['audio_channels']} channels, {results['audio_sample_rate']} Hz")
    lines.append(f"- Duration in 3–5 minute range: **{'PASS' if results['duration_ok'] else 'FAIL'}**")
    lines.append(f"- Resolution 1920×1080: **{'PASS' if results['resolution_ok'] else 'FAIL'}**")
    lines.append(f"- Frame rate 30 FPS: **{'PASS' if results['fps_ok'] else 'FAIL'}**")
    lines.append(f"- Requested codecs: **{'PASS' if results['codec_ok'] else 'FAIL'}**")
    lines.append("\n## Audio measurements\n")
    lines.append(f"- Narration MP3 mean/max: **{results['voice_volume']['mean_db']} dB / {results['voice_volume']['max_db']} dB**")
    lines.append(f"- Background music MP3 mean/max: **{results['music_volume']['mean_db']} dB / {results['music_volume']['max_db']} dB**")
    lines.append(f"- Final mix mean/max sample level: **{results['final_volume']['mean_db']} dB / {results['final_volume']['max_db']} dB**")
    lines.append("- Target: voice clearly above music, music quiet, no sample clipping above 0 dBFS.")
    lines.append("\n## Publication status\n")
    lines.append(f"- GitHub repository HTTP status: **{results['github_status']}** (`https://github.com/chiru3015/clientflow-crm`)")
    lines.append(f"- Live application HTTP status: **{results['live_status']}** (`https://clientflow-crm-navy.vercel.app`)")
    lines.append("- YouTube upload: **pending manual upload**. The owner must review the final video and publish it; no automatic upload was performed.")
    lines.append(f"- Thumbnail dimensions: **{results['thumbnail_size'][0]}x{results['thumbnail_size'][1]}**" if results["thumbnail_size"] else "- Thumbnail dimensions: **missing**")
    lines.append("\n## QA checks\n")
    lines.append(f"- Full decode verification: **{'PASS' if results['decode_ok'] else 'FAIL'}**")
    if decode_err:
        lines.append(f"  - Decode output: `{decode_err}`")
    lines.append(f"- Black gaps detected (>=0.5 s): **{len(results['black_gaps'])}**")
    lines.append(f"- Longest silence >=1.5 s: **{results['longest_silence']:.2f} s**")
    lines.append("- Browser recording source: Playwright automation against the live Vercel deployment (1920×1080, 30 FPS target).")
    lines.append("- Narration voice: Microsoft Edge TTS `en-IN-NeerjaNeural` (Indian English, female).")
    lines.append("- Background music: original generated corporate ambient bed (`scripts/prepare_music.py`), royalty-free, no external license needed.")
    lines.append("- Captions: burned-in ASS subtitles with section labels and concise captions.")
    lines.append("\n## Representative frame checks (OCR)\n")
    lines.append("| Section | Time | Recognized text | Required terms found |")
    lines.append("|---|---:|---|---|")
    for frame in frame_results:
        found = ", ".join(k for k, v in frame["hits"].items() if v) or "none"
        lines.append(f"| {frame['name']} | {frame['time']:.1f}s | {frame['text'][:110].replace('|', '/')} | {found} |")
    lines.append("\n## Known limitations\n")
    lines.append("- The final video and audio were not listened to by a human during this automated run; audio quality statements are based on measured levels only.")
    lines.append("- Captions were verified with OCR; minor OCR misreads of small UI text can occur.")
    lines.append("- GitHub and live URLs are shown on the closing slide and metadata; both URLs were checked for public HTTP access during verification.")
    lines.append("- The app is frontend-only; the demo uses simulated authentication and LocalStorage. No real backend, database, email delivery or production auth is claimed.")
    lines.append("- Music is algorithmically generated with FFmpeg/NumPy rather than a downloaded commercial track; it is original and license-free for this submission.")

    report_path = os.path.join(BASE, "VIDEO_PRODUCTION_REPORT.md")
    with open(report_path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")
    print(f"Report written: {report_path}")
    print(json.dumps({
        "duration": results["duration"],
        "resolution": results["resolution"],
        "fps": results["fps"],
        "video_codec": results["video_codec"],
        "audio_codec": results["audio_codec"],
        "decode_ok": results["decode_ok"],
        "black_gaps": len(results["black_gaps"]),
        "longest_silence": results["longest_silence"],
        "final_volume": results["final_volume"],
        "frame_hits": {f["name"]: f["hits"] for f in frame_results},
    }, indent=2))


if __name__ == "__main__":
    main()
