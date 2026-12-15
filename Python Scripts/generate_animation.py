import json
import re
import os
from pathlib import Path
from math import sqrt, ceil
from PIL import Image
import numpy as np

# -------- CONFIG --------
FPS = 30
GIF_FRAME_MS = round(1000 / FPS)
DEFAULT_TICKS_PER_FRAME = 1
# ------------------------


def safe_filename(name: str) -> str:
    name = name.strip()
    name = re.sub(r'[<>:"/\\|?*]', "_", name)
    name = re.sub(r"\s+", "_", name)
    return name


def clean_json_text(text: str) -> str:
    text = re.sub(r"//.*", "", text)
    text = re.sub(r"/\*.*?\*/", "", text, flags=re.DOTALL)
    text = re.sub(r",\s*(\]|})", r"\1", text)
    return text


def common_divisors(a: int, b: int):
    divs = []
    limit = int(sqrt(min(a, b))) + 1
    for i in range(1, limit):
        if a % i == 0 and b % i == 0:
            divs.append(i)
            j = min(a, b) // i
            if j != i and a % j == 0 and b % j == 0:
                divs.append(j)
    return sorted(set(divs), reverse=True)


def detect_tile_size(img: Image.Image, max_index=None):
    w, h = img.size
    candidates = common_divisors(w, h)

    if not candidates:
        s = min(w, h)
        return s, w // s, h // s

    for s in candidates:
        cols = w // s
        rows = h // s
        total = cols * rows

        if max_index is not None:
            if total >= max_index + 1:
                return s, cols, rows
        else:
            if total > 1:
                return s, cols, rows

    s = candidates[-1]
    return s, w // s, h // s


def extract_frame(img: Image.Image, index: int, tile_size: int, cols: int):
    col = index % cols
    row = index // cols
    left = col * tile_size
    upper = row * tile_size
    return img.crop((left, upper, left + tile_size, upper + tile_size))


def build_sprite_sheet(frames, tile_size, layout="vertical"):
    n = len(frames)
    if n == 0:
        raise ValueError("No frames to build sprite sheet.")

    if layout == "vertical":
        cols = 1
        rows = n
    else:
        cols = int(ceil(sqrt(n)))
        rows = int(ceil(n / cols))

    sheet = Image.new("RGBA", (cols * tile_size, rows * tile_size), (0, 0, 0, 0))

    for i, frame in enumerate(frames):
        r = i // cols
        c = i % cols
        x = c * tile_size
        y = r * tile_size
        if frame.size != (tile_size, tile_size):
            frame = frame.resize((tile_size, tile_size), resample=Image.NEAREST)
        sheet.paste(frame, (x, y), frame)

    return sheet


def ticks_to_ms(ticks_value, unit="minecraft"):
    if unit == "ms":
        return float(ticks_value)
    return float(ticks_value) * 50.0


def smooth_blend_sequence(main_frames, ticks_ms):
    if len(main_frames) == 0:
        return []

    frames_per_interval = max(1, int(round(ticks_ms / GIF_FRAME_MS)))
    out = []

    if len(main_frames) == 1:
        for _ in range(frames_per_interval):
            out.append(main_frames[0].copy())
        return out

    for i in range(len(main_frames) - 1):
        a_img = main_frames[i].convert("RGBA")
        b_img = main_frames[i + 1].convert("RGBA")

        if a_img.size != b_img.size:
            w = min(a_img.width, b_img.width)
            h = min(a_img.height, b_img.height)
            a_img = a_img.resize((w, h), resample=Image.NEAREST)
            b_img = b_img.resize((w, h), resample=Image.NEAREST)

        a_arr = np.asarray(a_img).astype(np.float32)
        b_arr = np.asarray(b_img).astype(np.float32)

        a_blank = (a_arr[..., 3] == 0)
        b_blank = (b_arr[..., 3] == 0)

        N = frames_per_interval
        for k in range(N):
            t = k / float(N)

            res = np.empty_like(a_arr)

            mask = a_blank & (~b_blank)
            if mask.any():
                res[mask] = b_arr[mask]

            mask = b_blank & (~a_blank)
            if mask.any():
                res[mask] = a_arr[mask]

            mask = a_blank & b_blank
            if mask.any():
                res[mask] = np.array([0, 0, 0, 0], dtype=np.float32)

            mask = (~a_blank) & (~b_blank)
            if mask.any():
                blended_rgb = (1.0 - t) * a_arr[..., :3][mask] + t * b_arr[..., :3][mask]
                res[mask, :3] = blended_rgb
                res[mask, 3] = b_arr[mask, 3]

            res_uint8 = np.clip(res, 0, 255).astype(np.uint8)
            out.append(Image.fromarray(res_uint8, mode="RGBA"))

    out.append(main_frames[-1].convert("RGBA"))
    return out


