let activeTask=localStorage.getItem('activeTask')||'',messages=[]
function taskForLab(){return D.tasks.find(t=>t.tid===activeTask&&t.lab===lab)}
function logItem(kind,value){return {at:new Date().toISOString(),kind,value}}
function eventLog(kind,value){update({events:[...(draft().events||[]),logItem(kind,value)].slice(-95)})}
function begin(tid){activeTask=tid;localStorage.setItem('activeTask',tid);lab=D.tasks.find(t=>t.tid===tid).lab;go(4)}
function shell(n){
 const teacher=D.teacher
 const links=teacher?[7,0,1,2,3,5]:[7,2,3,4,5,6]
 $('rail').innerHTML='<div class="brand"><span class="mark">DL</span><div><strong>DL Lab</strong><small>深度学习实验教学</small></div></div><div class="section">'+(teacher?'教师工作台':'学生学习空间')+'</div>'+links.map(i=>btn(ic(i===7?1:i)+(titles[i]||'任务中心'),'go('+i+')',i===n?'active':'')).join('')+'<div class="bottom"><b>●　本机运行</b><br>DL Lab　V2.1　'+(D.full?'完整版':'轻量版')+'</div>'
 $('head').innerHTML='<b>深度学习　/　'+(titles[n]||'任务中心')+'</b><div class="spacer"></div>'+tag(teacher?'教师版':sid?'学号 '+sid:'学生版')+(teacher?'<a class="btn" href="/export">导出全班 CSV</a>':'')+btn('任务中心','go(7)','mini')
}
function taskBanner(){
 let t=taskForLab()
 return '<div class="notice"><b>'+esc(t.title)+'</b>　'+esc(t.due)+'\n'+esc(t.brief)+'</div>'
}
function reportContext(r){
 const t=D.tasks.find(t=>t.tid===r.tid)
 return '<p>'+esc(t.title)+'</p><details><summary>学习过程（学生设备记录）</summary>'+JSON.parse(r.events).map(e=>'<p>'+esc(e.at)+'　'+esc(e.kind)+'　'+esc(e.value)+'</p>').join('')+'</details>'
}
function savePacket(kind,id){
 const task=kind==='task',r=task?D.tasks.find(t=>t.tid===id):D.rows.find(s=>s.id===id)
 const fields=task?'tid lab title brief due':kind==='report'?'rid tid lab sid seq stamp prediction snapshot evidence transfer events':'rid sid tid score note revision'
 let packet={format:'DL-Lab/2',kind}
 for(let k of fields.split(' '))packet[k]=k==='events'?JSON.parse(r[k]):r[k]
 const a=document.createElement('a')
 a.download=(task?'任务':r.sid+'_'+(kind==='report'?'作答':'反馈')+'_'+r.seq+'_'+r.rid.slice(0,6))+'_'+r.tid.slice(0,8)+'.dl'+kind+'.json'
 a.href=URL.createObjectURL(new Blob([JSON.stringify(packet)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function downloadButton(r){
 if(D.teacher&&r.score==null)return ''
 return btn(D.teacher?'下载反馈':'下载报告包',"savePacket('"+(D.teacher?'feedback':'report')+"',"+r.id+")",'mini')
}
async function readFiles(input){
 let files=[...input.files];messages=[]
 if(input.webkitdirectory)files=files.filter(f=>f.name.endsWith('.json'))
 const root=$('importLog')
 for(let [i,file] of files.entries()){
   root.textContent='导入 '+(i+1)+' / '+files.length
   try{
     if(file.size>200000)throw Error('文件过大')
     const data=JSON.parse(await file.text())
     messages.push(file.name+'　'+(await post('/import',data)).message)
   }catch(e){messages.push(file.name+'　未导入　'+e.message.slice(0,90))}
 }
 if(!files.length)messages.push('未找到 JSON 文件，请先解压。')
 await load();go(7)
}
async function bindStudent(){
 let val=$('studentNo').value.trim()
 if(!/^\d{1,20}$/.test(val))return notify('请输入 1–20 位数字，保留前导零')
 if(!confirm('确认将此目录绑定至学号 '+val+'？绑定后不能在界面更换。'))return
 try{await post('/bind',{sid:val});await load();go(7)}catch(e){notify(e.message)}
}
function presets(){
 const lab=+$('taskLab').value
 $('taskTitle').value=['多层感知机宽度与泛化能力对照实验','商品分类中的角标偏差与跨渠道泛化检验','自注意力中的因果掩码与信息泄漏检验'][lab]
 $('taskBrief').value=['固定训练轮数、数据与学习率，比较两种隐藏层宽度的损失与验证准确率。','固定训练轮数，分别记录原始和随机角标策略，解释反转图准确率及配对改判率。','保持前四个词不变，比较开关因果掩码时末词变化对前缀输出的影响。'][lab]+' 先独立判断，再保留至少两组结果。说明是否采纳 AI 建议、理由及适用边界，最后独立作答迁移题。'
}
function publishDialog(){
 modal('发布新任务','<label>关联实验</label><select id="taskLab" onchange="presets()">'+options(labs,1)+'</select>' +'<label>任务标题</label><input id="taskTitle" maxlength="100"><label>任务说明与要求</label><textarea id="taskBrief" maxlength="1600"></textarea><label>截止时间或安排</label><input id="due" value="以课程通知为准" maxlength="60"><p>创建后从任务列表下载任务包，经课程作业渠道发布。</p>'+btn('创建任务','publishTask()','fill')+'<p id="pubErr"></p>');presets()
}
async function publishTask(){
 try{await post('/publish',{lab:+$('taskLab').value,title:$('taskTitle').value,brief:$('taskBrief').value,due:$('due').value});$('modal').close();await load();go(7)}catch(e){$('pubErr').textContent=e.message}
}
function showTask(idx){
 let t=D.tasks[idx],items=D.rows.filter(r=>r.tid===t.tid)
 modal(esc(t.title),'<p class="pre">'+esc(t.brief)+'</p><p>'+esc(t.due)+'</p>'+table(items))
}
function exchangeView(){
 if(!D.teacher&&!sid){
 show(title('绑定学号','每位学生单独解压一份。学号用于匹配教师反馈，请勿共用目录。')+box('<label>课程学号</label><input id="studentNo" maxlength="20" placeholder="例如 001"><p>本地保存初判、实验结果、提示次数、操作时间和作答。导出前可在报告中查看，原图和私人对话不会进入报告包。</p>'+btn('确认学号','bindStudent()','fill')));return
 }
 let t=D.teacher
 const file=(name,attr)=>'<label class="packet">'+name+'<input type="file" multiple '+attr+' onchange="readFiles(this)"></label>'
 let actions=(t?btn('＋ 创建任务','publishDialog()','light'):'')+file(t?'批量导入报告':'导入任务或反馈','accept=".json"')+(t?file('选择报告文件夹','webkitdirectory'):'')
 show('<div class="hero"><canvas id="wave"></canvas><small>DL LAB　 /　 深度学习实验</small><h1>'+(t?'教学任务与反馈':'我的实验任务')+'</h1><p>'+(t?'发布任务　→　批量导入　→　批阅并单独返还':'导入任务　→　完成挑战　→　下载并提交报告包')+'</p><div class="wrap">'+actions+'</div></div><div id="importLog">'+(messages.length?'<div class="notice">'+esc(messages.join('\n'))+'</div>':'')+'</div>'+
 '<div class="space">'+row('<h2>任务列表</h2>',tag('本机保存 · 文件交换'))+'</div>'+
 (D.tasks.map((v,i)=>{
 let a=D.rows.filter(r=>r.tid===v.tid),n=new Set(a.map(r=>r.sid)).size
 return box(row(tag(labs[v.lab]),'<small>'+esc(v.due)+'</small>')+'<h2 class="space">'+esc(v.title)+'</h2><p class="pre">'+esc(v.brief)+'</p>'+row('<small>'+n+' 人　'+a.length+' 份报告　'+a.filter(r=>r.score!=null).length+' 份已评</small>','<div class="wrap">'+btn('查看详情','showTask('+i+')','mini')+(t?btn('下载任务包',"savePacket('task','"+v.tid+"')",'fill'):btn('进入任务',"begin('"+v.tid+"')",'fill'))+'</div>'),'space')
 }).join('')||'<div class="notice">'+(t?'尚无任务。请先创建任务，再下载并发布。':'请选择教师下发的 .dltask.json 文件。')+'</div>')+
 box(row('<h2>'+(t?'作答与批阅':'报告与反馈')+'</h2>',t?btn('前往批改 →','go(1)','fill'):'')+'<p>'+(t?'用作答记录核对学号、评分并批注，再将反馈包单独返给相应学生。':'下载报告包后仍须提交至指定课程渠道。收到反馈包后用上方按钮导入。')+'</p>'+table([...D.rows].reverse().slice(0,10)),'space'))
 art()
}
