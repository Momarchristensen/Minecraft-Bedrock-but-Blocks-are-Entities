# make_mers.py
from PIL import Image, ImageOps
import argparse
import os
import sys

def clamp_int(v, lo=0, hi=255):
    try:
        vi = int(v)
    except Exception:
        raise argparse.ArgumentTypeError("must be an integer 0..255")
    if vi < lo or vi > hi:
        raise argparse.ArgumentTypeError("must be 0..255")
    return vi

def build_mers(input_path, output_path=None, metalness=0, roughness=255, subsurface=0, force_emissive_from_luma=False):
    img = Image.open(input_path).convert("RGBA")
    w, h = img.size

    # If input has an alpha channel, use it as emissive (glow).
    # If not and force_emissive_from_luma is True, derive emissive from luminance.
    r, g, b, a = img.split()

    if a is None or (a.getbbox() is None and force_emissive_from_luma):
        # Derive emissive from luminance of RGB if alpha missing/empty and user asked for it.
        luma = ImageOps.grayscale(img.convert("RGB"))
        emissive = luma
    else:
        emissive = a

    # Ensure emissive is L mode
    emissive = emissive.convert("L")

    # Create constant channels for metalness, roughness, subsurface
    metal_chan = Image.new("L", (w, h), color=int(metalness))
    rough_chan = Image.new("L", (w, h), color=int(roughness))
    subsurf_chan = Image.new("L", (w, h), color=int(subsurface))

    # Merge into M E R S => R=metalness, G=emissive, B=roughness, A=subsurface
    mers = Image.merge("RGBA", (metal_chan, subsurf_chan, rough_chan, emissive))

    if not output_path:
        base, _ = os.path.splitext(input_path)
        output_path = base + "_mers.tga"

    # Save as 32-bit TGA
    mers.save(output_path, format="TGA")
    return output_path

def main():
    p = argparse.ArgumentParser(description="Create a _mers.tga from an image whose alpha encodes glow.")
    p.add_argument("input", help="Input image (any Pillow-supported format). Alpha channel = glow.")
    p.add_argument("output", nargs="?", help="Output filename (optional). Defaults to input_stem_mers.tga")
    p.add_argument("--metalness", type=clamp_int, default=0, help="Metalness channel (0-255). Default 0.")
    p.add_argument("--roughness", type=clamp_int, default=255, help="Roughness channel (0-255). Default 255.")
    p.add_argument("--subsurface", type=clamp_int, default=0, help="Subsurface channel (alpha of output) 0-255. Default 0.")
    p.add_argument("--force-emissive-from-luma", action="store_true",
                   help="If input has no meaningful alpha, generate emissive from image luminance.")
    args = p.parse_args()

    if not os.path.isfile(args.input):
        print("Input file does not exist:", args.input, file=sys.stderr)
        sys.exit(2)

    out = build_mers(args.input, args.output, args.metalness, args.roughness, args.subsurface, args.force_emissive_from_luma)
    print("Wrote:", out)

if __name__ == "__main__":
    main()