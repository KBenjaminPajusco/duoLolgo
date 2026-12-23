"""Régénère app/data/meta.json (builds, runes, contres par champion et rôle) via l'API MCP publique d'OP.GG.
Usage : python tools/build_meta.py   (après node tools/build_data.js)"""
import ast, json, os, re, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
sys.stdout.reconfigure(encoding='utf8')
U = 'https://mcp-api.op.gg/mcp'; HERE = os.path.dirname(os.path.abspath(__file__)); DATA = os.path.join(HERE, '..', 'app', 'data')
G = json.load(open(os.path.join(DATA, 'game.json'), encoding='utf8')); BYK = {c['k']: i for i, c in G['champs'].items()}
ROLES = ['top', 'jungle', 'mid', 'adc', 'support']
def rpc(m, p, sid=None):
    h = {'content-type': 'application/json', 'accept': 'application/json,text/event-stream', 'user-agent': 'mcp-client/1.0'}
    if sid: h['mcp-session-id'] = sid
    r = urllib.request.urlopen(urllib.request.Request(U, json.dumps({'jsonrpc': '2.0', 'id': 1, 'method': m, 'params': p}).encode(), h), timeout=25)
    return json.loads([l for l in r.read().decode().replace('data: ', '').splitlines() if l.startswith('{')][-1]), r.headers.get('mcp-session-id')
SID = rpc('initialize', {'protocolVersion': '2025-06-18', 'capabilities': {}, 'clientInfo': {'name': 'mcp-client', 'version': '1'}})[1]
def parse(t):
    """« class A: x,y » puis A(…) -> dictionnaires."""
    cls = {m[1]: m[2].split(',') for m in re.finditer(r'^class (\w+): (.*)$', t, re.M)}; body = t.split('\n\n', 1)[1]
    K = {'null': None, 'None': None, 'true': True, 'True': True, 'false': False, 'False': False}
    def w(n):
        if isinstance(n, ast.Call): return dict(zip(cls[n.func.id], map(w, n.args)))
        if isinstance(n, (ast.List, ast.Tuple)): return [w(x) for x in n.elts]
        if isinstance(n, ast.Name): return K[n.id]
        return ast.literal_eval(n)
    return w(ast.parse(body.strip(), mode='eval').body)
def call(name, a):
    for k in range(4):
        try:
            r = rpc('tools/call', {'name': name, 'arguments': a}, SID)[0]['result']
            if r.get('isError'): raise ValueError(r['content'][0]['text'][:200])
            return parse(r['content'][0]['text'])
        except ValueError: raise
        except Exception as e:
            if k == 3: raise
            time.sleep(1.5 * (k + 1))
S = 'ids[],pick_rate,play,win'
F = ['data.summary.average_stats.{play,win_rate,pick_rate}', f'data.core_items.{{{S}}}', f'data.boots.{{{S}}}', f'data.starter_items.{{{S}}}', f'data.fourth_items[].{{{S}}}', f'data.fifth_items[].{{{S}}}', f'data.summoner_spells.{{{S}}}',
     'data.runes.{primary_page_id,primary_rune_ids[],secondary_page_id,secondary_rune_ids[],play,win,pick_rate}', 'data.skills.{order[],play,win}', 'data.skill_masteries.{ids[],play,win}', 'data.skill_combos[].{name}',
     'data.strong_counters[].{champion_id,play,my_win_rate}', 'data.weak_counters[].{champion_id,play,my_win_rate}']   # pas les synergies : 20 à 50 parties par duo, du bruit
def main():
    names = call('lol_list_champions', {'desired_output_fields': ['data.champions[].{champion_id,key,name}']})['data']['champions']
    names = [n for n in names if n['champion_id'] in BYK]   # écarte les variantes d'autres modes (Jade_…)
    P = call('lol_list_lane_meta_champions', {'position': 'all', 'desired_output_fields': [f'data.positions.{r}[].{{champion,play,role_rate,win_rate}}' for r in ROLES]})['data']['positions']
    P = P[0] if isinstance(P, list) and isinstance(P[0], dict) else dict(zip(['top', 'mid', 'jungle', 'adc', 'support'], P)) if isinstance(P, list) else P
    norm = lambda s: re.sub(r'[^a-z]', '', s.lower()); N = {norm(n['name']): n for n in names}; jobs = []; seen = {}
    for r in ROLES:
        for c in P[r]:
            n = N[norm(c['champion'])]; seen.setdefault(n['champion_id'], []).append((c['role_rate'], c['play'], r))
            if c['role_rate'] >= .12 and c['play'] >= 2000: jobs.append((n, r, c))
    done = {(n['champion_id']) for n, _, _ in jobs}
    for n in names:                                   # personne n'est oublié : à défaut, son rôle principal
        if n['champion_id'] not in done and n['champion_id'] in seen: rr, pl, r = max(seen[n['champion_id']]); jobs.append((n, r, {'role_rate': rr, 'play': pl, 'win_rate': 0}))
    err = []; out = {}
    def one(j):
        n, r, c = j; nm = re.sub(r'[^A-Z ]', '', n['name'].upper().replace('&', ' ').replace('-', ' ')); tries = [re.sub(r'\s+', '_', nm.strip()), n['key'].upper(), re.sub(r'(?<!^)(?=[A-Z])', '_', n['key']).upper()]
        for t in dict.fromkeys(tries):
            try: return j, call('lol_get_champion_analysis', {'game_mode': 'ranked', 'champion': t, 'position': r, 'desired_output_fields': F})['data']
            except Exception as e: last = e
        err.append((n['name'], r, str(last)[:160])); return j, None
    with ThreadPoolExecutor(6) as ex:
        for (n, r, c), d in ex.map(one, jobs):
            if not d: continue
            cid = BYK.get(n['champion_id']);  s = d['summary']['average_stats']; L = lambda x: x or []
            it = lambda x: x and x.get('ids') and [x['ids'], x['play'], round(100 * x['win'] / x['play'], 1)] if x and x.get('play') else None
            cn = lambda l: [[BYK[x['champion_id']], round(100 * x['my_win_rate']), x['play']] for x in L(l) if x['champion_id'] in BYK and x['play'] >= 150]   # en dessous, on n'affirme rien
            R = d.get('runes') or {}
            out.setdefault(cid, {})[r] = {'rr': c['role_rate'], 'n': s['play'], 'w': round(100 * s['win_rate'], 1), 'core': it(d.get('core_items')), 'boots': it(d.get('boots')), 'start': it(d.get('starter_items')), 'spells': it(d.get('summoner_spells')),
                'late': [it(x) for x in L(d.get('fourth_items'))[:5] if x.get('play')], 'runes': R.get('play') and [R['primary_page_id'], R['primary_rune_ids'], R['secondary_page_id'], R['secondary_rune_ids'], R['play'], round(100 * R['win'] / R['play'], 1)],
                'skills': (d.get('skills') or {}).get('order'), 'max': (d.get('skill_masteries') or {}).get('ids'), 'combos': [x['name'] for x in L(d.get('skill_combos'))], 'good': cn(d.get('strong_counters')), 'bad': cn(d.get('weak_counters'))}
    json.dump({'v': G['v'], 'date': time.strftime('%Y-%m-%d'), 'c': out}, open(os.path.join(DATA, 'meta.json'), 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    print(len(jobs), 'fiches demandées,', len(out), 'champions ; absents :', [c for c in G['champs'] if c not in out], 'erreurs :', err[:8], len(err))
if __name__ == '__main__': main()
