"""Versioned, data-only exchange. One database per local installation."""
import json, re, sqlite3, uuid, datetime
from contextlib import closing

def now():
    return datetime.datetime.now().isoformat(timespec='seconds')

def valid(ok,reason='数据格式错误'):
    if not ok:raise ValueError(reason)

def text(s,n=1800):
    valid(isinstance(s,str) and 0<len(s.strip())<=n and '\x00' not in s,'文本为空或超长')
    return s.strip()

def uid(x):
    valid(type(x)==str and re.fullmatch('[0-9a-f]{32}',x),'编号无效')
    return x

def student(x):
    valid(type(x)==str and re.fullmatch('[0-9]{1,20}',x),'学号应为 1 至 20 位数字')
    return x

def init(db):
    db.executescript("""
    CREATE TABLE IF NOT EXISTS tasks(tid text primary key,lab int,title text,brief text,due text);
    CREATE TABLE IF NOT EXISTS profile(sid text primary key);
    CREATE TABLE IF NOT EXISTS reports(id integer primary key,rid text unique,tid text,sid text,lab int,seq int,
    stamp text,prediction text,snapshot text,evidence text,transfer text,events text,score integer,note text default '',revision int default 0);
    """)
def current(db):
    return db.execute('select sid from profile').fetchone()
def info(db):
    rows=[dict(r,source='课堂提交') for r in db.execute('select * from reports order by id')]
    return dict(sid=(current(db) or [''])[0],tasks=[dict(t) for t in db.execute('select * from tasks order by rowid desc')],rows=rows)
def task(d):
    valid(type(d['lab']) is int and d['lab'] in range(3))
    return (uid(d['tid']),d['lab'],text(d['title'],100),text(d['brief'],1600),text(d['due'],60))
def record(db,d,local):
    tid=uid(d['tid'])
    row=db.execute('select lab from tasks where tid=?',(tid,)).fetchone()
    valid(row and row[0]==d['lab'],'任务未发布或实验不匹配，请在原教师端导入')
    if local:
        valid(current(db),'请先绑定学号')
        sid=current(db)[0]
        seq=1+db.execute('select count(*) from reports where tid=? and sid=?',(tid,sid)).fetchone()[0]
        rid=uuid.uuid4().hex
        stamp=now()
    else:
        sid=student(d['sid']);seq=d['seq'];rid=uid(d['rid']);stamp=text(d['stamp'],32)
        valid(type(seq)==int and 1<=seq<=10000)
        if db.execute('select 1 from reports where rid=?',(rid,)).fetchone():return '重复，已跳过'
    fields=[text(d[k],4000) for k in ['prediction','snapshot','evidence','transfer']]
    valid(len(set(fields[1].splitlines()))>=2,'至少保存两组结果')
    ev=d['events']
    valid(isinstance(ev,list) and len(ev)<=100)
    for e in ev:
        valid(isinstance(e,dict) and set(e)=={'at','kind','value'} and e['kind'] in ('初判','实验','离线提示','在线提示','迁移','提交'))
        text(e['value'],750);text(e['at'],35)
    db.execute('insert into reports(rid,tid,sid,lab,seq,stamp,prediction,snapshot,evidence,transfer,events) values(?,?,?,?,?,?,?,?,?,?,?)',
               (rid,tid,sid,row[0],seq,stamp,*fields,json.dumps(ev,ensure_ascii=False)))
    return '已保存'
def action(path,db,d,teacher):
    valid(isinstance(d,dict))
    if path=='/bind' and not teacher:
        valid(not current(db),'本机已绑定')
        db.execute('insert into profile values(?)',(student(d['sid']),))
    elif path=='/publish' and teacher:
        d['tid']=uuid.uuid4().hex
        db.execute('insert into tasks values(?,?,?,?,?)',task(d))
    elif path=='/submit' and not teacher:return record(db,d,True)
    elif path=='/review' and teacher:
        valid(type(d['score'])==int and 0<=d['score']<=100,'请填写 0 至 100 的整数')
        valid(db.execute('update reports set score=?,note=?,revision=revision+1 where id=?',(d['score'],text(d['note'],1000),d['id'])).rowcount)
    elif path=='/import':
        valid(d['format']=='DL-Lab/2','文件版本不一致')
        kind=d['kind']
        if kind=='report' and teacher:return record(db,d,False)
        valid(not teacher and current(db),'请确认文件类型和学号绑定')
        if kind=='task':
            if not db.execute('insert or ignore into tasks values(?,?,?,?,?)',task(d)).rowcount:return '重复，已跳过'
        elif kind=='feedback':
            valid(student(d['sid'])==current(db)[0],'反馈不属于当前学号')
            valid(type(d['score'])==int and 0<=d['score']<=100 and type(d['revision'])==int and 0<d['revision']<100000)
            r=db.execute('select revision from reports where rid=? and tid=? and sid=?',(uid(d['rid']),uid(d['tid']),d['sid'])).fetchone()
            valid(r,'本机无对应报告')
            if r[0]>=d['revision']:return '重复或旧反馈，已跳过'
            db.execute('update reports set score=?,note=?,revision=? where rid=?',(d['score'],text(d['note'],1000),d['revision'],d['rid']))
        else:raise ValueError('文件类型不匹配')
    else:raise ValueError('当前角色不支持该操作')
    return '已保存'
def handle(path,filename,d,teacher):
    with closing(sqlite3.connect(filename)) as db,db:
        db.row_factory=sqlite3.Row
        db.execute('begin immediate')
        return action(path,db,d,teacher)
