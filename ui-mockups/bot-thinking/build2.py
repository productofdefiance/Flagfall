import pickle, re, os, json
src = open('gen_bt2.py').read()
import sys
from playwright.sync_api import sync_playwright
exec(src[src.index('src = open'):src.index('states = []')].replace("from base import click",""))
states, tapped = pickle.load(open('out2/states.pkl', 'rb'))
S = {s['k']: s['html'] for s in states}
F = [
 ('bt-r2-a1', 'Round 2 · A1 · Before the bot’s first move: “North is scheming” in the unit bar (in place of Thinking…), the line on the bar’s top edge shimmers; the turn tag is untouched', add_line(words(S[0], True), 0, True, True)),
 ('bt-r2-a2', 'Round 2 · A2 · 2 of 8 moves played: the line is a quarter full in North’s colour. It has just attacked, so it thinks again and the empty part shimmers; the reason no longer ends “(plan: 7 steps left)”', add_line(no_count(S[2]), 25, True, True)),
 ('bt-r2-a3', 'Round 2 · A3 · 4 of 8 played, not thinking: half full, no shimmer', add_line(no_count(S[4]), 50, False, False)),
 ('bt-r2-a4', 'Round 2 · A4 · Last move played: the line is full and holds for 0.5 s', add_line(no_count(S[8]), 100, False, False)),
 ('bt-r2-a5', 'Round 2 · A5 · Then the line goes and the turn passes: your turn, as today', S[9]),
 ('bt-r2-a6', 'Round 2 · A6 · A unit tapped while the bot plays: the bar shows that unit, the line stays on its edge (2 of 8, thinking)', add_line(tapped, 25, True, True)),
]
meta = {}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for name, title, body in F:
        html = page(title, body, False).replace('body{margin:0}', 'body{margin:0}' + KF); assert '{{' not in body
        open(f'out2/project/{name}.dc.html', 'w').write(html)
        h = html.replace('<script src="./support.js"></script>', '').replace('<x-dc>', '').replace('</x-dc>', '').replace('<helmet>', '').replace('</helmet>', '')
        h = re.sub(r'<script type="text/x-dc".*?</script>', '', h, flags=re.S)
        open(f'out2/chk_{name}.html', 'w').write(h)
        pg = b.new_page(viewport={'width': 393, 'height': 665}, device_scale_factor=2)
        pg.goto('file://' + os.path.abspath(f'out2/chk_{name}.html')); pg.wait_for_timeout(950); pg.screenshot(path=f'out2/chk_{name}.png'); pg.close()
        meta[name] = title
    b.close()
json.dump(meta, open('out2/meta.json', 'w'), indent=1, ensure_ascii=False)
from PIL import Image
ims = [Image.open(f'out2/chk_{n}.png') for n, _, _ in F]
t = Image.new('RGB', (786 * 3, 440 * 2), 'white')
for i, im in enumerate(ims): t.paste(im.crop((0, 890, 786, 1330)), ((i % 3) * 786, (i // 3) * 440))
t.save('out2/crops.png'); ims[1].save('out2/full_a2.png')
