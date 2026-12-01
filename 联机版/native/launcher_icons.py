"""Package the original football-chess artwork for Win32 and Android launchers."""
from io import BytesIO
from pathlib import Path
from struct import pack

from PIL import Image, ImageDraw


def centered(mark, size, height):
    scale = height / mark.height
    scaled = mark.resize((round(mark.width * scale), round(height)), Image.Resampling.LANCZOS)
    layer = Image.new("RGBA", (size, size))
    layer.alpha_composite(scaled, ((size - scaled.width) // 2, (size - scaled.height) // 2))
    return layer


def make_launcher_icons(source, res, ico):
    original = Image.open(source).convert("RGBA")
    mark = original.crop(original.getchannel("A").getbbox())
    entries = []
    for size in (16, 20, 24, 32, 40, 48, 64, 96, 128, 256):
        frame = centered(mark, size, size * 0.96)
        encoded = BytesIO()
        if size >= 128:
            frame.save(encoded, format="PNG")
        else:
            # Let Pillow supply a Win32 DIB including the alpha channel.
            frame.save(encoded, format="ICO", sizes=[(size, size)], bitmap_format="bmp")
        entries.append((size, encoded.getvalue() if size >= 128 else encoded.getvalue()[22:]))
    offset = 6 + 16 * len(entries)
    with ico.open("wb") as stream:
        stream.write(pack("<HHH", 0, 1, len(entries)))
        for size, payload in entries:
            stream.write(pack("<BBBBHHII", size % 256, size % 256, 0, 0, 1, 32, len(payload), offset))
            offset += len(payload)
        for _, payload in entries:
            stream.write(payload)

    for density, scale in (("mdpi", 1), ("hdpi", 1.5), ("xhdpi", 2), ("xxhdpi", 3), ("xxxhdpi", 4)):
        # The central 66 dp disk survives adaptive launcher masks and parallax.
        size = round(108 * scale)
        foreground = centered(mark, size, 54 * scale)
        directory = res / ("drawable-" + density)
        directory.mkdir(exist_ok=True)
        foreground.save(directory / "football_foreground.png", optimize=True)

        size = round(48 * scale)
        legacy = Image.new("RGBA", (size, size))
        ImageDraw.Draw(legacy).rounded_rectangle((0, 0, size - 1, size - 1), radius=size // 5, fill="#174B3F")
        legacy.alpha_composite(centered(mark, size, size * 0.84))
        directory = res / ("mipmap-" + density)
        directory.mkdir(exist_ok=True)
        legacy.save(directory / "football_launcher.png", optimize=True)
