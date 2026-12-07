import json
import math
import os
import shutil
import subprocess
import sys

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONFIG_PATH = os.path.join(BASE, "config.json")
WORK = os.path.join(BASE, "work")
CLIPS = os.path.join(WORK, "clips")
OUT = os.path.join(BASE, "output")

os.makedirs(WORK, exist_ok=True)
os.makedirs(CLIPS, exist_ok=True)
os.makedirs(OUT, exist_ok=True)

with open(CONFIG_PATH, "r", encoding="utf-8") as f:
    config = json.load(f)

W = int(config["canvas"]["width"])
H = int(config["canvas"]["height"])
FPS = int(config["canvas"]["fps"])
TOTAL = sum(float(s["duration"]) for s in config["scenes"])


def run(args, label=""):
    print("\n>>>", label or " ".join(args[:5]))
    proc = subprocess.run(args, cwd=BASE, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    if proc.returncode != 0:
        print(proc.stdout[-8000:])
        raise SystemExit(f"Command failed: {label}")
    return proc.stdout


def ffprobe_duration(path):
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", path
    ], cwd=BASE, text=True)
    return float(out.strip())


def pick_video(scene):
    folder = os.path.join(BASE, scene["dir"])
    files = [os.path.join(folder, f) for f in os.listdir(folder) if f.endswith(".webm")]
    if not files:
        raise SystemExit(f"No video found in {folder}")
    if scene.get("pick") == "largest":
        return max(files, key=os.path.getsize)
    return files[0]


def make_image_clip(scene, index):
    path = os.path.join(BASE, scene["path"])
    duration = float(scene["duration"])
    out = os.path.join(CLIPS, f"{index:02d}_{scene['id']}.mp4")
    fade_out_start = max(0.1, duration - 0.8)
    vf = (
        f"scale=2200:1238,"
        f"zoompan=z='min(zoom+0.00035,1.07)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s={W}x{H}:fps={FPS},"
        f"fade=t=in:st=0:d=0.8,fade=t=out:st={fade_out_start:.2f}:d=0.8,"
        f"format=yuv420p"
    )
    args = [
        "ffmpeg", "-y", "-loop", "1", "-i", path,
        "-vf", vf, "-t", f"{duration:.3f}", "-r", str(FPS),
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "18",
        "-pix_fmt", "yuv420p", "-video_track_timescale", "90000", "-an", out
    ]
    run(args, f"image clip {scene['id']}")
    return out


def make_video_clip(scene, index):
    source = pick_video(scene)
    trim = float(scene.get("trim", 0))
    duration = float(scene["duration"])
    source_after_trim = max(0.1, ffprobe_duration(source) - trim)
    stretch_to = scene.get("stretch_to")
    speed = (float(stretch_to) / source_after_trim) if stretch_to else 1.0
    out = os.path.join(CLIPS, f"{index:02d}_{scene['id']}.mp4")

    if scene["type"] == "mobile":
        bg = os.path.join(BASE, scene["background"])
        vf = (
            f"[0:v]scale={W}:{H}:force_original_aspect_ratio=decrease,"
            f"pad={W}:{H}:(ow-iw)/2:(oh-ih)/2:color=0x0b1020,setsar=1[bg];"
            f"[1:v]scale=444:960:force_original_aspect_ratio=decrease,"
            f"pad=444:960:(ow-iw)/2:(oh-ih)/2:color=0x0b1020,"
            f"fps={FPS},setpts=PTS*{speed:.8f}[phone];"
            f"[bg][phone]overlay=738:60:shortest=1,format=yuv420p[out]"
        )
        args = [
            "ffmpeg", "-y", "-loop", "1", "-i", bg,
            "-ss", f"{trim:.3f}", "-t", f"{min(source_after_trim, duration + 1):.3f}", "-i", source,
            "-filter_complex", vf, "-map", "[out]", "-t", f"{duration:.3f}",
            "-r", str(FPS), "-c:v", "libx264", "-preset", "veryfast", "-crf", "18",
            "-pix_fmt", "yuv420p", "-video_track_timescale", "90000", "-an", out
        ]
    else:
        vf = (
            f"scale={W}:{H}:force_original_aspect_ratio=decrease,"
            f"pad={W}:{H}:(ow-iw)/2:(oh-ih)/2:color=0x0b1020,"
            f"fps={FPS},setpts=PTS*{speed:.8f},"
            f"tpad=stop_mode=clone:stop_duration=0.5,format=yuv420p"
        )
        args = [
            "ffmpeg", "-y", "-ss", f"{trim:.3f}", "-t", f"{source_after_trim:.3f}", "-i", source,
            "-vf", vf, "-t", f"{duration:.3f}", "-r", str(FPS),
            "-c:v", "libx264", "-preset", "veryfast", "-crf", "18",
            "-pix_fmt", "yuv420p", "-video_track_timescale", "90000", "-an", out
        ]
    run(args, f"video clip {scene['id']}")
    return out


def build_clips():
    clip_paths = []
    for i, scene in enumerate(config["scenes"], 1):
        if scene["type"] == "image":
            clip_paths.append(make_image_clip(scene, i))
        else:
            clip_paths.append(make_video_clip(scene, i))
    with open(os.path.join(WORK, "concat.txt"), "w", encoding="utf-8") as f:
        for path in clip_paths:
            f.write("file '" + path.replace("\\", "/") + "'\n")
    raw_video = os.path.join(WORK, "video_raw.mp4")
    run([
        "ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", os.path.join(WORK, "concat.txt"),
        "-c", "copy", "-movflags", "+faststart", raw_video
    ], "concat video")
    return raw_video


