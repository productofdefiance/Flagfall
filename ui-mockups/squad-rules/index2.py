import json
P='/home/claude/cv/project/canvas.json'; c=json.load(open(P)); idx=json.load(open('idx2.json'))
PG={'setup':'game-setup','levy':'levy','swap':'swap'}
TT={'setup':'Round 2 · Squad rules wording, and Draw in Game settings','levy':'Round 2 · Levy: a list that still feels like a pool','swap':'Round 2 · Trade (was Swap)'}
ROW={('setup','A'):'A · Tiles chosen. Every line checked against the rules. The Draw setting lives in Game settings, shown only with Random (the Editor).',
('levy','A'):'A · Hybrid 1, groups. One pool of real units, each type standing together under its name and count. Tap a group and one steps forward in your colour; its numbers show below.',
('levy','B'):'B · Hybrid 2, ranks. Round 1’s list, with every unit standing in line.',
('swap','A'):'A · Renamed Trade. The squad must be full to hand over, half a UC short allowed (the Editor).'}
CL={('levy','A'):'Claude: this one. The uneven crowd is what you see first, and names and counts are still on screen. The squad boxes keep one height, so nothing jumps between picks.',
('levy','B'):'Claude: clearer at 13v13, but it reads as a table again.',
('setup','A'):'Claude: changed lines are Open, Infantry, Cavalry, Random, Veto and Trade. At 5v5 and 7v7 Open and Infantry allow the same units, since Cavalry needs 9v9.'}
for p in c['pages']:
    if p['id']=='swap': p['name']='Trade (was Swap)'
for k,pid in PG.items():
    old=[b for f,b in c['boards'].items() if b.get('page')==pid and '-r2-' not in f]
    top=max(b['y']+b['h'] for b in old)+500; y=top; L=[x for x in idx if x['page']==k]; W=0
    for r in sorted({x['row'] for x in L}):
        R=[x for x in L if x['row']==r]; x0=0
        for f in R:
            c['boards'][f['file']]={'x':x0,'y':y,'w':393,'h':f['H'],'title':'Round 2 · '+f['title'],'page':pid}
            if f['file'] not in c['order']: c['order'].append(f['file'])
            x0+=473
        W=max(W,x0-80)
        c['notes'][f'{pid}-r2-{r}']={'x':-430,'y':y,'w':340,'page':pid,'size':'m','bold':True,'fill':'gray','text':ROW[(k,r)]}
        if (k,r) in CL: c['notes'][f'{pid}-r2-{r}-claude']={'x':x0,'y':y,'w':380,'page':pid,'size':'s','fill':'orange','text':CL[(k,r)]}
        y+=max(f['H'] for f in R)+140
    c['notes'][f'{pid}-r2-title']={'x':0,'y':top-300,'page':pid,'kind':'title1','maxW':W,'text':TT[k]}
json.dump(c,open(P,'w'),ensure_ascii=False,indent=1)
