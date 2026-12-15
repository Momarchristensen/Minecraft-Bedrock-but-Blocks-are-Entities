from tkinter import Tk, filedialog
from PIL import Image

# Hide the main Tk window
root = Tk()
root.withdraw()

# Open file explorer
file_path = filedialog.askopenfilename(
    title="Select an image",
    filetypes=[("Image Files", "*.png *.jpg *.jpeg *.bmp *.tiff *.webp *.tga")]
)

if not file_path:
    print("No file selected.")
    exit()

# Load image (TGA works here) and ensure RGBA
img = Image.open(file_path).convert("RGBA")

alpha_values = set()

for pixel in img.getdata():
    alpha_values.add(pixel[3])

alpha_values = sorted(alpha_values)

print("Unique alpha values:")
for value in alpha_values:
    print(value)

print(f"\nTotal unique alpha values: {len(alpha_values)}")