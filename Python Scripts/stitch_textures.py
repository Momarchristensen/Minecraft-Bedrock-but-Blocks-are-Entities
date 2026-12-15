# Stacks honey_top, honey_side, honey_bottom vertically
# and saves as script_dir/"output.png"

from pathlib import Path
from PIL import Image

# Generate script_dir (directory where this script is located)
script_dir = Path(__file__).parent

# Image paths
top_path = Path(r"C:\Users\Momar\Desktop\Minecraft Resources\Minecraft Bedrock\resource_pack\textures\blocks\honey_top.png")
side_path = Path(r"C:\Users\Momar\Desktop\Minecraft Resources\Minecraft Bedrock\resource_pack\textures\blocks\honey_side.png")
bottom_path = Path(r"C:\Users\Momar\Desktop\Minecraft Resources\Minecraft Bedrock\resource_pack\textures\blocks\honey_bottom.png")

# Open images
top_img = Image.open(top_path).convert("RGBA")
side_img = Image.open(side_path).convert("RGBA")
bottom_img = Image.open(bottom_path).convert("RGBA")

# Determine max width and total height
max_width = max(top_img.width, side_img.width, bottom_img.width)
total_height = top_img.height + side_img.height + bottom_img.height

# Create new blank image
combined = Image.new("RGBA", (max_width, total_height))

# Paste images stacked vertically
current_y = 0
for img in (top_img, side_img, bottom_img):
    combined.paste(img, (0, current_y))
    current_y += img.height

# Save to script_dir/"output.png"
output_path = script_dir / "output.png"
combined.save(output_path)

print(f"Saved to: {output_path}")