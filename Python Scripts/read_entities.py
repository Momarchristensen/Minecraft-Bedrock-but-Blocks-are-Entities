import json
from pathlib import Path

# === TARGET DIRECTORY ===
stairs_dir = Path(
    r"C:\Users\Momar\AppData\Roaming\Minecraft Bedrock\Users\6197740461419015346\games\com.mojang\minecraftWorlds\Block Entities\resource_packs\BlockEntities\entity\Block Entities\Full Blocks\Planks"
)

results = []

# === LOOP FILES ===
for file in stairs_dir.glob("*.json"):
    try:
        with open(file, "r", encoding="utf-8") as f:
            data = json.load(f)

        description = data["minecraft:client_entity"]["description"]

        identifier = description["identifier"]
        print(identifier)

    except Exception as e:
        print(f"Skipping {file.name} (Error: {e})")


