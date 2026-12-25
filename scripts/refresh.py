"""Refresh difficulty and ranking data. Run from the project root."""
from datetime import datetime, timezone
import json
import os
from pathlib import Path
import re
import subprocess
import time

ROOT = Path(__file__).resolve().parent.parent
DB = ROOT / "src/snapshot.json"


def download(url):
    return subprocess.check_output([
        "curl", "--compressed", "-fsSL", "--max-time", "35",
        "--retry", "2", "--retry-delay", "15", url
    ]).decode('utf8', 'replace')


def pointercrate():
    index = {}
    cursor = 0
    while True:
        url = 'https://pointercrate.com/api/v2/demons/listed/?limit=100'
        if cursor:
            url += f'&after={cursor}'
        batch = json.loads(download(url))
        if not batch:
            break
        for item in batch:
            if item['position'] != cursor+1:
                raise ValueError('Pointercrate pagination changed')
            cursor = item['position']
            if item.get('rated') and item.get('level_id'):
                index[item['level_id']] = item
        if len(batch) < 100:
            break
        time.sleep(1)
    if len(index) < 150:
        raise ValueError('Incomplete Pointercrate list')
    return index


def aredl(level_id):
    # The public page includes the level ID and list status in the SSR data.
    text = download(f'https://aredl.net/list/{level_id}')
    match = re.search(r'<title>#([0-9]+) - ', text)
    if not match or not re.search(r'status:"MainList",requires_raw_footage:![01],level_id:' + str(level_id) + r',',text):
        raise ValueError(f'Check AREDL at {level_id}')
    return int(match[1])


def refresh():
    source=json.loads(DB.read_text(encoding='utf8'))
    index=pointercrate()
    counts=[0,0,0]
    details=[]
    for n,level in enumerate(source['levels']):
        i=level['id']
        if n%20==0:
            print(f"Updating {n}/{len(source['levels'])}", flush=True)
        time.sleep(.8)
        gd=json.loads(download(f'https://gdladder.com/api/levels/{i}'))
        meta=gd['Meta']
        if gd['levelId']!=i or gd['mode']!='solo' or meta['id']!=i or meta['difficulty']!=level['difficulty'] or meta['name'].strip()!=level['name']:
            raise ValueError(f'Manual curation required at {i}')
        pc=index.get(i,{})
        pos=aredl(i) if level['difficulty']=='extreme' else None
        if pos and pos!=gd.get('AREDLPosition'):
            raise ValueError(f'GDDL and AREDL disagree at {i}, retry after source sync')
        fields=dict(rating=gd['rating'],fallback=gd['defaultRating'],votes=gd['ratingCount'],
                    enjoyment=gd['enjoyment'],rarity=meta['rarity'],author=meta['Publisher']['name'],
                    seconds=round(meta['seconds']) if meta['seconds'] else None,
                    length=meta['length'],are=pos,pc=pc.get('position'),
                    rated=pc.get('rated_position'),pcId=pc.get('id'))
        for j,k in enumerate(('rating','are','pc')):
            if level[k]!=fields[k] or (k=='rating' and level['fallback']!=fields['fallback']):
                counts[j]+=1
                if k=='are' and len(details)<5:
                    details.append(f"{level['name']} #{level[k]} → #{fields[k]}")
        level.update(fields)
    day=datetime.now(timezone.utc).date().isoformat()
    source['date']=day
    en=f"Updated GDDL values ({counts[0]}), AREDL positions ({counts[1]}) and Pointercrate positions ({counts[2]})."
    es=f"Actualización de valores GDDL ({counts[0]}), posiciones AREDL ({counts[1]}) y posiciones Pointercrate ({counts[2]})."
    changes=' · '.join(details)
    source['changes']=[dict(date=day,en=en+' '+changes,es=es+' '+changes)]+source['changes'][:9]
    staged=DB.with_suffix('.staged.json')
    try:
        staged.write_text(json.dumps(source,ensure_ascii=False,indent=1)+'\n',encoding='utf8')
        subprocess.run(['node','scripts/verify.mjs',str(staged)],cwd=ROOT,check=True)
        os.replace(staged, DB)
        print(en,changes)
    finally:
        staged.unlink(missing_ok=True)


if __name__=='__main__':
    refresh()
