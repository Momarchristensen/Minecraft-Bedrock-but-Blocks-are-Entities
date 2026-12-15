from PIL import Image
from pathlib import Path
from tkinter import Tk, filedialog

# Resolve script directory
script_dir = Path(__file__).parent
output_dir = script_dir / "output"
output_dir.mkdir(exist_ok=True)

# Hide root Tk window
root = Tk()
root.withdraw()

# Open file explorer (multi-select)
files = filedialog.askopenfilenames(
    title="Select TGA files",
    filetypes=[("TGA Images", "*.tga")]
)

# Convert each file
for file in files:
    tga_path = Path(file)
    img = Image.open(tga_path)
    img.save(output_dir / (tga_path.stem + ".png"))

print(f"Converted {len(files)} file(s) to {output_dir}")
