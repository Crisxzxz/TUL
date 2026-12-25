"""Check remote sources without downloading audiovisual content. Run from project root."""
import json, subprocess, time, concurrent.futures, re, unicodedata
from pathlib import Path
from urllib.parse import quote

DATA=json.loads(Path('src/snapshot.json').read_text())['levels']
def get(url):
    return subprocess.check_output(['curl','-fsSL','--compressed','--max-time','30','--retry','2',url]).decode('utf8','replace')
def normal(s):
    return ''.join(c for c in unicodedata.normalize('NFKD',s.lower()) if c.isalnum())
def check(kind):
    count=0
    errors=[]
    for l in DATA:
        i=l['id']
        if kind=='pc' and not l['pcId'] or kind=='are' and not l['are']:continue
        try:
            if kind=='pc':
                s=get(f"https://pointercrate.com/demonlist/permalink/{l['pcId']}/")
                if normal(l['name']) not in normal(s):raise ValueError('name not found')
            elif kind=='are':
                s=get(f'https://aredl.net/list/{i}')
                if f"level_id:{i}," not in s:raise ValueError('ID not found')
            elif kind=='gddl':
                s=get(f'https://gdladder.com/level/{i}')
                if f'/level/{i}"' not in s:raise ValueError('unexpected canonical URL')
            elif kind=='video':
                v=l['video']
                r=json.loads(get(f'https://noembed.com/embed?url=https://www.youtube.com/watch?v={v}'))
                if r.get('type')!='video' or r.get('title')!=l['title']:raise ValueError('unavailable or changed metadata')
            count+=1
        except Exception as ex:
            errors.append((i,str(ex)))
        time.sleep(0.8)
    print(kind,count,'valid',errors,flush=True)
    return len(errors)
if __name__=='__main__':
    with concurrent.futures.ThreadPoolExecutor(4) as ex:
        raise SystemExit(int(any(list(ex.map(check,['pc','are','gddl','video'])))))
