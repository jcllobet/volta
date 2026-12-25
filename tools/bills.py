"""Writes the bills, menus and stickers in the shop windows in Catalan: the sixteen pictures of 192 x 256 at y 3840 of public/data/shops.webp, the four lines of gilt lettering beside them, and the same at half size in shops-s.webp.
usage (on a Mac, for its fonts): uv run --with pillow tools/bills.py     It paints over what is there, so it can be run again.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
DATA, F = Path(__file__).resolve().parent.parent / 'public/data', '/System/Library/Fonts/Supplemental/'
SANS, BOLD, SERIF, SERIFB, ITALIC, HAND = [F + n + '.ttf' for n in ('Arial', 'Arial Bold', 'Georgia', 'Georgia Bold', 'Georgia Bold Italic', 'Bradley Hand Bold')]
WHITE, INK, RED, NAVY, GREEN, YELLOW, GILT = (222, 216, 200), (32, 34, 36), (150, 32, 28), (24, 60, 120), (30, 60, 52), (196, 170, 40), (178, 170, 150)
im = Image.open(DATA / 'shops.webp').convert('RGBA'); sheet = im.crop((0, 3840, 3072, 4096)); d = ImageDraw.Draw(sheet)
def fit(text, font, size, width):
    f = ImageFont.truetype(font, size)
    while f.getlength(text) > width: size -= 1; f = ImageFont.truetype(font, size)
    return f
def say(n, y, text, font=SANS, size=16, ink=INK, width=164, x=96, anchor='mm', on=d): on.text((n * 192 + x, y), text, font=fit(text, font, size, width), fill=ink + (255,), anchor=anchor)
def under(n, x0, y0, x1, y1, at=None):  # hides old words under the paper's own colour, taken at `at`
    d.rectangle((n * 192 + x0, y0, n * 192 + x1, y1), fill=sheet.getpixel((n * 192 + (at or (x0 + 1, y0))[0], (at or (x0 + 1, y0))[1])))
def paper(n, box, fill, frame=None, edge=0): d.rectangle((n * 192, 0, n * 192 + 191, 255), fill=(0, 0, 0, 0)); d.rectangle(tuple(v + (n * 192 if i % 2 == 0 else 0) for i, v in enumerate(box)), fill=fill + (255,), outline=(frame or fill) + (255,), width=edge or 1)
under(0, 10, 10, 182, 44, (12, 48)); say(0, 28, 'NIT DE JAZZ', BOLD, 26, WHITE); under(0, 10, 184, 182, 240, (12, 180)); say(0, 199, 'EN DIRECTE · DV. 21 H', BOLD, 17); say(0, 224, 'Sala del fons', size=13, ink=WHITE)
under(1, 10, 8, 182, 38, (14, 9)); say(1, 24, 'L’últim tren', ITALIC, 24, WHITE); under(1, 14, 184, 180, 240, (16, 183)); say(1, 197, 'TEATRE', BOLD, 15, WHITE); say(1, 222, '12 gener – 4 març', SERIF, 15, WHITE)
under(2, 10, 184, 182, 236, (12, 182)); say(2, 199, 'FORMA I COLOR', BOLD, 19, width=156); say(2, 221, 'pintures · fins al 28 de febrer', size=12)
under(3, 22, 26, 170, 64, (24, 30)); say(3, 46, 'PERDUT', BOLD, 30, RED, 140); under(3, 22, 158, 170, 180, (24, 157)); say(3, 169, '«Fuet», gat tigrat', BOLD, 14, width=140)
paper(4, (8, 6, 183, 249), RED); say(4, 48, 'grans', ITALIC, 20, WHITE); say(4, 98, 'REBAIXES', BOLD, 60, WHITE, 166); say(4, 158, '−50 %', BOLD, 40, WHITE); say(4, 205, 'en articles assenyalats', BOLD, 14, WHITE, 156)
under(5, 10, 30, 182, 106, (12, 26)); say(5, 56, 'IOGA', F + 'Arial Black.ttf', 48, GREEN); say(5, 95, 'dimarts i dijous', BOLD, 15, GREEN); under(5, 14, 218, 180, 242, (16, 217)); say(5, 229, 'Centre cívic, 19 h', size=14, ink=GREEN)
for n, bg, ink, hue in ((6, WHITE, INK, RED), (7, INK, WHITE, YELLOW)):
    paper(n, (14, 8, 178, 248), bg, (44, 28, 20), 7); say(n, 34, 'Carta', ITALIC, 24, ink)
    for k, t in enumerate(('Per començar', 'Segons', 'Postres')):
        y = 57 + k * 61; say(n, y, t, SERIFB, 13, hue)
        for j, w in enumerate((92, 78, 100, 88)):
            if y + 14 + j * 10 < 236: d.line((n * 192 + 30, y + 14 + j * 10, n * 192 + 30 + w, y + 14 + j * 10), fill=ink + (255,), width=2); d.line((n * 192 + 150, y + 14 + j * 10, n * 192 + 160, y + 14 + j * 10), fill=ink + (255,), width=2)
d.rectangle((8 * 192, 0, 8 * 192 + 191, 255), fill=(0, 0, 0, 0)); say(8, 58, 'HORARI', BOLD, 17, WHITE)
for k, (a, b) in enumerate((('Dl. – dv.', '10 – 20'), ('Dissabte', '10 – 14'), ('Diumenge', 'tancat'))): say(8, 91 + k * 24, a, size=15, ink=WHITE, x=26, anchor='lm'); say(8, 91 + k * 24, b, size=15, ink=WHITE, x=166, anchor='rm')
say(8, 176, 'toqueu el timbre', ITALIC, 14, WHITE)
under(9, 32, 114, 160, 150, (31, 112)); say(9, 132, 'OBERT', SERIFB, 34, RED, 122)
d.rectangle((10 * 192, 0, 10 * 192 + 191, 255), fill=(0, 0, 0, 0))
for box, fill, text, ink in (((20, 50, 90, 94), WHITE, 'TARGETES', NAVY), ((100, 48, 172, 118), (30, 110, 62), 'PASSEU', WHITE), ((22, 104, 88, 134), YELLOW, 'CCTV', INK), ((100, 130, 172, 156), WHITE, 'EMPENYEU', INK), ((98, 168, 176, 204), INK, 'Wi-Fi gratuït', WHITE)): d.rounded_rectangle(tuple(v + (1920 if i % 2 == 0 else 0) for i, v in enumerate(box)), 6, fill=fill + (255,)); say(10, (box[1] + box[3]) // 2, text, BOLD, 15, ink, box[2] - box[0] - 10, (box[0] + box[2]) // 2)
d.ellipse((1920 + 30, 146, 1920 + 82, 198), fill=(170, 36, 30, 255)); say(10, 166, 'NO', BOLD, 15, WHITE, 40, 56); say(10, 181, 'fumeu', BOLD, 11, WHITE, 44, 56)
paper(11, (6, 60, 185, 189), WHITE); say(11, 102, 'ES LLOGA', BOLD, 36, NAVY, 162); say(11, 140, 'local i soterrani', size=16); d.line((11 * 192 + 50, 163, 11 * 192 + 104, 163), fill=(90, 90, 90, 255), width=2); d.line((11 * 192 + 50, 174, 11 * 192 + 120, 174), fill=(90, 90, 90, 255), width=2)
under(14, 32, 122, 164, 170, (34, 121)); say(14, 137, '2 habitacions', BOLD, 15, NAVY, 128); say(14, 159, '425.000 €', BOLD, 17, RED, 128)
under(15, 14, 20, 178, 236, (20, 16)); say(15, 40, 'Avui', ITALIC, 26, WHITE)
for k, (t, c) in enumerate((('escudella', WHITE), ('cigrons amb bacallà', YELLOW), ('peix fregit', WHITE), ('crema catalana', (190, 140, 120)))): say(15, 84 + k * 32, t, HAND, 18, c, 146)
say(15, 218, '12,50 €', HAND, 22, YELLOW)
words = Image.new('RGBA', (1024, 128), (0, 0, 0, 0)); w = ImageDraw.Draw(words)
for k, (t, f, s) in enumerate((('CAFÈ  ·  ESMORZARS  ·  DINARS  ·  PASTISSOS', BOLD, 22), ('Des de 1987', ITALIC, 26), ('QUEVIURES  ·  REPARACIONS  ·  ENCÀRRECS', BOLD, 21), ('Cuina oberta tot el dia', F + 'Georgia Italic.ttf', 26))): w.text((512, k * 32 + 16), t, font=fit(t, f, s, 560), fill=GILT + (255,), anchor='mm')
im.paste(sheet, (0, 3840)); im.paste(words, (3072, 3968)); im.save(DATA / 'shops.webp', quality=82, method=6, exact=True)
small = Image.open(DATA / 'shops-s.webp').convert('RGBA'); small.paste(sheet.resize((1536, 128), Image.LANCZOS), (0, 1920)); small.paste(words.resize((512, 64), Image.LANCZOS), (1536, 1984)); small.save(DATA / 'shops-s.webp', quality=82, method=6, exact=True)
print('shops.webp', (DATA / 'shops.webp').stat().st_size // 1024, 'KB; shops-s.webp', (DATA / 'shops-s.webp').stat().st_size // 1024, 'KB')
