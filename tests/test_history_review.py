import sys,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
from review_history import hints,date_hint,review_rows
class ReviewTests(unittest.TestCase):
 def test_dates(self):
  self.assertEqual(date_hint('[[1297 DR]]<ref>test</ref>'),1297)
  self.assertIsNone(date_hint('circa 1297 DR'))
  self.assertIsNone(date_hint('1297 DR / 1492 DR'))
  self.assertEqual(hints('| disbanded = [[1297 DR]]\nReformed in 1492 DR')['ending_hint'],'1297')
  self.assertIn('Wiedergründung',hints('Reformed in 1492 DR')['review_hint'])
 def test_approval(self):
  f={'x':{'name':'X'}}; r={'id':'x','status1492':'historical','evidence_note':'Belegt','source_url':'https://example.com','endDR':'1300'}
  self.assertEqual(review_rows([r],f),{})
  r['approved']='ja';self.assertEqual(review_rows([r],f)['x']['endDR'],1300)
  r['status1492']='active';self.assertRaises(ValueError,review_rows,[r],f)
if __name__=='__main__':unittest.main()
