"""DL-Lab local teaching platform. Only serves packaged assets on loopback."""
import csv,io,json,os,random,sqlite3,sys,webbrowser,threading
from pathlib import Path
from datetime import datetime
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from urllib.request import Request,urlopen
from urllib.parse import urlsplit
from contextlib import closing

ROOT=Path(__file__).resolve().parent
N=int(os.getenv('DL_STUDENTS','72'))
assert 1<=N<=999
import exchange
if '--teacher' in sys.argv and '--student' in sys.argv:
    raise SystemExit('Choose only one of --teacher and --student.')
TEACHER='--teacher' in sys.argv or ('--student' not in sys.argv and (ROOT/'teacher.flag').exists())
DB=ROOT/('teacher.sqlite3' if TEACHER else 'student.sqlite3')
PORT=int(os.getenv('DL_PORT','8820' if TEACHER else '8821'))
KEY=os.getenv('DEEPSEEK_API_KEY','').strip()
URL='https://api.deepseek.com/chat/completions'
MODEL=os.getenv('DEEPSEEK_MODEL','deepseek-flash')
ONLINE=bool(KEY and URL.startswith('https://') and MODEL)
topics=['多层感知机','商品角标','因果掩码']
claims=['隐藏层越宽，分类效果一定越好。','旧渠道验证准确率达到 100%，可以直接上线。','只要有位置编码，就无需因果掩码。']
def init():
    with closing(sqlite3.connect(DB)) as db,db:exchange.init(db)
def encode(x):return json.dumps(x,ensure_ascii=False).encode()
# Per-process credentials for a single local teaching installation.
# Never include a key in /data, reports or SQLite. Never accept a custom URL.
session_lock=threading.Lock()
def set_api(data):
    global KEY,MODEL,ONLINE
    if data.get('clear') is True:
        key=''
        model=MODEL
    else:
        import re
        key=data.get('key','').strip()
        model=data.get('model','').strip()
        if not re.fullmatch(r'[a-zA-Z0-9._-]{8,256}', key) or not re.fullmatch(r'[a-zA-Z0-9._-]{1,80}',model):
            raise ValueError('请检查密钥和模型名称，不能含有空格。')
    with session_lock:
        KEY,MODEL,ONLINE=key,model,bool(key)
    return {'online':bool(key),'model':model}

def assist(data):
    with session_lock:
        active_key,active_model=KEY,MODEL
    lab=data['lab']
    prompt=data['question'].strip()[:1400]
    if not prompt:raise ValueError
    if active_key and data.get('online') is True:
        try:
            guide=[
                '第4章。圆环二分类，180训练、60验证，tanh隐层和sigmoid输出，固定数据与初始化规则，全批量梯度下降。区分损失和准确率。',
                '第6、7章。若问题涉及 ResNet-18，使用 ImageNet-1K 官方预训练模型，通道独立归一化仅作显示，概率为全部千类的 Softmax。你没有直接看到图片。其他实验中，固定教学网络使用28×28灰度图，两组无填充卷积、ReLU和池化，第二组逐通道运算。另有三种训练角标策略，300张合成验证图。区分配对改判和错判，避免由一次干预过度推断。',
                '第10章。单头四维自注意力，固定Q、K、V投影，前四个词不变只替换第五词，比较掩码方向与前缀输出差。']
            system=('你是《深度学习》课程助教，'
                    '使用《动手学深度学习》PyTorch版。当前实验：'+topics[lab]+'。'+guide[lab]+
                    '依据用户提供的观测，先解释一个原理，再给一个可操作的对照步骤，最后提出一个追问。'
                    '信息不足先问清条件。不编造实验数字或教材页码，不代写实验报告。中文纯文本，250字内。')
            body={'model':active_model,'messages':[{'role':'system','content':system},
                {'role':'user','content':prompt}],'max_tokens':750,'stream':False,'thinking':{'type':'disabled'}}
            with urlopen(Request(URL,encode(body),{'Content-Type':'application/json','Authorization':'Bearer '+active_key}),timeout=16) as res:
                reply=json.load(res)['choices'][0]['message']['content']
                if isinstance(reply,str) and reply.strip():return {'mode':'DeepSeek · '+active_model,'text':reply[:2000]}
        except Exception:pass
    cards=[
       ['固定网络宽度，只改变学习率。曲线振荡时，调小步长后会怎样？','训练集和验证集要分开看。加宽网络后，两条准确率都提升了吗？','固定训练轮数、数据与学习率，比较 4 和 16 个神经元。结论适用于所有数据吗？'],
       ['请检查两次预测是否针对同一件商品。预测改变一定说明由对变错吗？','只改变左上角标记。若模型只识别轮廓，你预期配对改判率是多少？','随机化训练角标后，你能排除模型仍依赖背景的可能性吗？'],
       ['Softmax 在每个查询所在行归一化。若不允许看未来，哪些列必须置零？','位置编码提供顺序信息。它能强制未来位置的注意力为零吗？','保持前缀不变，只替换后缀。开启掩码前后，前缀输出差值是否接近零？']]
    idx=0 if any(w in prompt for w in ['步长','学习率','改判','预测','softmax','矩阵']) else 1 if any(w in prompt for w in ['为什么','准确','位置','过拟合','角标']) else 2
    return {'mode':('在线不可用 · ' if data.get('online') else '')+'本地教师问题卡','text':cards[lab][idx]}
