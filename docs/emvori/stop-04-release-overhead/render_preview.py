"""Reproduce the approved portrait review MP4 offline."""

import argparse
import json
from math import pi, sin
from pathlib import Path
import subprocess

from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parent
DATA = json.loads((ROOT / "Sequence_Manifest.json").read_text(encoding="utf-8"))
REFERENCE = DATA["reference"]
WIDTH = REFERENCE["width"]
HEIGHT = REFERENCE["height"]
PICTURE_HEIGHT = REFERENCE["picture_height"]
FPS = REFERENCE["fps"]
DURATION = REFERENCE["duration_seconds"]
AFFINE = Image.Transform.AFFINE
BILINEAR = Image.Resampling.BILINEAR


def load_image(path):
    with Image.open(ROOT / path) as image:
        return image.convert("RGBA")


def ease(progress):
    fraction = max(0, min(progress, 1))
    return fraction * fraction * (3 - 2 * fraction)


def project(image, left, top, art_width, art_height):
    sx, sy = image.width / art_width, image.height / art_height
    return image.transform(
        (WIDTH, PICTURE_HEIGHT),
        AFFINE,
        (sx, 0, -left * sx, 0, sy, -top * sy),
        BILINEAR,
    )


def reader(words, serif, sans):
    panel = Image.new("RGB", (WIDTH, HEIGHT - PICTURE_HEIGHT), "#10232a")
    pen = ImageDraw.Draw(panel)
    pen.line((0, 0, WIDTH, 0), fill="#78674b")
    pen.text((42, 40), "E M V O R I", font=sans, fill="#c7ac76")
    lines = []
    line = ""
    for word in words.split():
        trial = f"{line} {word}".strip()
        if line and pen.textlength(trial, font=serif) > WIDTH - 84:
            lines.append(line)
            line = word
        else:
            line = trial
    lines.append(line)
    for index, line in enumerate(lines):
        pen.text((42, 105 + index * 63), line, font=serif, fill="#f4eedf")
    return panel


def cloud_over(frame, image, x, y):
    left = round(x - image.width / 2)
    top = round(y - image.height / 2)
    if left < WIDTH and top < PICTURE_HEIGHT and left + image.width > 0 and top + image.height > 0:
        frame.alpha_composite(image, (left, top))


