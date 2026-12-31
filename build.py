"""Build the portable site with Python 3.9+ and no package dependencies."""
import csv
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SECTIONS = ['sources','devices','codes','standards','methods','resources']


def read(p):
    return (ROOT/p).read_text(encoding='utf-8')


def build():
    data = {p.stem: json.loads(p.read_text(encoding='utf-8')) for p in sorted((ROOT/'data').glob('*.json'))}
    titles = set()
    for key in SECTIONS:
        for r in data[key]:
            assert all(r[k] for k in ('title','summary','group','fields','links'))
            assert r['title'] not in titles, r['title']
            titles.add(r['title'])
            for name,link in r['links']:
                assert name and re.fullmatch(r'https?://[^\s]+',link),link
    files = {}
    for folder in ('examples','tools'):
        for p in sorted((ROOT/folder).iterdir()):
            if p.is_file() and p.suffix in ('.json','.csv','.md','.py','.sql'):
                files[folder+'/'+p.name]=p.read_text(encoding='utf-8')
    for key,path in [('events','events'),('mapping','omop54-mapping')]:
        data[key]=list(csv.DictReader(files['examples/'+path+'.csv'].splitlines()))
    data['files']=files
    content=json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
    html=read('src/layout.html').replace('/*STYLE*/',read('src/style.css')).replace('/*ART*/',read('src/illustrations.svg')).replace('/*APP*/',read('src/app.js')).replace('/*DATA*/',content)
    (ROOT/'index.html').write_text(html,encoding='utf-8')
    print(len(titles),'articles,',len(files),'embedded downloads,',len(html.encode()),'bytes')


if __name__=='__main__':
    build()