class Handler(BaseHTTPRequestHandler):
    def send(self,data,mime='application/json; charset=utf-8',status=200):
        b=data if isinstance(data,bytes) else encode(data)
        self.send_response(status)
        self.send_header('Content-Type',mime)
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('Content-Security-Policy',"default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; frame-ancestors 'none'")
        if mime.startswith('text/csv'):self.send_header('Content-Disposition','attachment; filename="DL-Lab.csv"')
        self.send_header('Content-Length',str(len(b)))
        self.end_headers()
        self.wfile.write(b)
    def valid(self):
        return self.headers.get('Host') in (f'localhost:{PORT}',f'127.0.0.1:{PORT}')
    def do_GET(self):
        if not self.valid():return self.send({},status=403)
        path=urlsplit(self.path).path
        assets={'/':'text/html','/ui.js':'text/javascript','/style.css':'text/css','/cnn.json':'application/json'}
        assets.update({'/bright.css':'text/css','/atlas.js':'text/javascript'})
        assets.update({'/motion.js':'text/javascript','/motion.css':'text/css'})
        assets.update({'/vision.js':'text/javascript','/knowledge.js':'text/javascript','/vision.css':'text/css'})
        assets.update({'/resnet.js':'text/javascript','/resnet.css':'text/css'})
        assets.update({'/exchange.js':'text/javascript','/exchange.css':'text/css'})
        if path=='/china.jpg':return self.send((ROOT/'china.jpg').read_bytes(),'image/jpeg')
        if path in assets:return self.send((ROOT/('index.html' if path=='/' else path[1:])).read_bytes(),assets[path]+'; charset=utf-8')
        if path not in ['/data','/export']:return self.send({},status=404)
        with closing(sqlite3.connect(DB)) as db:
            db.row_factory=sqlite3.Row
            state=exchange.info(db)
        if path=='/data':return self.send(dict(n=N,teacher=TEACHER,full=(ROOT/'resnet18-f37072fd.pth').exists(),online=ONLINE,model=MODEL,claims=claims,**state))
        if not TEACHER:return self.send({},status=403)
        rows=state['rows']
        s=io.StringIO()
        w=csv.writer(s)
        w.writerow(['来源','学号','实验','轮次','时间','初判','证据','迁移','评分','批注','运行记录','任务编号','报告编号','学习过程'])
        def safe(x):
            return "'"+x if isinstance(x,str) and x.lstrip().startswith(('=','+','-','@')) else x
        for r in rows:w.writerow(list(map(safe,[r['source'],r['sid'],topics[r['lab']],r['seq'],r['stamp'],r['prediction'],r['evidence'],r['transfer'],r['score'],r['note'],r['snapshot'],r['tid'],r['rid'],r['events']])))
        self.send(s.getvalue().encode('utf-8-sig'),'text/csv; charset=utf-8')
    def do_POST(self):
        if not self.valid() or self.headers.get('Origin')!='http://'+self.headers.get('Host'):return self.send({},status=403)
        if self.path=='/resnet':
            try:
                length=int(self.headers.get('Content-Length','0'))
                if not 0<length<=12*1024*1024:raise ValueError
                if self.headers.get('Content-Type') not in ('image/jpeg','image/png','image/webp'):raise ValueError
                from resnet_model import infer
                result=infer(self.rfile.read(length))
            except ValueError:return self.send({'error':'请使用 12 MB、2400 万像素以内的有效 JPEG、PNG 或 WebP 图片。'},status=400)
            except (ImportError,FileNotFoundError):return self.send({'error':'请使用包含模型的完整版。'},status=503)
            except Exception:return self.send({'error':'本机推理失败，请检查模型环境后重试。'},status=500)
            return self.send(result)
        if self.headers.get('Content-Type')!='application/json':return self.send({},status=403)
        try:
            length=int(self.headers['Content-Length'])
            if not 0<length<=200000:raise ValueError
            d=json.loads(self.rfile.read(length))
            if self.path=='/api-session':return self.send(set_api(d))
            if self.path=='/hint' and d['lab'] in range(3):return self.send(assist(d))
            return self.send({'message':exchange.handle(self.path,DB,d,TEACHER)})
        except (KeyError,ValueError,TypeError,AttributeError,OverflowError,RecursionError,sqlite3.Error,IndexError) as e:
            self.send({'error':str(e) if type(e)==ValueError else '文件格式或字段无效'},status=400)
if __name__=='__main__':
    if '--key' in sys.argv:
        import getpass

        if not KEY:
            KEY=getpass.getpass('DeepSeek API Key (hidden, session only): ').strip()
        if not KEY:sys.exit('No key supplied.')
        ONLINE=True
    init()
    server=ThreadingHTTPServer(('127.0.0.1',PORT),Handler)
    url=f'http://127.0.0.1:{PORT}/'
    print('DL Lab',url,flush=True)
    if '--open' in sys.argv:
        launch=os.startfile if os.name=='nt' else webbrowser.open
        threading.Timer(.6,launch,args=[url]).start()
    server.serve_forever()

