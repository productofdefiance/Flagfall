import json
P='/home/claude/cv/project/canvas.json'; c=json.load(open(P)); idx=json.load(open('idx.json'))
PG={'setup':('game-setup','New game setup'),'levy':('levy','Levy'),'veto':('veto','Veto'),'swap':('swap','Swap')}
TT={'setup':'Round 1 · New game: compact setup and squad rules','levy':'Round 1 · Levy: one pool, take turns','veto':'Round 1 · Veto: one unit type each','swap':'Round 1 · Swap: build your rival’s squad'}
ROW={('setup','A'):'A · New game. Key choices stay open: Format, Human or Bot, Moves first. Everything else shows its current choice and opens on a tap. 759 px tall against today’s 1,582.',
('setup','B'):'B · Squad rules, opened from its row. Two groups, sixth slot open in each. Option A explains every choice; option B keeps today’s buttons and explains only the chosen one. B4 tries Trade as Swap’s name.',
('setup','C'):'C · Where Random’s Draw setting lives. Left: with the squad rules. Right: in Game settings, as first planned.',
('setup','D'):'D · What sits behind the taps. Options that do nothing yet are grouped as Coming later.',
('levy','A'):'A · A list, one row per unit type with how many are left. Tap a row, then Take. The side to pick is lit.',
('levy','B'):'B · B1 and B3: the pool as a crowd of units. B2: the list from row A at its biggest, 13v13.',
('veto','A'):'A · The second mover vetoes first; the first mover answers. Then both build a squad without the two vetoed types.',
('swap','A'):'A · The Lineup screen in your rival’s colour, then the swap.'}
CL={('setup','A'):'Claude: the seed and names moved behind a tap too, following the rule that only high-impact choices stay open. The Game settings row lists only what matters; a setting that differs from your last game still shows bold.',
('setup','B'):'Claude: option A. A new player can’t guess what Levy or Veto means, and in option B they must choose one to find out.',
('setup','C'):'Claude: the left one. Draw changes only Random, so it belongs next to Random; in Game settings it would be found by accident.',
('levy','A'):'Claude: the list. Uneven counts read at a glance and names are on screen. A3: the last unit on foot is kept for the side that still needs one.',
('levy','B'):'Claude: the crowd feels more like a playground and fits 13v13 without scrolling, but you must know the shapes and count them yourself. Riders drawn at 1.5 UC, locked but not built yet.',
('veto','A'):'Claude: open question, may a side pass its veto? Drawn as no: the button waits for a choice.',
('swap','A'):'Claude: Swap needs a rule of its own. Squads may be short today, so you could hand your rival a single unit. Drawn as: the squad must be full (half a UC short is fine) before you can hand it over.'}
have={p['id'] for p in c['pages']}
for k,(pid,name) in PG.items():
    if pid not in have: c['pages'].append({'id':pid,'name':name})
    y=0; L=[x for x in idx if x['page']==k]; W=0
    for r in sorted({x['row'] for x in L}):
        R=[x for x in L if x['row']==r]; x0=0
        for f in R:
            c['boards'][f['file']]={'x':x0,'y':y,'w':393,'h':f['H'],'title':'Round 1 · '+f['title'],'page':pid}
            if f['file'] not in c['order']: c['order'].append(f['file'])
            x0+=473
        W=max(W,x0-80)
        c['notes'][f'{pid}-r1-{r}']={'x':-430,'y':y,'w':340,'page':pid,'size':'m','bold':True,'fill':'gray','text':ROW[(k,r)]}
        if (k,r) in CL: c['notes'][f'{pid}-r1-{r}-claude']={'x':x0,'y':y,'w':380,'page':pid,'size':'s','fill':'orange','text':CL[(k,r)]}
        y+=max(f['H'] for f in R)+140
    c['notes'][f'{pid}-r1-title']={'x':0,'y':-340,'page':pid,'kind':'title1','maxW':W,'text':TT[k]}
json.dump(c,open(P,'w'),ensure_ascii=False,indent=1); print(len(c['boards']),c['pages'][-4:])
