"""Renders the Geramia brand mark to a 512px PNG for platform logo metadata."""

from PIL import Image, ImageDraw

SIZE = 512
NAVY = (7, 22, 40, 255)
GLACIER = (168, 216, 232, 255)
GLACIER_DIM = (168, 216, 232, 140)
LEMON = (240, 227, 77, 255)

img = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
draw = ImageDraw.Draw(img)
draw.rounded_rectangle([0, 0, SIZE - 1, SIZE - 1], radius=96, fill=NAVY)

# Glacier bracket: left riser + top arm
draw.rectangle([88, 160, 136, 368], fill=GLACIER)
draw.rectangle([136, 160, 256, 208], fill=GLACIER)

# Lemon base arm
draw.rectangle([88, 344, 256, 392], fill=LEMON)

# Lemon counter-block and dim glacier block
draw.rectangle([320, 272, 400, 352], fill=LEMON)
draw.rectangle([320, 144, 400, 224], fill=GLACIER_DIM)

img.save("/home/ubuntu/geramia/client/public/media/geramia-logo.png")
print("saved")
