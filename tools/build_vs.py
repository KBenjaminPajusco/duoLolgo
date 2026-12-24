"""Régénère app/data/vs.json (tous les duels, objets par étape, force selon la durée) via l'API MCP publique d'OP.GG.
Usage : python tools/build_vs.py   (après build_meta.py)"""
import json, os, re
from concurrent.futures import ThreadPoolExecutor
import build_meta as b
G, DATA = b.G, b.DATA; I = G['items']
def raw(my, opp, pos):
    for k in range(4):
        try:
            r = b.rpc('tools/call', {'name': 'lol_get_lane_matchup_guide', 'arguments': {'my_champion': my, 'opponent_champion': opp, 'position': pos, 'lang': 'fr_FR'}}, b.SID)[0]
            if 'error' in r: raise ValueError(r['error']['message'])
            return json.loads(r['result']['content'][0]['text'])['data']
        except ValueError: raise
        except Exception:
            if k == 3: raise
            b.time.sleep(1.5 * (k + 1))
def main():
    M = json.load(open(os.path.join(DATA, 'meta.json'), encoding='utf8'))['c']
    L = b.call('lol_list_champions', {'desired_output_fields': ['data.champions[].{champion_id,key,name}']})['data']['champions']
    N = {}
    for n in L:
        if n['champion_id'] not in b.BYK: continue
        nm = re.sub(r'[^A-Z ]', '', n['name'].upper().replace('&', ' ').replace('-', ' '))
        N[b.BYK[n['champion_id']]] = list(dict.fromkeys([re.sub(r'\s+', '_', nm.strip()), n['key'].upper(), re.sub(r'(?<!^)(?=[A-Z])', '_', n['key']).upper()]))
    def one(j):
        c, r = j; last = None
        for t in N[c]:
            for o in (['AHRI', 'ZED'] if c != 'Ahri' else ['ZED']):
                try:
                    d = raw(t, o, r)
                    if len(d['single_items']) < 3 and d['counters']:   # objets vides si ce duel n'existe pas : on redemande avec l'adversaire le plus fréquent
                        f = b.BYK.get(max(d['counters'], key=lambda x: x['play'])['champion_id'])
                        for q in N.get(f, []):
                            try: d['single_items'] = raw(t, q, r)['single_items']; break
                            except ValueError: pass
                    return c, r, t, d
                except ValueError as e: last = e
        return c, r, str(last), None
    out, names, err = {}, {}, []
    with ThreadPoolExecutor(8) as ex:
        for c, r, t, d in ex.map(one, [(c, r) for c in M for r in M[c]]):
            if not d: err.append((c, r, t)); continue
            names[c] = t; wr = lambda x: round(100 * x['win'] / x['play'], 1)
            out.setdefault(c, {})[r] = {'vs': {b.BYK[x['champion_id']]: [wr(x), x['play']] for x in d['counters'] if x['champion_id'] in b.BYK and x['play'] >= 150},
                'len': [[x['game_length'], round(100 * x['rate'], 1)] for x in d['game_lengths']],
                'it': [[[x['ids'][0], round(x['pick_rate'], 2)] for x in s['items'] if x['pick_rate'] >= .05 and str(x['ids'][0]) in I][:6] for s in d['single_items'][:5]]}
    json.dump({'date': b.time.strftime('%Y-%m-%d'), 'names': names, 'c': out}, open(os.path.join(DATA, 'vs.json'), 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    print(sum(map(len, out.values())), 'fiches,', os.path.getsize(os.path.join(DATA, 'vs.json')) // 1024, 'Ko, erreurs', err)
    print(json.dumps(out['Nunu'], ensure_ascii=False)[:1500])
if __name__ == '__main__': main()
