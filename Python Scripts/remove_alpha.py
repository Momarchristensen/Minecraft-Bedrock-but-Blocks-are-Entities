from pathlib import Path
from PIL import Image

# Hardcoded input directory
input_dir = Path(
    r"C:\Users\momar\AppData\Roaming\Minecraft Bedrock\Users\6197740461419015346\games\com.mojang\minecraftWorlds\Block Entities\resource_packs\BlockEntities\textures\entity\block_entities\full_blocks\respawn_anchor"
)

# script_dir = location of this script
script_dir = Path(__file__).parent
output_dir = script_dir / "output"
output_dir.mkdir(exist_ok=True)

# Supported image extensions
extensions = {".png", ".jpg", ".jpeg", ".webp", ".bmp", ".tga"}

for image_path in input_dir.iterdir():
    if image_path.suffix.lower() in extensions:
        img = Image.open(image_path).convert("RGBA")
        pixels = img.load()

        width, height = img.size

        for y in range(height):
            for x in range(width):
                r, g, b, a = pixels[x, y]
                if a != 0:
                    pixels[x, y] = (r, g, b, 255)

        output_path = output_dir / image_path.name
        img.save(output_path)

print("Done. Modified images saved to:", output_dir)