import json
import shutil
from tkinter import Tk, filedialog
from pathlib import Path


def compute_uvs(origin, size):
    ox, oy, oz = origin
    sx, sy, sz = size
    # Side faces
    side_v = int(16 - (oy + sy))

    north_uv = [int(ox + 8), side_v]
    south_uv = [int(8 - sx - ox), side_v]
    east_uv = [int(8 - sz - oz), side_v]
    west_uv = [int(oz + 8), side_v]

    north_size = [int(sx), int(sy)]
    south_size = [int(sx), int(sy)]
    east_size = [int(sz), int(sy)]
    west_size = [int(sz), int(sy)]

    # Top / bottom: flipped (negative uv_size) so texture appears correctly
    up_uv = [int(ox + sx + 8), int(oz + sz + 8)]
    up_size = [-int(sx), -int(sz)]

    down_uv = [int(8- ox),int(8- oz)]
    down_size = [-int(sx), -int(sz)]

    return {
        "north": {"uv": north_uv, "uv_size": north_size},
        "south": {"uv": south_uv, "uv_size": south_size},
        "east": {"uv": east_uv, "uv_size": east_size},
        "west": {"uv": west_uv, "uv_size": west_size},
        "up": {"uv": up_uv, "uv_size": up_size},
        "down": {"uv": down_uv, "uv_size": down_size},
    }


def process_file(path: Path, inplace_backup=True):
    with path.open("r", encoding="utf-8") as fh:
        data = json.load(fh)

    # backup
    if inplace_backup:
        bak = path.with_suffix(path.suffix + ".bak")
        shutil.copy2(path, bak)

    geoms = data.get("minecraft:geometry")
    if not geoms:
        print("No 'minecraft:geometry' key found in file.")
        return

    modified = False
    for gi, geom in enumerate(geoms):
        bones = geom.get("bones") or []
        for bi, bone in enumerate(bones):
            cubes = bone.get("cubes") or []
            for ci, cube in enumerate(cubes):
                origin = cube.get("origin")
                size = cube.get("size")
                if not origin or not size:
                    continue
                # ensure ints
                origin = [int(round(v)) for v in origin]
                size = [int(round(v)) for v in size]
                uvmapping = compute_uvs(origin, size)

                # write mapping to cube's 'uv' key
                cube_uv = cube.get("uv") or {}
                # overwrite faces with computed values
                for face, val in uvmapping.items():
                    cube_uv[face] = val
                cube["uv"] = cube_uv
                modified = True

    if modified:
        with path.open("w", encoding="utf-8") as fh:
            json.dump(data, fh, indent=4)
        print(f"Updated UVs and saved to: {path}")
        if inplace_backup:
            print(f"Backup of original saved as: {bak}")
    else:
        print("No cubes found to modify. No changes made.")


def choose_and_process():
    Tk().withdraw()
    file = filedialog.askopenfilename(
        title="Select .geo.json file",
        filetypes=[("Geo JSON", "*.geo.json"), ("JSON", "*.json"), ("All files", "*")],
    )
    if not file:
        print("No file selected.")
        return
    process_file(Path(file), False)


if __name__ == "__main__":
    choose_and_process()
