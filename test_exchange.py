"""Exercise both roles without starting a server, network or API calls."""
import sqlite3
import tempfile
import unittest
import json
from contextlib import closing
from pathlib import Path
import exchange

def load(path):
    with closing(sqlite3.connect(path)) as db:
        db.row_factory = sqlite3.Row
        return exchange.info(db)

class RoundTrip(unittest.TestCase):
    def test_task_submission_feedback(self):
        with tempfile.TemporaryDirectory() as tmp:
            t, s = [Path(tmp) / (role+'.sqlite3') for role in ('teacher','student')]
            for path in (t,s):
                with closing(sqlite3.connect(path)) as db:
                    exchange.init(db)
            exchange.handle('/publish',t,dict(lab=1,title='商品分类',brief='只换角标',due='课堂结束前'),True)
            task=load(t)['tasks'][0]
            exchange.handle('/bind',s,dict(sid='007'),False)
            exchange.handle('/import',s,dict(task,format='DL-Lab/2',kind='task'),False)
            report=dict(tid=task['tid'],lab=1,prediction='可能改变',snapshot='原图\n换色',
                        evidence='同一图片',transfer='换背景',events=[])
            exchange.handle('/submit',s,report,False)
            row=load(s)['rows'][0]
            packet=dict(report,format='DL-Lab/2',kind='report',sid=row['sid'],stamp=row['stamp'],
                        seq=row['seq'],rid=row['rid'],events=json.loads(row['events']))
            exchange.handle('/import',t,packet,True)
            self.assertIn('重复',exchange.handle('/import',t,packet,True))
            self.assertEqual(len(load(t)['rows']),1)
            exchange.handle('/review',t,dict(id=load(t)['rows'][0]['id'],score=80,note='解释原因'),True)
            reviewed=load(t)['rows'][0]
            feedback={k:reviewed[k] for k in 'rid tid sid score note revision'.split()}
            feedback.update(format='DL-Lab/2',kind='feedback')
            with self.assertRaises(ValueError):
                exchange.handle('/import',s,dict(feedback,sid='008'),False)
            exchange.handle('/import',s,feedback,False)
            self.assertEqual(load(s)['rows'][0]['score'],80)
            self.assertIn('重复',exchange.handle('/import',s,feedback,False))
            exchange.handle('/submit',s,report,False)
            self.assertEqual(load(s)['rows'][1]['seq'],2)
            self.assertIsNone(load(s)['rows'][1]['score'])

if __name__ == '__main__':
    unittest.main()
