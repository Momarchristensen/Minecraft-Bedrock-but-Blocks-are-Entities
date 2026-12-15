# pip install playwright pathlib json
from pathlib import Path
import json
from playwright.sync_api import sync_playwright
import re

false = False
true = True


blocks = ["minecraft:crafting_table","minecraft:cartography_table","minecraft:fletching_table","minecraft:smithing_table"]






blocks = [
    (
        (block[0].replace("minecraft:", ""), block[1])
        if isinstance(block, tuple)
        else block.replace("minecraft:", "")
    )
    for block in blocks
]

script_dir = Path(__file__).parent
output_dir = script_dir / "output"
output_dir.mkdir(exist_ok=True)


def get_hardness(page, block_name):
    # Find the row inside the infobox table that contains "Hardness"
    row = page.query_selector(
        'table.infobox-rows tr:has(th:has-text("Hardness"))'
    )

    if not row:
        raise Exception(f"Hardness row not found for {block_name}")

    cell = row.query_selector("td")
    if not cell:
        raise Exception(f"Hardness value cell not found for {block_name}")

    hardness_text = cell.inner_text().strip()

    # Extract first number (supports decimals and negatives)
    match = re.search(r"-?\d+(?:\.\d+)?", hardness_text)
    if not match:
        raise Exception(f"Could not parse hardness for {block_name}: {hardness_text}")

    return float(match.group(0))

def get_flammable(page, block_name):

    row = page.query_selector('//tr[th[contains(., "Flammable")]]/td')

    if not row:
        raise Exception(f"Flammable info not found for {block_name}")

    flammable_text = row.inner_text().strip().lower()

    if "yes" in flammable_text:
        return True
    if "no" in flammable_text:
        return False

    raise Exception(
        f"Could not parse flammable value for {block_name}: {flammable_text}"
    )


with sync_playwright() as p:
    browser = p.chromium.launch(headless=False)
    page = browser.new_page()

    for block in blocks:
        # if isinstance(block, tuple):
        #     wiki_name = block[1]
        # else:
        #     wiki_name = block
        # url = f"https://minecraft.wiki/w/{wiki_name}"
        # page.goto(url, timeout=0)
        # hardness = get_hardness(page, wiki_name)
        # flammable = get_flammable(page, wiki_name)
        # health = max(hardness * 5, 1)

        if isinstance(block, tuple):
            block = block[0]

        entity = {
    "format_version": "1.10.0",
    "minecraft:client_entity": {
        "description": {
            "identifier": f"be:{block}",
            "geometry": {
                "default": "geometry.block_sides_abab"
            },
            "textures": {
                "default": f"textures/entity/block_entities/full_blocks/{block}"
            },
            "materials": {
                "default": "entity"
            },
            "render_controllers": [
                "controller.render.block_entity"
            ],
            "animations": {
                "default": "animation.block_entity.default"
            },
            "scripts": {
                "animate": [
                    "default"
                ]
            }
        }
    }
}

        # if not flammable:
        #     entity["minecraft:entity"]["components"]["minecraft:fire_immune"] = {}
        # else:
        #     del entity["minecraft:entity"]["components"]["minecraft:fire_immune"]

        # if hardness < 0:
        #     entity["minecraft:entity"]["components"]["minecraft:type_family"][
        #         "family"
        #     ].append("invulnerable")
        
        # entity["minecraft:entity"]["components"]["minecraft:health"] = {"value": health, "max": health}

        output_file = output_dir / f"{block}.entity.json"
        with output_file.open("w", encoding="utf-8") as f:
            json.dump(entity, f, indent=4)

    browser.close()
