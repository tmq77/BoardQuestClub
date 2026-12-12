# Source for the original geometric app icon. Runtime uses only the checked-in PNGs.
from pathlib import Path
from PIL import Image, ImageDraw
for n in (192, 512):
    im = Image.new('RGB', (n, n), '#174435')
    d = ImageDraw.Draw(im)
    def p(v): return tuple(round(n * a) for a in v)
    d.rounded_rectangle(p((.21,.24,.79,.79)), radius=round(.11*n), fill='#102e24')
    d.rounded_rectangle(p((.21,.19,.79,.74)), radius=round(.11*n), fill='#f3cf76')
    for q in (.37,.50,.63):
        d.line([p((.34,q-.03)),p((.66,q-.03))], fill='#9c773d', width=max(1,n//112))
        d.line([p((q,.31)),p((q,.63))], fill='#9c773d', width=max(1,n//112))
    for x,y,c in ((.37,.47,'#26382c'),(.50,.60,'#fff6da'),(.63,.47,'#26382c')):
        d.ellipse(p((x-.049,y-.049,x+.049,y+.049)), fill=c)
    d.polygon([p(x) for x in ((.50,.13),(.524,.208),(.602,.232),(.524,.256),(.50,.334),(.476,.256),(.398,.232),(.476,.208))],fill='#fff6da')
    im.save(Path(__file__).resolve().parents[1]/'web'/'icons'/f'club-{n}.png',optimize=True)
