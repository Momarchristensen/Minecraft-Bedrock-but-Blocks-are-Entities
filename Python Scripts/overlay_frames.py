from pathlib import Path
from math import ceil
from PIL import Image

# pip install pillow

def split_overlay_stitch(
    input_path,
    overlay_path,
    output_path,
    frame_height=16,
    pad_with_transparent=True,
    overlay_resize_method=Image.LANCZOS,
):
    input_path = Path(input_path)
    overlay_path = Path(overlay_path)
    output_path = Path(output_path)

    src = Image.open(input_path).convert("RGBA")
    overlay = Image.open(overlay_path).convert("RGBA")

    w, h = src.width, src.height
    frames_count = ceil(h / frame_height)

    # Pad if needed
    if pad_with_transparent and (h % frame_height) != 0:
        new_h = frames_count * frame_height
        padded = Image.new("RGBA", (w, new_h), (0, 0, 0, 0))
        padded.paste(src, (0, 0))
        src = padded
        h = new_h

    composites = []

    for i in range(frames_count):
        top = i * frame_height
        bottom = top + frame_height
        frame = src.crop((0, top, w, bottom))

        overlay_resized = overlay.resize((w, frame_height), overlay_resize_method)

        frame_pixels = frame.load()
        overlay_pixels = overlay_resized.load()

        # Replace pixels directly (ignore alpha blending)
        for y in range(frame_height):
            for x in range(w):
                r, g, b, a = frame_pixels[x, y]
                if a > 0:  # only replace if frame pixel isn't transparent
                    overlay_pixels[x, y] = (r, g, b, a)

        composites.append(overlay_resized)

    # Stitch vertically
    final_h = frame_height * frames_count
    final = Image.new("RGBA", (w, final_h), (0, 0, 0, 0))

    for idx, comp in enumerate(composites):
        final.paste(comp, (0, idx * frame_height))

    output_path.parent.mkdir(parents=True, exist_ok=True)
    final.save(output_path)

    print(f"Saved stitched image to: {output_path} ({w}x{final_h})")


if __name__ == "__main__":
    INPUT = r"C:\Users\momar\AppData\Roaming\Minecraft Bedrock\Users\6197740461419015346\games\com.mojang\minecraftWorlds\Block Entities\Python Scripts\output.png"
    OVERLAY = r"C:\Users\momar\AppData\Roaming\Minecraft Bedrock\Users\6197740461419015346\games\com.mojang\minecraftWorlds\Block Entities\Python Scripts\output\firefly_bush.png"
    OUTPUT = r"C:\Users\momar\AppData\Roaming\Minecraft Bedrock\Users\6197740461419015346\games\com.mojang\minecraftWorlds\Block Entities\Python Scripts\output\output.png"

    split_overlay_stitch(INPUT, OVERLAY, OUTPUT, frame_height=16)