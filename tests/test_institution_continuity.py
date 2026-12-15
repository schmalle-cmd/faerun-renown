import sys,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
from review_institution_continuity import classify,eligible
from review_catalog_metadata import analyze
class TestInstitutions(unittest.TestCase):
 def check(self,name,cats,expected,raw='Founded in 1200 DR.',old=None):
  f={'name':name,'archetype':'general','origin':'wiki-import'}
  self.assertEqual(classify(f,analyze(raw,cats,name),old or {})[0],expected)
 def test_valid(self):
  self.check('Church of X',['Churches','Religious organizations'],'church')
  self.check('Smiths Guild',['Trade guilds'],'guild')
  self.check('X Trade House',['Merchant organizations'],'merchant')
  self.check('X Guild',['Guilds','Merchant organizations'],'guild')
 def test_invalid(self):
  for name,cats in [('Specialty priest',['Religious organizations']),('Temple of X',['Religious organizations']),('Cult of X',['Religious organizations']),('Thieves Guild',['Guilds','Merchant organizations']),('X Trade House',['Merchant organizations','Buildings']),('X company',['Merchant organizations']),('X Guild',['Guilds'])]:self.check(name,cats,'')
  for raw in ['It was destroyed.','| disbanded = [[1300 DR]]','| founded = [[1500 DR]]','It was re-established.','']:
   self.check('Church of X',['Churches'],'',raw)
  self.check('Church of X',['Churches'],'',old={'ending_hint':'1300'})
 def test_empty_and_regions(self):
  self.check('Church of X',['Churches','Organizations in A','Organizations in B'],'church','{{Organization\n| founded = [[1200 DR]]\n| destroyed = \n}}')
 def test_candidates(self):
  self.assertTrue(eligible({'name':'Church of X'}, {},False));self.assertFalse(eligible({'name':'Church of X'}, {},True))
if __name__=='__main__':unittest.main()
