# /// script
# requires-python = ">=3.11"
# dependencies = ["pillow>=10"]
# ///
"""Regenerate original studio films from the animation records on macOS."""

from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import json
import math
import subprocess

from PIL import Image, ImageDraw, ImageFont


def font(s):
    return ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", s)


fonts = {s: font(s) for s in (13, 16, 19, 24)}


def render(v):
    animation = v["animation"]
    title = animation["title"]
    c1, c2 = animation["cues"]
    actions = animation["actions"]
    proc = subprocess.Popen(
        [
            "ffmpeg",
            "-loglevel",
            "error",
            "-y",
            "-f",
            "rawvideo",
            "-pix_fmt",
            "rgb24",
            "-s",
            "640x360",
            "-r",
            "8",
            "-i",
            "-",
            "-c:v",
            "libx264",
            "-threads",
            "1",
            "-preset",
            "fast",
            "-crf",
            "24",
            "-pix_fmt",
            "yuv420p",
            "-movflags",
            "+faststart",
            "public" + v["src"],
        ],
        stdin=subprocess.PIPE,
    )
    for frame in range(192):
        im = Image.new("RGB", (640, 360), "#142328")
        d = ImageDraw.Draw(im)
        t = frame / 8
        at = int(t // 2)
        a = actions[at % len(actions)]
        phase = t % 2 / 2
        p = (1 - math.cos(phase * math.pi * 2)) / 2
        d.rounded_rectangle((14, 14, 626, 346), 14, outline="#41615b", width=2)
        d.text((30, 28), title, font=fonts[24], fill="#ffffff")
        d.text(
            (30, 64), "WATCH" if t < 12 else "YOUR TURN", font=fonts[13], fill="#ccff91"
        )
        d.text((30, 97), c1 if at % 2 == 0 else c2, font=fonts[16], fill="#daf2e8")
        cue = {
            "1": "1  Jab",
            "2": "2  Cross",
            "3": "3  Lead hook",
            "4": "4  Rear hook",
            "5": "5  Lead uppercut",
            "6": "6  Rear uppercut",
            "reset": "Find home",
            "F": "Step forward",
            "B": "Step back",
            "L": "Step left",
            "R": "Step right",
            "hold": "Stay still",
            "guard": "Hands home",
            "set": "Place feet",
            "sl": "Shift left",
            "sr": "Shift right",
        }[a]
        d.text((30, 177), cue, font=fonts[24], fill="#ffb477")
        d.text((30, 271), "LEAD", font=fonts[13], fill="#c7f58d")
        d.text((90, 271), "REAR", font=fonts[13], fill="#ffb477")
        d.text(
            (30, 309),
            "AIR PRACTICE   /   MIRROR FOR THE OTHER STANCE",
            font=fonts[13],
            fill="#b7cccd",
        )
        # Feet travel in two distinct beats. Axis marks run parallel in stance.
        for x in [411, 501]:
            d.line((x, 88, x, 291), fill="#344c4e", width=2)
        foot = []
        gloves = []
        motion = {"F": (0, -26), "B": (0, 26), "L": (-22, 0), "R": (22, 0)}.get(
            a, (0, 0)
        )
        for side, (x, y) in enumerate([(411, 218), (501, 249)]):
            first = (side == 0) == (a in ("F", "L"))
            q = min(1, max(0, (phase - (0 if first else 0.43)) * 2.5))
            x += motion[0] * q
            y += motion[1] * q
            if a == "set" and side == 0:
                y += 24 * (1 - min(1, phase * 2))
            color = ["#c7f58d", "#ffb477"][side]
            d.rounded_rectangle(
                (x - 12, y - 6, x + 12, y + 25),
                10,
                fill="#76918c",
                outline=color,
                width=2,
            )
            foot.append((x, y))
        midX = (foot[0][0] + foot[1][0]) / 2
        midY = (foot[0][1] + foot[1][1]) / 2 - 36
        if a in ("sl", "sr"):
            midX += (-16 if a == "sl" else 16) * p
        for side in range(2):
            direction = 1 if side == 0 else -1
            color = ["#c7f58d", "#ffb477"][side]
            sx = midX - direction * 34
            sy = midY + side * 8
            gx = sx - direction * 4
            gy = sy - 38
            if a.isdigit() and (int(a) % 2 == 1) == (side == 0):
                if a in ("1", "2"):
                    gx += direction * 10 * p
                    gy -= 60 * p
                elif a in ("3", "4"):
                    gx += direction * 56 * p - direction * 20 * math.sin(math.pi * p)
                    gy -= 20 * math.sin(math.pi * p)
                else:
                    gy -= 29 * p
                    gx += direction * 12 * p
            # Bend the elbow at rest; straighten it as the hand travels.
            elbow = (
                sx - direction * (24 if abs(gy - sy) < 65 else 7),
                (gy + sy) / 2 + 12,
            )
            d.line([(sx, sy), elbow, (gx, gy)], fill="#8daba6", width=9)
            d.ellipse((gx - 13, gy - 13, gx + 13, gy + 13), fill=color)
        d.ellipse((midX - 19, midY - 20, midX + 19, midY + 18), fill="#e7dac4")
        d.line((midX, midY - 15, midX, midY - 23), fill="#e7dac4", width=7)
        if a in ("5", "6"):
            d.text((333, 43), "SHORT RISING PATH ↑", font=fonts[13], fill="#ffb477")
        d.line((30, 335, 30 + 578 * t / 24, 335), fill="#c7f58d", width=3)
        proc.stdin.write(im.tobytes())
    proc.stdin.close()
    assert proc.wait() == 0


if __name__ == "__main__":
    videos = json.loads(Path("curriculum/videos.json").read_text())
    with ThreadPoolExecutor(4) as pool:
        list(pool.map(render, [v for v in videos if "animation" in v]))
