# pip install pillow

import os
import hashlib
from PIL import Image

folder = r"C:\Users\Momar\Desktop\Minecraft Resources\Minecraft Bedrock\resource_pack\textures\blocks"

hash_dict = {}

for root, dirs, files in os.walk(folder):
    for file in files:
        if file.lower().endswith(('.png', '.jpg', '.jpeg', '.bmp', '.gif', '.tga')):
            path = os.path.join(root, file)
            img = Image.open(path).convert("RGBA")
            img_hash = hashlib.md5(img.tobytes()).hexdigest()
            
            if img_hash in hash_dict:
                print(f"Identical images found: {os.path.basename(hash_dict[img_hash])} and {file}")
            else:
                hash_dict[img_hash] = path