def build_voice():
    inputs = []
    filters = []
    count = 0
    for item in config["narration"]:
        path = os.path.join(BASE, item["file"])
        inputs += ["-i", path]
        delay = int(round(float(item["start"]) * 1000))
        filters.append(
            f"[{count}:a]aformat=sample_rates={config['audio']['sample_rate']}:channel_layouts=stereo,"
            f"adelay={delay}|{delay}[a{count}]"
        )
        count += 1
    mix_inputs = "".join(f"[a{i}]" for i in range(count))
    filter_str = ";".join(filters) + (
        f";{mix_inputs}amix=inputs={count}:duration=longest:normalize=0,"
        f"apad=whole_dur={TOTAL:.3f},atrim=0:{TOTAL:.3f},alimiter=limit=0.95[voice]"
    )
    voice_wav = os.path.join(WORK, "voice_track.wav")
    args = ["ffmpeg", "-y"] + inputs + [
        "-filter_complex", filter_str, "-map", "[voice]",
        "-ar", str(config["audio"]["sample_rate"]), "-ac", "2",
        "-c:a", "pcm_s16le", voice_wav
    ]
    run(args, "narration timeline")
    run([
        "ffmpeg", "-y", "-i", voice_wav, "-c:a", "libmp3lame", "-b:a", "192k",
        os.path.join(OUT, "ClientFlow_CRM_Narration.mp3")
    ], "narration mp3")
    return voice_wav


def build_music():
    music_src = os.path.join(BASE, config["audio"]["music"])
    music_out = os.path.join(OUT, "ClientFlow_CRM_Background_Music.mp3")
    fade_out = max(0.0, TOTAL - 5.0)
    run([
        "ffmpeg", "-y", "-i", music_src, "-t", f"{TOTAL:.3f}",
        "-af", f"afade=t=in:st=0:d=2,afade=t=out:st={fade_out:.3f}:d=5",
        "-c:a", "libmp3lame", "-b:a", "192k", music_out
    ], "background music")
    return music_out


def build_mix(voice_wav, music_mp3):
    fade_out = max(0.0, TOTAL - 5.0)
    filter_str = (
        f"[0:a]aformat=sample_rates={config['audio']['sample_rate']}:channel_layouts=stereo,"
        f"volume=1.15,asplit=2[v1][v2];"
        f"[1:a]aformat=sample_rates={config['audio']['sample_rate']}:channel_layouts=stereo,"
        f"atrim=0:{TOTAL:.3f},afade=t=in:st=0:d=2,afade=t=out:st={fade_out:.3f}:d=5,volume=0.12[music];"
        f"[music][v2]sidechaincompress=threshold=0.02:ratio=8:attack=20:release=400[ducked];"
        f"[v1][ducked]amix=inputs=2:duration=first:dropout_transition=2,"
        f"alimiter=limit=0.95[aout]"
    )
    mix_path = os.path.join(WORK, "final_mix.m4a")
    run([
        "ffmpeg", "-y", "-i", voice_wav, "-i", music_mp3,
        "-filter_complex", filter_str, "-map", "[aout]",
        "-t", f"{TOTAL:.3f}", "-ar", str(config["audio"]["sample_rate"]), "-ac", "2",
        "-c:a", "aac", "-b:a", "192k", mix_path
    ], "final audio mix")
    return mix_path


def burn_captions(raw_video):
    subtitles_path = "assets/titles/captions.ass"
    vf = f"ass={subtitles_path}"
    silent = os.path.join(WORK, "video_silent.mp4")
    run([
        "ffmpeg", "-y", "-i", raw_video, "-vf", vf,
        "-c:v", "libx264", "-preset", "medium", "-crf", "18",
        "-pix_fmt", "yuv420p", "-r", str(FPS), "-an", silent
    ], "burn captions")
    shutil.copy2(silent, os.path.join(OUT, "ClientFlow_CRM_Demo_Silent.mp4"))
    return silent


def mux(silent_video, mix_audio):
    final = os.path.join(OUT, "ClientFlow_CRM_Demo_Final.mp4")
    run([
        "ffmpeg", "-y", "-i", silent_video, "-i", mix_audio,
        "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "copy",
        "-shortest", "-movflags", "+faststart", final
    ], "mux final")
    return final


def make_thumbnail():
    src = os.path.join(BASE, "assets", "titles", "thumbnail_1920.png")
    out = os.path.join(OUT, "ClientFlow_CRM_Thumbnail.jpg")
    run([
        "ffmpeg", "-y", "-i", src, "-vf", "scale=1280:720:flags=lanczos",
        "-q:v", "2", out
    ], "thumbnail")
    return out


def main():
    for folder in [CLIPS]:
        if os.path.isdir(folder):
            for f in os.listdir(folder):
                try:
                    os.remove(os.path.join(folder, f))
                except OSError:
                    pass
    raw_video = build_clips()
    voice_wav = build_voice()
    music_mp3 = build_music()
    mix_audio = build_mix(voice_wav, music_mp3)
    silent_video = burn_captions(raw_video)
    final = mux(silent_video, mix_audio)
    thumb = make_thumbnail()
    print("\nCreated:")
    for path in [final, os.path.join(OUT, "ClientFlow_CRM_Demo_Silent.mp4"),
                 os.path.join(OUT, "ClientFlow_CRM_Narration.mp3"), music_mp3, thumb]:
        print(f"  {path}  ({os.path.getsize(path) / 1024 / 1024:.2f} MB)")
    print(f"\nTarget duration: {TOTAL:.2f}s")


if __name__ == "__main__":
    main()
