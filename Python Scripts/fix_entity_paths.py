from pathlib import Path
import shutil

# If not already defined
script_dir = Path(__file__).resolve().parent

bp_root = script_dir.parent / "behavior_packs" / "BlockEntities" / "entities" / "Block Entities"
rp_root = script_dir.parent / "resource_packs" / "BlockEntities" / "entity" / "Block Entities"

for bp_file in bp_root.rglob("*"):
    if bp_file.is_file():
        # Relative path from Block Entities
        relative_path = bp_file.relative_to(bp_root)

        # Remove ".bp" from filename
        new_name = bp_file.name.replace(".bp", "")
        rp_relative = relative_path.with_name(new_name)

        expected_rp_path = rp_root / rp_relative

        if not expected_rp_path.exists():
            # Search entire rp_root for file with same name
            found_path = None
            for candidate in rp_root.rglob(new_name):
                if candidate.is_file():
                    found_path = candidate
                    break

            if found_path:
                # Create parent folders if needed
                expected_rp_path.parent.mkdir(parents=True, exist_ok=True)

                # Move file to correct location
                shutil.move(str(found_path), str(expected_rp_path))
                print(f"Moved: {found_path} -> {expected_rp_path}")
            else:
                print(f"Missing: {rp_relative}")