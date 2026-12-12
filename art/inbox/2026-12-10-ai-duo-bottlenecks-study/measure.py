import json,re,sys
from datetime import datetime
c=json.load(open(sys.argv[1]))
T=lambda s:datetime.fromisoformat(s.replace('Z','+00:00'))
rows={}
def sid(first):
    m=re.search(r'\bS-(\d+)\b',first); return int(m.group(1)) if m else None
for x in c:
    if x['created_at']<'2026-12-09T00:00': continue
    f=x['body'].split('\n')[0]; s=sid(f)
    if not s: continue
    r=rows.setdefault(s,{'ready':[],'yes':[],'live':None,'started':None,'remarks':[],'claude':[]})
    t=T(x['created_at'])
    human=re.match(r'(Calvin|Kaitlin|Claude-test) →',f)
    if re.match(r'Claude.*: READY ',f): r['ready'].append(t)
    elif re.match(r'Claude.*: (LIVE|NO-DEPLOY) ',f): r['live']=r['live'] or t
    elif re.match(r'Claude.*: STARTED ',f): r['started']=r['started'] or t
    if human:
        if '✅' in x['body']: r['yes'].append(t)
        else: r['remarks'].append(t)
    elif f.startswith('Claude'): r['claude'].append(t)
out=[]
for s,r in sorted(rows.items()):
    if not r['live'] or not r['yes']: continue
    yes=[y for y in r['yes'] if y<=r['live']]
    if not yes: continue
    y=yes[-1]; first_yes=r['yes'][0]
    rd=[q for q in r['ready'] if q<=r['live']]
    out.append(dict(s=s,first_ready=min(rd).isoformat()[5:16] if rd else '',n_ready=len(rd),first_yes=first_yes.isoformat()[5:16],last_yes=y.isoformat()[5:16],live=r['live'].isoformat()[5:16],
        yes_to_live=round((r['live']-y).total_seconds()/60),first_yes_to_live=round((r['live']-first_yes).total_seconds()/60)))
for o in out: print(o)
# remarks -> first Claude reply on same story
lat=[]
for s,r in rows.items():
    for m in r['remarks']:
        nxt=[q for q in r['claude'] if q>m]
        if nxt: lat.append((s,m.isoformat()[5:16],round((min(nxt)-m).total_seconds()/60)))
lat.sort(key=lambda z:z[1])
print('REMARKS',len(lat))
for l in lat: print(l)