def main():
    script_dir = Path(__file__).parent

    json_path = (
        Path(os.environ["USERPROFILE"])
        / "Desktop"
        / "Minecraft Resources"
        / "Minecraft Bedrock"
        / "resource_pack"
        / "textures"
        / "flipbook_textures.json"
    )

    if not json_path.exists():
        print("JSON file not found:", json_path)
        return

    raw = json_path.read_text(encoding="utf-8")
    data = json.loads(clean_json_text(raw))
    data.sort(key=lambda anim: anim.get("atlas_tile", "").lower())

    print("Available animations:")
    for i, anim in enumerate(data):
        print(f"{i}: {anim.get('atlas_tile')} -> {anim.get('flipbook_texture')}")

    choice = input("Enter the number (or atlas_tile name) of the animation: ").strip()

    if choice.isdigit():
        selected = data[int(choice)]
    else:
        matches = [a for a in data if choice.lower() in a.get("atlas_tile", "").lower()]
        if not matches:
            print("No match found.")
            return
        selected = matches[0]

    atlas_tile = selected.get("atlas_tile")
    flipbook_texture = selected.get("flipbook_texture")
    frames_indices = selected.get("frames")
    ticks_value = selected.get("ticks_per_frame", DEFAULT_TICKS_PER_FRAME)
    ticks_unit = selected.get("ticks_unit", "minecraft")
    blend_frames = selected.get("blend_frames", True)

    textures_dir = json_path.parent.parent
    texture_base = textures_dir / Path(flipbook_texture.replace("/", os.sep))

    texture_path = None
    for ext in [".png", ".tga"]:
        p = texture_base.with_suffix(ext)
        if p.exists():
            texture_path = p
            break

    if texture_path is None:
        print("Texture file not found.")
        return

    atlas_img = Image.open(texture_path).convert("RGBA")

    max_index = max(frames_indices) if frames_indices else None
    tile_size, cols, rows = detect_tile_size(atlas_img, max_index)

    if not frames_indices:
        frames_indices = list(range(cols * rows))
        if len(frames_indices) > 1:
            frames_indices.append(frames_indices[0])
    else:
        frames_indices = [int(x) for x in frames_indices]
        frames_indices.append(frames_indices[0])

    extracted = [
        extract_frame(atlas_img, idx, tile_size, cols).convert("RGBA")
        for idx in frames_indices
    ]

    ticks_ms = ticks_to_ms(ticks_value, ticks_unit)

    if blend_frames and len(extracted) > 1:
        seq = smooth_blend_sequence(extracted, ticks_ms)
    else:
        frames_per_interval = max(1, int(round(ticks_ms / GIF_FRAME_MS)))
        seq = [f.copy() for f in extracted for _ in range(frames_per_interval)]

    # -------- OUTPUT SECTION --------
    output_dir = script_dir / "output"
    output_dir.mkdir(parents=True, exist_ok=True)

    safe_name = safe_filename(atlas_tile or "animation")

    sprite_sheet = build_sprite_sheet(seq, tile_size, layout="vertical")
    out_png = output_dir / f"{safe_name}.png"
    sprite_sheet.save(out_png)
    print("Saved sprite sheet:", out_png)

    out_gif = output_dir / f"{safe_name}.gif"

    seq[0].save(
        out_gif,
        save_all=True,
        append_images=seq[1:],
        duration=GIF_FRAME_MS,
        loop=0,
        disposal=2,
        optimize=False,
    )

    print("Saved GIF:", out_gif)
    print("Done.")


if __name__ == "__main__":
    main()