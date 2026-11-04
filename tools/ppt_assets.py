from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(r"C:\Users\anyba\Documents\Banana_Escolar")
EVIDENCE = ROOT / "docs" / "evidence"
OUT = ROOT / "docs" / "presentacion" / "assets"
OUT.mkdir(parents=True, exist_ok=True)

FONT_REGULAR = r"C:\Windows\Fonts\segoeui.ttf"
FONT_SEMI = r"C:\Windows\Fonts\seguisb.ttf"


def font(size: int, semibold: bool = False) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(FONT_SEMI if semibold else FONT_REGULAR, size)


def rounded_mask(size: tuple[int, int], radius: int) -> Image.Image:
    mask = Image.new("L", size, 0)
    draw = ImageDraw.Draw(mask)
    draw.rounded_rectangle((0, 0, size[0] - 1, size[1] - 1), radius=radius, fill=255)
    return mask


def shadow_layer(size: tuple[int, int], radius: int, blur: int = 22, alpha: int = 72) -> Image.Image:
    layer = Image.new("RGBA", (size[0] + 80, size[1] + 80), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    draw.rounded_rectangle(
        (40, 48, 40 + size[0], 48 + size[1]),
        radius=radius,
        fill=(15, 23, 42, alpha),
    )
    return layer.filter(ImageFilter.GaussianBlur(blur))


def browser_card(src: Path, dest: Path, url: str, width: int = 1500) -> None:
    shot = Image.open(src).convert("RGB")
    scale = width / shot.width
    shot = shot.resize((width, round(shot.height * scale)), Image.LANCZOS)

    header = 72
    card_w, card_h = width, header + shot.height
    radius = 26
    card = Image.new("RGBA", (card_w, card_h), (0, 0, 0, 0))

    # Header + body background.
    bg = Image.new("RGBA", (card_w, card_h), (255, 255, 255, 255))
    bg.putalpha(rounded_mask((card_w, card_h), radius))
    card.alpha_composite(bg)
    draw = ImageDraw.Draw(card)
    draw.rectangle((0, 0, card_w, header), fill=(248, 250, 252, 255))
    for index, color in enumerate(((239, 68, 68), (245, 158, 11), (34, 197, 94))):
        cx = 34 + index * 30
        draw.ellipse((cx - 8, header // 2 - 8, cx + 8, header // 2 + 8), fill=color)

    url_font = font(24)
    text_w = draw.textlength(url, font=url_font)
    draw.rounded_rectangle(
        ((card_w - text_w) / 2 - 26, 18, (card_w + text_w) / 2 + 26, header - 18),
        radius=16,
        fill=(255, 255, 255, 255),
        outline=(226, 232, 240, 255),
        width=2,
    )
    draw.text(
        ((card_w - text_w) / 2, header // 2 - 16),
        url,
        font=url_font,
        fill=(100, 116, 139),
    )

    # Rounded screenshot body.
    shot_mask = Image.new("L", (width, shot.height), 0)
    mask_draw = ImageDraw.Draw(shot_mask)
    mask_draw.rounded_rectangle(
        (0, 0, width - 1, shot.height - 1),
        radius=radius,
        fill=255,
    )
    # Only bottom corners should be rounded; top is covered by header.
    mask_draw.rectangle((0, 0, width, radius), fill=255)
    card.paste(shot, (0, header), shot_mask)

    # Border.
    draw.rounded_rectangle(
        (1, 1, card_w - 2, card_h - 2),
        radius=radius,
        outline=(203, 213, 225, 255),
        width=2,
    )

    shadow = shadow_layer((card_w, card_h), radius)
    canvas = Image.new("RGBA", (card_w + 80, card_h + 80), (0, 0, 0, 0))
    canvas.alpha_composite(shadow)
    canvas.alpha_composite(card, (40, 40))
    canvas.save(dest)


def phone_card(src: Path, dest: Path, screen_width: int = 840) -> None:
    shot = Image.open(src).convert("RGB")
    scale = screen_width / shot.width
    shot = shot.resize((screen_width, round(shot.height * scale)), Image.LANCZOS)

    bezel = 26
    body_w = screen_width + bezel * 2
    body_h = shot.height + bezel * 2
    radius = 92
    body = Image.new("RGBA", (body_w, body_h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(body)
    draw.rounded_rectangle((0, 0, body_w - 1, body_h - 1), radius=radius, fill=(15, 23, 42, 255))
    draw.rounded_rectangle(
        (bezel - 4, bezel - 4, body_w - bezel + 4, body_h - bezel + 4),
        radius=radius - 18,
        fill=(30, 41, 59, 255),
    )

    screen_mask = Image.new("L", (screen_width, shot.height), 0)
    mask_draw = ImageDraw.Draw(screen_mask)
    mask_draw.rounded_rectangle(
        (0, 0, screen_width - 1, shot.height - 1),
        radius=radius - 24,
        fill=255,
    )
    body.paste(shot, (bezel, bezel), screen_mask)

    # Notch / speaker.
    draw.rounded_rectangle(
        (body_w // 2 - 70, 13, body_w // 2 + 70, 27),
        radius=8,
        fill=(2, 6, 23, 255),
    )

    shadow = shadow_layer((body_w, body_h), radius, blur=26, alpha=90)
    canvas = Image.new("RGBA", (body_w + 100, body_h + 100), (0, 0, 0, 0))
    canvas.alpha_composite(shadow)
    canvas.alpha_composite(body, (50, 50))
    canvas.save(dest)


browser_card(EVIDENCE / "web-dashboard.png", OUT / "browser-dashboard.png", "localhost:5173/dashboard", 1500)

# Recorte de la zona de gráficas para evitar la tarjeta "esta semana 0"
# (los datos de demostración terminan el 30/oct).
dashboard = Image.open(EVIDENCE / "web-dashboard.png")
chart_crop = dashboard.crop((330, 420, dashboard.width, dashboard.height))
chart_crop_path = OUT / "dashboard-charts.png"
chart_crop.save(chart_crop_path)
browser_card(chart_crop_path, OUT / "browser-dashboard-charts.png", "localhost:5173/dashboard", 1500)

browser_card(EVIDENCE / "web-historial.png", OUT / "browser-historial.png", "localhost:5173/history", 1500)
browser_card(EVIDENCE / "web-detalle.png", OUT / "browser-detalle.png", "localhost:5173/reports/1", 1500)
phone_card(EVIDENCE / "mobile-login.png", OUT / "phone-mobile.png", 820)
print("assets ready")
