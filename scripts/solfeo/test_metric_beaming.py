import unittest
from metric_beaming import group_row

def n(d):return {'pitch':'C4','dur':d}
class MetricBeamingTest(unittest.TestCase):
    def test_simple_meter(self):
        r={'meter':'4/4','bars':[[n(8) for _ in range(8)]]};group_row(r)
        self.assertEqual(r['beams'],[[0,1],[2,3],[4,5],[6,7]])
    def test_mixed_pickup(self):
        r={'meter':'3/4','pickup':True,'bars':[[n(8),n(16),n(16)],[n(4)]*3]};group_row(r)
        self.assertEqual(r['beams'],[[0,1,2]])
    def test_compound(self):
        r={'meter':'6/8','bars':[[n(8) for _ in range(6)]]};group_row(r)
        self.assertEqual(r['beams'],[[0,1,2],[3,4,5]])
    def test_rest_and_bar_boundaries(self):
        r={'meter':'2/4','bars':[[n(8),{'rest':True,'dur':8},n(8),n(8)],[n(8),n(8),n(4)]]};group_row(r)
        self.assertEqual(r['beams'],[[2,3],[4,5]])
    def test_preserves_authored_four(self):
        r={'meter':'4/4','bars':[[n(8)]*8],'beams':[[0,1,2,3],[4,5,6,7]]}
        self.assertFalse(group_row(r));self.assertEqual(len(r['beams']),2)
    def test_unmetered_equivalence_is_not_a_phrase(self):
        r={'events':[n(8),n(32)],'beams':[]};self.assertFalse(group_row(r))
if __name__=='__main__':unittest.main()
