from pathlib import Path
from PIL import Image

# --- configuration ---------------------------------------------------------
blocks = [
    "minecraft:oak_log",
    "minecraft:stripped_oak_log",
    "minecraft:spruce_log",
    "minecraft:stripped_spruce_log",
    "minecraft:birch_log",
    "minecraft:stripped_birch_log",
    "minecraft:jungle_log",
    "minecraft:stripped_jungle_log",
    "minecraft:acacia_log",
    "minecraft:stripped_acacia_log",
    "minecraft:dark_oak_log",
    "minecraft:stripped_dark_oak_log",
    "minecraft:mangrove_log",
    "minecraft:stripped_mangrove_log",
    "minecraft:cherry_log",
    "minecraft:stripped_cherry_log",
    "minecraft:pale_oak_log",
    "minecraft:stripped_pale_oak_log",
    "minecraft:crimson_stem",
    "minecraft:stripped_crimson_stem",
    "minecraft:warped_stem",
    "minecraft:stripped_warped_stem",
]

textures_dir = Path(r"C:\Users\Momar\Desktop\Minecraft Resources\Minecraft Bedrock\resource_pack\textures\blocks")
huge_fungus_dir = textures_dir / "huge_fungus"

script_dir = Path(__file__).resolve().parent
output_dir = script_dir / "output"
output_dir.mkdir(parents=True, exist_ok=True)

# --- helpers ---------------------------------------------------------------
def generate_name_variants(name: str) -> list[str]:
    variants = {name}
    if name.endswith("_log"):
        variants.add("log_" + name[:-4])
    if "dark_oak" in name:
        replaced = name.replace("dark_oak", "big_oak")
        variants.add(replaced)
        if replaced.endswith("_log"):
            variants.add("log_" + replaced[:-4])
    return list(variants)


def find_first_file(candidates: list[str], search_dirs: list[Path]) -> Path | None:
    for d in search_dirs:
        for cand in candidates:
            p = d / cand
            if p.exists():
                return p
    return None


# --- main ------------------------------------------------------------------
search_dirs = [textures_dir, huge_fungus_dir]

for block in blocks:
    name = block.replace("minecraft:", "")
    variants = generate_name_variants(name)

    # base candidates: normal + side variants
    base_candidates = []
    for v in variants:
        base_candidates.extend([f"{v}.png", f"{v}_side.png"])
    # top candidates
    top_candidates = [f"{v}_top.png" for v in variants]

    base_path = find_first_file(base_candidates, search_dirs)
    top_path = find_first_file(top_candidates, search_dirs)

    if base_path is None or top_path is None:
        continue  # skip if either missing

    base_img = Image.open(base_path).convert("RGBA")
    top_img = Image.open(top_path).convert("RGBA")

    # Ensure same width
    width = max(base_img.width, top_img.width)
    base_img = base_img.resize((width, base_img.height), Image.NEAREST)
    top_img = top_img.resize((width, top_img.height), Image.NEAREST)

    # Stack vertically: top on top of base
    total_height = top_img.height + base_img.height
    result = Image.new("RGBA", (width, total_height))
    result.paste(top_img, (0, 0))
    result.paste(base_img, (0, top_img.height))

    result.save(output_dir / f"{name}.png")

print("Done.")