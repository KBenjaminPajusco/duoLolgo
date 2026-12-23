import json,re,sys
sys.stdout.reconfigure(encoding='utf8')
d=json.load(open(sys.argv[1],encoding='utf8'))['data']
T={}
for l in open('tools/champs.txt',encoding='utf8'):
    if l[0]=='#' or not l.strip(): continue
    a,b=l.strip().split('/') if '/' in l else (l,''); p=a.split(); T[p[0]]=(p[1],p[2],b.split())
print('manquants',[c for c in d if c not in T],'inconnus',[c for c in T if c not in d])
W=re.compile(r"étourdi|dans les airs|projet|repouss|effra|charm|provoq|silence|endor|assoup|supprim|neutralis|terreur|terrifi|fuir|attir|métamorph|renvers|soul[eè]v|tire |traîn|bouscul|pouss",re.I)
S=lambda s:re.sub('<.*?>','',s)
for c,v in d.items():
    if c not in T: 
        print('##',c,v['name'],v['tags'],'\n  P',S(v['passive']['description'])); [print('  ',k,S(s['description'])) for k,s in zip('QWER',v['spells'])]; continue
    kits=[('P',v['passive']['description'])]+list(zip('QWER',[s['description'] for s in v['spells']]))
    hit={k for k,t in kits if W.search(S(t))}; mine=set(T[c][2])
    for k,t in kits:
        if (k in hit)!=(k in mine): print(c,k,'MOI' if k in mine else 'TXT','|',S(t)[:230])
