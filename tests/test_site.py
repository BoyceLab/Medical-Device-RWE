"""Check the published site, examples and teaching outputs using only the standard library."""
import csv
import json
from itertools import product
import re
import unittest
from pathlib import Path

from tools.cohort import run

ROOT=Path(__file__).resolve().parents[1]
def load(p):
    return json.loads((ROOT/p).read_text(encoding='utf-8'))

class TestStudy(unittest.TestCase):
    def test_guide(self):
        html=(ROOT/'index.html').read_text(encoding='utf-8')
        embedded=json.loads(re.search(r'<script id="content" type="application/json">(.*?)</script>',html,re.S).group(1))
        for p in (ROOT/'data').glob('*.json'):
            self.assertEqual(load(p),embedded[p.stem])
        for name, content in embedded['files'].items():
            self.assertEqual(content,(ROOT/name).read_text(encoding='utf-8'))
        for row in embedded['crosswalk']:
            key,index=row[-1].split('-')
            self.assertTrue(embedded[key][int(index)-1]['title'])
        for _,_,choices,right,why in embedded['quiz']:
            self.assertIn(right,range(len(choices)))
            self.assertTrue(why)

    def test_registry_forge_links(self):
        public = 'https://github.com/ALSTDI/RegistryForgeALS'
        for name in ('index.html', 'README.md', 'tools/README.md'):
            text = (ROOT/name).read_text(encoding='utf-8')
            targets = re.findall(r'https://github[.]com/[^/\s]+/RegistryForge[a-zA-Z]*', text, re.I)
            self.assertEqual(set(targets), {public}, name)
            if name != 'README.md':
                for module in ('device_extraction', 'note_extraction'):
                    self.assertIn(f'{public}/blob/main/pipeline/{module}.py', text)

    def test_events(self):
        with (ROOT/'examples/events.csv').open() as f:
            rows=list(csv.DictReader(f))
        for claims,supplier,report,window in product((0,1),(0,1),(0,1),(30,60,90)):
            visible={'Claims':claims,'Supplier':supplier,'Report':report,'EHR':1}
            result=run(window,claims,supplier,report)[1:]
            self.assertEqual(len(result),12)
            for person,age,*dates in result:
                for actual,event in zip(dates,['Paid','Receipt','Use','Nonuse','Return']):
                    candidates=[int(r['day']) for r in rows if visible[r['source']] and r['person']==person and
                                r['event']==event and int(r['day'])<=window]
                    self.assertEqual(actual,min(candidates,default=None))

    def test_teaching_answers(self):
        for feeds,counts in [(True,[5,7,7]),(False,[0,1,3])]:
            result=run(90,feeds,feeds,feeds)[1:]
            self.assertEqual(counts,[sum(row[i] is not None for row in result) for i in (2,3,4)])
        self.assertNotEqual({r[0] for r in run()[1:] if r[3]}, {r[0] for r in run()[1:] if r[4]})

    def test_references(self):
        with (ROOT/'examples/omop54-mapping.csv').open() as f:
            mapping=list(csv.DictReader(f))
        for path in (ROOT/'examples').glob('fhir-*.json'):
            bundle=load(path)
            self.assertEqual(bundle['type'],'collection')
            resources={e['resource']['resourceType']+'/'+e['resource']['id']:e['resource'] for e in bundle['entry']}
            self.assertEqual(len(resources),len(bundle['entry']))
            for ref in re.findall(r'"reference": "([^"]+)"',json.dumps(bundle)):
                self.assertIn(ref,resources)
            for row in mapping:
                if row['case'][:2].lower() not in path.name: continue
                r=resources[row['source_resource']]
                if row['date_path']:
                    for key in row['date_path'].split('.'): r=r[key]
                    self.assertEqual(r[:10],row['evidence_date'])
