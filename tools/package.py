"""Build Windows downloads from a trusted pair of clean Windows runtime bundles."""
from pathlib import Path
import argparse, hashlib, zipfile, re


ROOT = Path(__file__).resolve().parents[1]
FILES = """app.py exchange.py resnet_model.py index.html cnn.json china.jpg 使用指南.md
atlas.js exchange.js knowledge.js motion.js resnet.js ui.js vision.js
bright.css exchange.css motion.css resnet.css style.css vision.css""".split()
WEIGHTS = 'resnet18-f37072fd.pth'
def make(source, out, edition):
    src = 'DL-Lab-Student-' + edition
    full = edition == 'Full'
    with zipfile.ZipFile(source / (src + '.zip')) as base:
        names = sorted(name[len(src)+1:] for name in base.namelist()
                       if name.startswith(src + '/runtime/'))
        assert 'runtime/python.exe' in names and 'runtime/LICENSE.txt' in names
        assert any(n.startswith('runtime/packages/torch/') for n in names) == full
        for name in names:
            if ('..' in name.split('/') or '\\' in name or ':' in name or
                    re.search(r'(?i)(\.sqlite|\.env|\.dlreport|\.dltask|\.dlfeedback|\.key|\.pem|\.csv|\.xlsx|\.db)$', name)):
                raise ValueError('Unexpected runtime file: ' + name)
        if full:
            weights = base.read(src + '/' + WEIGHTS)
            if hashlib.sha256(weights).hexdigest() != 'f37072fd47e89c5e827621c5baffa7500819f7896bbacec160b1a16c560e07ec':
                raise ValueError('Invalid ResNet-18 weights')
        for role in ['Student','Teacher']:
            name = f'DL-Lab-{role}-{edition}'
            path = out / (name + '.zip')
            with zipfile.ZipFile(path,'w',zipfile.ZIP_DEFLATED,compresslevel=3) as z:
                for file in FILES:
                    z.write(ROOT / file, name + '/' + file)
                for n in names:
                    z.writestr(name + '/' + n, base.read(src + '/' + n))
                if full:
                    z.writestr(name + '/' + WEIGHTS, weights)
                if role == 'Teacher':
                    z.writestr(name + '/teacher.flag', b'teacher')
                for cmd,extra in [('启动平台.cmd',''),('启动在线助教.cmd',' --key')]:
                    z.writestr(name + '/' + cmd,
                        '@echo off\r\ncd /d "%~dp0"\r\nruntime\\python.exe -B app.py --open'
                        + extra + '\r\nif errorlevel 1 pause\r\n')
            with zipfile.ZipFile(path) as z:
                assert z.testzip() is None
                assert len(z.namelist()) == len(set(z.namelist()))
                assert (name + '/teacher.flag' in z.namelist()) == (role == 'Teacher')
                for f in FILES:
                    assert (ROOT/f).read_bytes() == z.read(name+'/'+f)
            print(path.name, path.stat().st_size, flush=True)
            yield path

if __name__ == '__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('runtime_source',type=Path,help='Directory of the official Student-Lite and Student-Full zip files')
    parser.add_argument('--output', type=Path, default=ROOT/'dist')
    opt=parser.parse_args()
    if opt.runtime_source.resolve()==opt.output.resolve():
        raise SystemExit('Use a separate output folder')
    opt.output.mkdir(exist_ok=True,parents=True)
    files=[file for ed in ('Lite','Full') for file in make(opt.runtime_source,opt.output,ed)]
    with (opt.output/'SHA256SUMS.txt').open('w',encoding='ascii',newline='\n') as manifest:
        for file in files:
            with file.open('rb') as f:
                print(hashlib.file_digest(f,'sha256').hexdigest(),file.name,sep='  ',file=manifest)
