"""Offline ResNet-18 inference. No user images or feature maps are written to disk."""
import base64
import hashlib
import io
import threading
from pathlib import Path
from functools import lru_cache

LOCK=threading.Lock()
SHA='f37072fd47e89c5e827621c5baffa7500819f7896bbacec160b1a16c560e07ec'
NAME='resnet18-f37072fd.pth'

def weights_path():
    import torch
    local=Path(__file__).with_name(NAME)
    return local if local.exists() else Path(torch.hub.get_dir())/'checkpoints'/NAME

@lru_cache(maxsize=1)
def get_model():
    import torch
    from torchvision.models import resnet18,ResNet18_Weights
    path=weights_path()
    if not path.exists() or hashlib.sha256(path.read_bytes()).hexdigest()!=SHA:
        raise FileNotFoundError('Missing or invalid ResNet weights')
    torch.set_num_threads(min(4,torch.get_num_threads()))
    net=resnet18(weights=None)
    net.load_state_dict(torch.load(path,map_location='cpu',weights_only=True))
    net.eval()
    weights=ResNet18_Weights.IMAGENET1K_V1
    return net,weights.transforms(),weights.meta['categories']

def b64(data):
    return base64.b64encode(data).decode('ascii')

def pack(name,t):
    # Quantize only the copy used for display, never the model's activations.
    x=t[0].float().reshape(t.shape[1],-1)
    lo=x.amin(1,keepdim=True)
    hi=x.amax(1,keepdim=True)
    q=((x-lo)/(hi-lo).clamp_min(1e-12)*255).round().byte()
    return dict(name=name,shape=list(t.shape[1:]),pixels=b64(q.numpy().tobytes()),
                low=lo.flatten().tolist(),high=hi.flatten().tolist(),
                energy=x.abs().mean(1).tolist())

def forward(net,x):
    # Capture immediately because torchvision BasicBlock reuses ReLU and adds in place.
    import torch
    layers=[]
    handles=[]
    calls={}
    def before_relu(name):
        def capture(module,inputs):
            calls[name]=calls.get(name,0)+1
            if calls[name]==2:
                layers.append(pack(name[:-4]+'add',inputs[0]))
        return capture
    def hook(name):
        def capture(module,inputs,out):
            if out.ndim!=4:return
            layers.append(pack(name+str(calls[name]) if name in calls else name,out))
        return capture
    try:
        for name,m in net.named_modules():
            if isinstance(m,torch.nn.ReLU) and name!='relu':
                handles.append(m.register_forward_pre_hook(before_relu(name)))
            if isinstance(m,(torch.nn.Conv2d,torch.nn.BatchNorm2d,torch.nn.ReLU,
                             torch.nn.MaxPool2d,torch.nn.AdaptiveAvgPool2d)):
                handles.append(m.register_forward_hook(hook(name)))
        return net(x),layers
    finally:
        for h in handles:h.remove()

def infer(raw):
    from PIL import Image,ImageOps
    with LOCK:
        try:
            with Image.open(io.BytesIO(raw),formats=('PNG','JPEG','WEBP')) as src:
                if src.width*src.height>24000000 or min(src.size)<1:
                    raise ValueError()
                im=ImageOps.exif_transpose(src).convert('RGB')
        except (OSError,Image.DecompressionBombError,ValueError) as exc:
            raise ValueError('图片无效或超过 2400 万像素') from exc
        net,transform,labels=get_model()
        import torch
        import torchvision.transforms.functional as F
        with torch.inference_mode():
            x=transform(im).unsqueeze(0)
            logits,layers=forward(net,x)
            prob=logits.softmax(dim=1)[0]
            preview=F.to_pil_image((x[0]*torch.tensor(transform.std)[:,None,None]+torch.tensor(transform.mean)[:,None,None]).clamp(0,1))
            buf=io.BytesIO()
            preview.save(buf,format='PNG')
            return dict(layers=layers,crop=b64(buf.getvalue()),labels=labels,
                        logits=logits[0].tolist(),prob=prob.tolist())

if __name__=='__main__':
    import torch
    from torchvision.models import ResNet18_Weights
    path=weights_path()
    if not path.exists():
        path.parent.mkdir(parents=True,exist_ok=True)
        torch.hub.download_url_to_file(ResNet18_Weights.IMAGENET1K_V1.url,str(path),hash_prefix=SHA)
    get_model()
    print('Verified ResNet-18 ImageNet-1K:',path)
