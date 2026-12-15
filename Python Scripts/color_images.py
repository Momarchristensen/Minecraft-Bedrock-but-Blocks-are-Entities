# pip install pillow

from tkinter import Tk, filedialog
from PIL import Image
import os

hex_color = "#91BD59"

TINT_COLOR =  tuple(int(hex_color[i:i+2], 16) for i in (1, 3, 5))

def apply_tint(image_path):
    img = Image.open(image_path).convert("RGBA")
    pixels = img.load()

    width, height = img.size

    for y in range(height):
        for x in range(width):
            r, g, b, a = pixels[x, y]

            # Assume image is grayscale (r == g == b)
            gray = r  # any channel works

            # Minecraft-style multiply tint
            new_r = (gray * TINT_COLOR[0]) // 255
            new_g = (gray * TINT_COLOR[1]) // 255
            new_b = (gray * TINT_COLOR[2]) // 255

            pixels[x, y] = (new_r, new_g, new_b, a)

    # Save next to original
    base, ext = os.path.splitext(image_path)
    output_path = f"{base}_tinted{ext}"
    img.save(output_path)


def main():
    root = Tk()
    root.withdraw()

    file_paths = filedialog.askopenfilenames(
        title="Select image files",
        filetypes=[("Image files", "*.png *.jpg *.jpeg *.bmp *.gif")]
    )

    for path in file_paths:
        apply_tint(path)

    print(f"Tint applied to {len(file_paths)} images.")


if __name__ == "__main__":
    main()