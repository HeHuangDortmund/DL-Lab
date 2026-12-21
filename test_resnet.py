import unittest,io
from PIL import Image
import torch
from resnet_model import get_model,infer
from torchvision.models import resnet18,ResNet18_Weights

class TestNet(unittest.TestCase):
    def test_outputs(self):
        im=Image.new('RGB',(400,300),'white')
        im.paste((35,120,90),(100,60,240,160))
        f=io.BytesIO()
        im.save(f,'PNG')
        data=infer(f.getvalue())
        net,transform,_=get_model()
        with torch.inference_mode():
            baseline=resnet18(weights=ResNet18_Weights.IMAGENET1K_V1).eval()
            expected=baseline(transform(im)[None])[0]
        torch.testing.assert_close(torch.tensor(data['logits']),expected)
        torch.testing.assert_close(torch.tensor(data['prob']),expected.softmax(0))
        self.assertAlmostEqual(sum(data['prob']),1,places=5)
        self.assertEqual(len(data['layers']),67)
        self.assertEqual(data['layers'][-1]['shape'],[512,1,1])
        self.assertEqual(len(data['labels']),1000)
        self.assertTrue(all(not m._forward_hooks and not m._forward_pre_hooks for m in net.modules()))
        self.assertRaises(ValueError,infer,b'bad-file')

if __name__=='__main__':unittest.main()
