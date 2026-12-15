import sys,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
from review_catalog_metadata import analyze,suggestions
class TestMetadata(unittest.TestCase):
 def test_noble(self):
  a=analyze('Founded in 1200 DR.','Category:Waterdhavian houses'.split('|'),'X')
  f={'x':{'name':'X','origin':'wiki-import','region':'Unbekannt','archetype':'general'}}
  out,_=suggestions(f,{'X':a},{},{})
  self.assertEqual(out['x']['region'],'Waterdeep');self.assertTrue(out['x']['nobleContinuity'])
  for raw in ['It was destroyed.','The house was reformed.','| founded = [[1500 DR]]','| disbanded = unknown','No longer considered nobility.','']:
   m=analyze(raw,['Category:Waterdhavian houses'],'X');o,_=suggestions(f,{'X':m},{},{})
   self.assertFalse(o.get('x',{}).get('nobleContinuity'),raw)
  self.assertEqual(suggestions(f,{'X':a},{'x':{'status1492':'historical'}},{})[0],{})
  self.assertFalse(suggestions(f,{'X':a},{},{},{'x':{'ending_hint':'1300'}})[0]['x'].get('nobleContinuity'))
 def test_empty_fields_and_region_ambiguity(self):
  f={'x':{'name':'X','origin':'wiki-import','region':'Unbekannt','archetype':'general'}}
  cats=['Category:Noble families','Category:Organizations in Cormyr','Category:Organizations in Suzail']
  raw='{{Organization\n| founded = [[1200 DR]]\n| destroyed = \n| disbanded = <!-- unknown -->\n| base = [[Suzail]]\n}}'
  m=analyze(raw,cats,'X')
  self.assertEqual(m['flags'],['multiple-regions']); self.assertEqual(m['founding_hint'],'1200')
  self.assertEqual(m['ending_hint'],'')
  o,_=suggestions(f,{'X':m},{},{},{'x':{'review_hint':'Mehrdeutige Datumsangabe; '}})
  self.assertTrue(o['x']['nobleContinuity']);self.assertNotIn('region',o['x'])
  for extra in ['\n| destroyed = [[1300 DR]]','\nThe family was extinct.','\nIt was re-established.','\n| fate = unknown']:
   m=analyze(raw+extra,cats,'X');o,_=suggestions(f,{'X':m},{},{})
   self.assertFalse(o.get('x',{}).get('nobleContinuity'),extra)
  for h in [{'ending_hint':'1300'},{'review_hint':'Mögliche Wiedergründung; '},{'founding_hint':'1500'}]:
   o,_=suggestions(f,{'X':analyze(raw,cats,'X')},{},{},{'x':h})
   self.assertFalse(o.get('x',{}).get('nobleContinuity'),h)
 def test_other(self):
  self.assertFalse(analyze('A house',['Category:Houses'],'House X')['noble_family'])
  self.assertIn('multiple-regions',analyze('A guild',['Category:Organizations in A','Category:Organizations in B'],'X')['flags'])
  self.assertIn('redirect',analyze('A guild',['Category:Waterdhavian houses'],'Y',True)['flags'])
if __name__=='__main__':unittest.main()
