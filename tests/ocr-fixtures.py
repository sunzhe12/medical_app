"""Draw two entirely synthetic OCR inputs with Pillow and local fonts."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

DESTINATION = Path(__file__).resolve().parents[1] / 'web' / 'samples'
DESTINATION.mkdir(parents=True, exist_ok=True)


def font(size, bold=False):
    filename = "msyhbd.ttc" if bold else "msyh.ttc"
    return ImageFont.truetype(filename, size)


def prescription():
    page = Image.new('RGB', (1320, 760), '#FFFFFF')
    draw = ImageDraw.Draw(page)
    ink = '#142F39'
    accent = '#176353'
    draw.text((74, 64), '演示处方', font=font(62, True), fill=accent)
    draw.text((1246, 108), '虚构演示  请勿照方服药', fill='#9E352D', font=font(39), anchor='rm')
    draw.line((74, 202, 1246, 202), fill=accent, width=4)
    for i, (drug, freq) in enumerate([('辛伐他汀片', '每晚 1 次'), ('克拉霉素片', '每日 2 次')]):
        y = 315 + i * 192
        for x, text in [(85, drug), (555, '每次 1 片'), (969, freq)]:
            draw.text((x, y), text, font=font(54), fill=ink, anchor='lm')
    draw.line((74, 638, 1246, 638), fill=accent, width=4)
    page.save(DESTINATION / 'prescription.png', optimize=True)


def box():
    page = Image.new('RGB', (1230, 650), '#F8F9F1')
    draw = ImageDraw.Draw(page)
    draw.rectangle((0, 0, 1229, 25), '#ACE3D0')
    draw.rectangle((0, 545, 1229, 650), '#ACE3D0')
    draw.rectangle((0, 510, 1229, 545), '#FFE192')
    draw.text((80, 62), '999', font=font(70, True), fill='#00635A')
    draw.text((80, 203), '感冒灵颗粒', font=font(76, True), fill='#132F33')
    draw.text((86, 396), '虚构演示包装', font=font(40), fill='#526864')
    for x, y, radius, color in [(1025, 314, 134, '#FFDC9D'), (924, 204, 57, '#A3D8C6'),
                                (1139, 145, 36, '#ABC6EF')]:
        draw.ellipse((x - radius, y - radius, x + radius, y + radius), fill=color)
    page.save(DESTINATION / 'box.png', optimize=True)


if __name__ == '__main__':
    prescription()
    box()
