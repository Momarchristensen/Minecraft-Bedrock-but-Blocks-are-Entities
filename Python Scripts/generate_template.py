#!/usr/bin/env python3
"""
Generate every permutation of a template file.

Template file layout (e.g. shelf.template):

    wood_type=["oak", "spruce", "birch"]
    inventory_size = [0, 1, 2, 3]

    Template:

    ```jsonc
    { ... uses {wood_type} and {inventory_size} ... }
    ```

    Filename:
    {wood_type}_shelf_{inventory_size}.entity.bp.json

Usage:
    python generate_templates.py            # opens a file picker
    python generate_templates.py shelf.template
"""

import ast
import itertools
import re
import sys
from pathlib import Path


def pick_file() -> Path | None:
    import tkinter as tk
    from tkinter import filedialog

    root = tk.Tk()
    root.withdraw()
    root.attributes("-topmost", True)
    path = filedialog.askopenfilename(
        title="Select a template file",
        filetypes=[("Template files", "*.template"), ("All files", "*.*")],
    )
    root.destroy()
    return Path(path) if path else None


def parse_variables(header: str) -> dict[str, list]:
    """Parse `name = [..]` assignments (safe, no eval)."""
    tree = ast.parse(header)
    variables = {}
    for node in tree.body:
        if not (isinstance(node, ast.Assign) and len(node.targets) == 1
                and isinstance(node.targets[0], ast.Name)):
            raise ValueError(f"Unsupported line in header: {ast.get_source_segment(header, node)!r}")
        value = ast.literal_eval(node.value)
        if not isinstance(value, (list, tuple)):
            value = [value]
        variables[node.targets[0].id] = list(value)
    return variables


def parse_template_file(text: str) -> tuple[dict[str, list], str, str]:
    text = text.lstrip("\ufeff").replace("\r\n", "\n")

    m_template = re.search(r"^[ \t]*Template:[ \t]*$", text, re.MULTILINE | re.IGNORECASE)
    m_filename = re.search(r"^[ \t]*Filename:[ \t]*(.*)$", text, re.MULTILINE | re.IGNORECASE)
    if not m_template:
        raise ValueError('Could not find a "Template:" line.')
    if not m_filename or m_filename.start() < m_template.end():
        raise ValueError('Could not find a "Filename:" line after the template.')

    header = text[: m_template.start()]
    body = text[m_template.end(): m_filename.start()]

    # Filename may be on the same line as "Filename:" or on the next non-empty line.
    filename = m_filename.group(1).strip()
    if not filename:
        rest = text[m_filename.end():].strip().splitlines()
        filename = rest[0].strip() if rest else ""
    if not filename:
        raise ValueError("Filename pattern is empty.")

    # Strip a surrounding ``` fence (``` or ```jsonc etc.) if present.
    body = body.strip("\n")
    fence = re.match(r"^\s*```[^\n]*\n(.*)\n\s*```\s*$", body, re.DOTALL)
    if fence:
        body = fence.group(1)
    body = body.strip("\n") + "\n"

    return parse_variables(header), body, filename


def substitute(text: str, values: dict) -> str:
    """Replace {name} for known variables only, so JSON braces are left alone."""
    pattern = re.compile(r"\{(" + "|".join(map(re.escape, values)) + r")\}")
    return pattern.sub(lambda m: str(values[m.group(1)]), text)


def main() -> int:
    if len(sys.argv) > 1:
        path = Path(sys.argv[1])
    else:
        path = pick_file()
        if path is None:
            print("No file selected.")
            return 1

    try:
        variables, template, filename_pattern = parse_template_file(
            path.read_text(encoding="utf-8")
        )
    except Exception as e:
        print(f"Error reading {path}: {e}")
        return 1

    if not variables:
        print("No variables found in the header.")
        return 1

    names = list(variables)
    out_dir = path.parent
    count = 0

    for combo in itertools.product(*(variables[n] for n in names)):
        values = dict(zip(names, combo))
        out_path = out_dir / substitute(filename_pattern, values)
        out_path.write_text(substitute(template, values), encoding="utf-8", newline="\n")
        print(f"Wrote {out_path.name}")
        count += 1

    print(f"\nDone: {count} file(s) written to {out_dir}")
    return 0


if __name__ == "__main__":
    sys.exit(main())