import json
import re
from pathlib import Path

ROOT = Path(r"C:\Users\momar\AppData\Roaming\Minecraft Bedrock\Users\6197740461419015346\games\com.mojang\minecraftWorlds\Block Entities\behavior_packs\BlockEntities\entities\Block Entities")

# Set to e.g. "1.21.0" to also bump entity format_version, or None to leave it alone
TARGET_FORMAT_VERSION = None
BACKUP = True  # writes file.json.bak before changing anything

KEY = "minecraft:pushable"


def strip_comments(text):
    # remove // and /* */ comments that aren't inside strings
    pattern = re.compile(r'"(?:\\.|[^"\\])*"|//[^\n]*|/\*.*?\*/', re.S)
    return pattern.sub(lambda m: m.group(0) if m.group(0).startswith('"') else "", text)


def update_pushable(node):
    """Recursively fix every minecraft:pushable. Returns True if anything changed."""
    changed = False
    if isinstance(node, dict):
        for k, v in list(node.items()):
            if k == KEY:
                if isinstance(v, bool):
                    new = {"is_pushable": v, "is_pushable_by_piston": v}
                elif isinstance(v, dict):
                    new = {
                        "is_pushable": v.get("is_pushable", True),
                        "is_pushable_by_piston": v.get("is_pushable_by_piston", True),
                    }
                else:
                    new = {"is_pushable": True, "is_pushable_by_piston": True}
                if new != v:
                    node[k] = new
                    changed = True
            else:
                changed |= update_pushable(v)
    elif isinstance(node, list):
        for item in node:
            changed |= update_pushable(item)
    return changed


def main():
    scanned = modified = 0
    for path in ROOT.rglob("*.json"):
        scanned += 1
        raw = path.read_text(encoding="utf-8-sig")
        if KEY not in raw:
            continue
        try:
            data = json.loads(strip_comments(raw))
        except json.JSONDecodeError as e:
            print(f"SKIPPED (parse error): {path} -> {e}")
            continue

        changed = update_pushable(data)

        if TARGET_FORMAT_VERSION and data.get("format_version") != TARGET_FORMAT_VERSION:
            data["format_version"] = TARGET_FORMAT_VERSION
            changed = True

        if changed:
            if BACKUP:
                path.with_suffix(path.suffix + ".bak").write_text(raw, encoding="utf-8")
            path.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
            modified += 1
            print(f"Updated: {path}")

    print(f"\nScanned {scanned} JSON files, modified {modified}.")


if __name__ == "__main__":
    main()