from PIL import Image
import os
import math
from functools import reduce
from pathlib import Path

# Directory where this script lives
script_dir = Path(__file__).resolve().parent

# Create output folder inside script directory
output_dir = script_dir / "output"
output_dir.mkdir(parents=True, exist_ok=True)


INPUT_PATHS = [
   r"C:\Users\momar\AppData\Roaming\Minecraft Bedrock\Users\6197740461419015346\games\com.mojang\minecraftWorlds\Block Entities\Python Scripts\output\respawn_anchor_top.png",
r"C:\Users\momar\AppData\Roaming\Minecraft Bedrock\Users\6197740461419015346\games\com.mojang\minecraftWorlds\Block Entities\Python Scripts\output\respawn_anchor_side1.png",
r"C:\Users\momar\AppData\Roaming\Minecraft Bedrock\Users\6197740461419015346\games\com.mojang\minecraftWorlds\Block Entities\Python Scripts\output\respawn_anchor_bottom.png"
]

# Use the filename of the first input image
output_path = output_dir / "respawn_anchor_on_1.png"


def lcm(a, b):
    return abs(a * b) // math.gcd(a, b)


def lcm_list(numbers):
    return reduce(lcm, numbers)


def split_frames(img):
    w, h = img.size
    if h % w != 0:
        raise ValueError(f"Image height {h} is not divisible by width {w}")
    frame_count = h // w
    frames = []
    for i in range(frame_count):
        box = (0, i * w, w, (i + 1) * w)
        frames.append(img.crop(box))
    return frames, frame_count


def main():
    images = []
    frame_lists = []
    frame_counts = []

    # Load images and split into frames
    for path in INPUT_PATHS:
        if not os.path.isfile(path):
            print(f"File not found: {path}")
            return
        img = Image.open(path).convert("RGBA")
        frames, count = split_frames(img)
        images.append(img)
        frame_lists.append(frames)
        frame_counts.append(count)

    # Calculate total frame count using LCM
    total_frames = lcm_list(frame_counts)

    print("Frame counts:", frame_counts)
    print("LCM (total output frames):", total_frames)

    # All frames assumed square
    frame_size = images[0].width
    num_images = len(images)

    # Output height:
    # total_frames × number_of_images × frame_size
    out_height = total_frames * num_images * frame_size
    out_img = Image.new("RGBA", (frame_size, out_height), (0, 0, 0, 0))

    # Build synced animation
    for frame_index in range(total_frames):
        for img_index, frames in enumerate(frame_lists):
            original_count = frame_counts[img_index]

            # Loop correctly
            source_frame = frames[frame_index % original_count]

            y = (frame_index * num_images + img_index) * frame_size
            out_img.paste(source_frame, (0, y), source_frame)

    out_img.save(output_path)
    print(f"Saved synced animation to: {output_path}")
    print(f"Output dimensions: {out_img.size}")


if __name__ == "__main__":
    main()
