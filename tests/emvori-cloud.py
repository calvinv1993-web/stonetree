# EMVORI 04 -> 05: the cloud and the evening picture made from the owner's packages (docs/emvori/stop-04-05-cloud, and
# the approved 03 -> 05 package docs/emvori/stop-03-05-approved with its new evening), their PNGs kept unchanged. The cloud as its Sequence_Manifest.json prescribes (only the cloud): alpha 232 and over made
# opaque, turned 62 degrees anticlockwise (its bounds grown to hold it), alpha 249 and over made opaque again; the
# evening picture as it is. Both as lossless WebP in sprites/ui/story/emvori/, checked against what they were made from.
# Then: node tests/sprite-versions.js
#   python3 tests/emvori-cloud.py
import os
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(ROOT, 'docs', 'emvori', 'stop-04-05-cloud', 'assets')
APPROVED = os.path.join(ROOT, 'docs', 'emvori', 'stop-03-05-approved', 'assets')
OUT = os.path.join(ROOT, 'sprites', 'ui', 'story', 'emvori')


def opaque_from(im, level):
    r, g, b, a = im.split()
    return Image.merge('RGBA', (r, g, b, a.point(lambda v: 255 if v >= level else v)))


def save(im, name):
    path = os.path.join(OUT, name)
    im.save(path, lossless=True, quality=100, method=6, exact=True)
    back = Image.open(path).convert(im.mode)
    assert back.tobytes() == im.tobytes(), f'{name} is not pixel for pixel what it was made from'
    print(name, im.size)


cloud = opaque_from(Image.open(os.path.join(SRC, 'cloud.png')).convert('RGBA'), 232)
cloud = opaque_from(cloud.rotate(62, resample=Image.BICUBIC, expand=True), 249)
save(cloud, 'evening-cloud.webp')
save(Image.open(os.path.join(SRC, 'evening-perched.png')).convert('RGB'), 'evening-perched.webp')
save(Image.open(os.path.join(APPROVED, 'evening-return.png')).convert('RGB'), 'evening-return.webp')