class Scene:
    def __init__(self, serif_path, sans_path):
        self.terrace = load_image(DATA["terrace"]["image"])
        self.rock = load_image(DATA["wipe"]["image"])
        threshold = DATA["wipe"]["opaque_alpha_threshold"]
        self.rock.putalpha(self.rock.getchannel("A").point(lambda a: 255 if a >= threshold else a))
        overhead = DATA["overhead"]
        self.terrain = load_image(overhead["terrain"])
        self.hawk = load_image(overhead["hawk"])
        self.mist = [(item["origin"], load_image(item["image"])) for item in overhead["mist"]]
        self.clouds = [(item["origin"], load_image(item["image"])) for item in overhead["clouds"]]
        serif = ImageFont.truetype(serif_path, 42)
        sans = ImageFont.truetype(sans_path, 21)
        self.panels = [reader(cue["text"], serif, sans) for cue in DATA["reference_narration"]]

    def terrace_frame(self, time):
        factor = PICTURE_HEIGHT / self.terrace.height
        start, end = DATA["terrace"]["crop_left_native_px"]
        left = start + (end - start) * ease(time / DATA["wipe"]["switch_under_cover"])
        return project(self.terrace, -left * factor, 0, self.terrace.width * factor, PICTURE_HEIGHT)

    def overhead_frame(self, time):
        wipe_time = DATA["wipe"]["switch_under_cover"]
        overhead = DATA["overhead"]
        progress = max(0, min((time - wipe_time) / (DURATION - wipe_time), 1))
        multiplier = overhead["layout_multiplier"]
        terrain_width = overhead["terrain_width_layout_px"]
        terrain_height = terrain_width * self.terrain.height / self.terrain.width
        x0, y0 = overhead["terrain_start_layout_px"]
        x1, y1 = overhead["terrain_end_layout_px"]
        tx, ty = x0 + (x1 - x0) * progress, y0 + (y1 - y0) * progress
        frame = project(self.terrain, tx * multiplier, ty * multiplier,
                        terrain_width * multiplier, terrain_height * multiplier)
        dx, dy = overhead["mist_drift_layout_px"]
        for (x, y), puff in self.mist:
            cloud_over(frame, puff, (x + tx + dx * progress) * multiplier, (y + ty + dy * progress) * multiplier)
        dx, dy = overhead["clouds_drift_layout_px"]
        for (x, y), puff in self.clouds:
            cloud_over(frame, puff, (x + dx * progress) * multiplier, (y + dy * progress) * multiplier)

        start_x, start_y = overhead["hawk_start_layout_px"]
        end_x, end_y = overhead["hawk_end_layout_px"]
        arc = overhead["hawk_arc"]
        x = start_x + (end_x - start_x) * progress + arc["x_px"] * sin(progress * pi)
        y = start_y + (end_y - start_y) * progress + arc["y_px"] * sin(2 * progress * pi)
        start_scale, end_scale = overhead["hawk_scale"]
        factor = (start_scale + (end_scale - start_scale) * progress) * multiplier
        angle = arc["base_angle_deg"] + arc["bank_deg"] * sin(progress * pi)
        ox, oy = overhead["hawk_pivot_native_px"]
        hawk = self.hawk.rotate(angle, Image.Resampling.BICUBIC, center=(ox, oy))
        frame.alpha_composite(project(hawk, x * multiplier - ox * factor,
                                      y * multiplier - oy * factor, hawk.width * factor, hawk.height * factor))
        return frame

    def rock_frame(self, time):
        wipe = DATA["wipe"]
        width = PICTURE_HEIGHT * self.rock.width / self.rock.height
        margin = wipe["right_and_left_margin_px"]
        progress = ease((time - wipe["start"]) / (wipe["end"] - wipe["start"]))
        left = WIDTH + margin - (WIDTH + width + 2 * margin) * progress
        return project(self.rock, left, 0, width, PICTURE_HEIGHT)

    def frame(self, time):
        wipe = DATA["wipe"]
        overhead = time >= wipe["switch_under_cover"]
        picture = self.overhead_frame(time) if overhead else self.terrace_frame(time)
        if wipe["start"] < time < wipe["end"]:
            picture.alpha_composite(self.rock_frame(time))
        frame = Image.new("RGB", (WIDTH, HEIGHT))
        frame.paste(picture, (0, 0))
        frame.paste(self.panels[overhead], (0, PICTURE_HEIGHT))
        return frame


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", default="EMVORI_Stop_04_Render.mp4")
    parser.add_argument("--serif", default="/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf")
    parser.add_argument("--sans", default="/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf")
    args = parser.parse_args()
    scene = Scene(args.serif, args.sans)
    if scene.rock_frame(DATA["wipe"]["switch_under_cover"]).getchannel("A").getextrema() != (255, 255):
        raise RuntimeError("The rock must cover the entire picture at the switch")
    encoder = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pixel_format", "rgb24",
         "-video_size", f"{WIDTH}x{HEIGHT}", "-framerate", str(FPS), "-i", "-",
         "-an", "-c:v", "libx264", "-preset", "fast", "-crf", "17", "-pix_fmt", "yuv420p",
         "-movflags", "+faststart", args.output],
        stdin=subprocess.PIPE,
    )
    try:
        for index in range(round(DURATION * FPS)):
            encoder.stdin.write(scene.frame(index / FPS).tobytes())
    finally:
        encoder.stdin.close()
        status = encoder.wait()
    if status:
        raise RuntimeError(f"FFmpeg exited with status {status}")


if __name__ == "__main__":
    main()
