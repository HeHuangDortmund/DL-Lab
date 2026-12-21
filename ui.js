const $=id=>document.getElementById(id), esc=s=>String(s??'').replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';'),pad=n=>('00'+n).slice(-3)
const icons=['M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z','M5 3h14v18H5z M9 8h6M9 12h6M9 16h3','M12 7v5M5 16v-4h14v4M9 3h6v4H9zM2 16h6v5H2zM16 16h6v5h-6z','M8 3h8M10 3v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M7 15h10','M12 2l9 4v6q-1 7-9 10Q4 19 3 12V6z M8 12l3 3 5-6','M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z M20 2v4m-2-2h4','M3 21V4M3 21h18M7 17v-5m5 5V5m5 12V9','M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5','M3 12h17m-6-6 6 6-6 6','M15 21v-2a6 5 0 0 0-12 0v2M9 4a4 4 0 1 0 .1 0M17 5q6 3 0 7m1 3q4 1 4 6']
const ic=i=>'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[i]+'"/></svg>'
const labs=['多层感知机','商品角标','Transformer'],colors=['#315fe9','#507ddd','#9662ce'],titles=['学情总览','作答记录','知识图谱','交互实验室','AI 验证挑战','智能助教','学习档案']
let D,C,route=0,sid='',source='课堂提交',lab=0,filter=-1,keyword='',page=0,concept=5,online=false
const mean=xs=>xs.length?xs.reduce((a,b)=>a+b,0)/xs.length:0,avg=xs=>xs.length?mean(xs).toFixed(1):'—',selected=()=>D.rows.filter(r=>r.source===source),mine=()=>D.rows.filter(r=>r.sid===sid)
const options=(xs,val)=>xs.map((x,i)=>'<option value="'+i+'" '+(val==i?'selected':'')+'>'+x+'</option>').join('')
const btn=(label,act,cls='')=>`<button class="${cls}" onclick="${act}">${label}</button>`,tag=(s,c='')=>`<span class="tag ${c}">${s}</span>`
const box=(s,c='')=>`<div class="card ${c}">${s}</div>`,row=(a,b)=>`<div class="wrap between">${a}${b}</div>`,title=(a,b)=>`<h1>${a}</h1><p>${b}</p>`
const metric=(a,n,u,i)=>`<div class="metric">${row('<span class="dim">'+a+'</span>','<span class="icon">'+ic(i)+'</span>')}<strong>${n}</strong><small>${u}</small></div>`
const show=s=>$('page').innerHTML=s
function notify(s){$('toast').textContent=s;setTimeout(()=>$('toast').textContent='',2600)}
function modal(t,body){$('modal').innerHTML=row('<h2>'+t+'</h2>',btn('✕',"$('modal').close()",'ghost'))+body;$('modal').showModal()}
async function post(path,data){let res=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const payload=await res.json();if(!res.ok)throw Error(payload.error);return payload}
async function load(){D=await (await fetch('/data')).json();sid=D.teacher?'教师':D.sid}
function go(n){ stopMotion();detachNet();if(uploadOwner!==sid)upload=null;
 route=n;window.scrollTo(0,0)
 if(D.teacher&&[4,6].includes(n)){n=7;route=7}
 if(!D.teacher&&n<2){route=7;n=7}
 if(!D.teacher&&n===4&&!taskForLab()){route=7;n=7}
 shell(n)
 ;[home,records,graph,studio,challenge,assistant,profile,exchangeView][n]()
}
function art(){
 const c=$('wave'),ctx=c.getContext('2d');c.width=1200;c.height=420
 for(let i=0;i<56;i++){
   ctx.beginPath()
   for(let j=0;j<=125;j++){
    let x=j*10,y=220+Math.sin(x/170+i*.048)*116+Math.cos(x/91+i*.03)*34+(i-28)*3.7
    ctx.lineTo(x,y)
    if(j%3===0&&i%3===0){ctx.fillStyle='rgba(255,255,255,.74)';ctx.fillRect(x-2,y-2,4,4)}
   }
   ctx.strokeStyle='rgba(193,225,255,'+(.19+.17*Math.cos(i/5))+')';ctx.lineWidth=1.4;ctx.stroke()
 }
}
function chart(rows){
 let count=Math.max(4,...rows.map(r=>r.seq)),x=k=>48+(k-1)*460/(count-1),y=v=>202-v*1.8
 let s=[0,25,50,75,100].map(v=>`<text x="12" y="${y(v)+4}">${v}</text><path stroke="#e4ecf0" stroke-dasharray="4 4" d="M45 ${y(v)}h480"/>`).join('')
 for(let k=1;k<=count;k++)s+='<text y="228" text-anchor="middle" x="'+x(k)+'">第 '+k+' 轮</text>'
 labs.forEach((l,i)=>{
 let pts=[],circles=''
 for(let k=1;k<=count;k++){
 let a=rows.filter(r=>r.seq===k&&r.lab===i&&r.score!=null).map(r=>r.score)
 if(!a.length)continue
 let v=mean(a);pts.push(x(k)+','+y(v))
 circles+=`<circle cx="${x(k)}" cy="${y(v)}" r="5" stroke="white" stroke-width="2" fill="${colors[i]}"><title>${l} · ${a.length} 人 · ${avg(a)} 分</title></circle>`
 }
 s+='<polyline points="'+pts.join(' ')+'" stroke="'+colors[i]+'" fill="none" stroke-width="3"/>'+circles
 })
 return '<svg class="chart" viewBox="0 0 554 240" fill="#708599" font-size="12">'+s+'</svg>'
}
function home(){
 const rows=selected(),scores=rows.filter(r=>r.score!=null).map(r=>r.score),n=new Set(rows.map(r=>r.sid)).size
 let dist=[[85,100],[70,84],[60,69],[0,59]].map(([lo,hi],i)=>{
 let v=scores.filter(s=>s>=lo&&s<=hi).length
 return row('<span>'+lo+' – '+hi+' 分</span>','<b>'+v+' 次</b>')+'<div class="bar"><i style="width:'+100*v/(scores.length||1)+'%;background:'+['#3968f9','#507ddd','#91b4dc','#e9af61'][i]+'"></i></div>'}).join('')
 show(`<div class="hero"><canvas id="wave"></canvas><small>DEEP LEARNING　 /　2024 级</small><h1>深度学习 · 教学工作台</h1><p>数据科学与大数据技术　 /　理论 32 学时　实验 16 学时</p>${btn('进入交互实验室　'+ic(8),'go(3)','light')}　${btn('查看作答记录','go(1)')}</div>
 <div class="four">${metric('参与学生',n+' <small>/ '+D.n+' 人</small>','按学号去重 · 计划班额 '+D.n,9)}${metric('累计作答',rows.length,'全部实验 · 含多轮提交',1)}${metric('平均得分',avg(scores),scores.length+' 条已评分记录',6)}${metric('人均作答',n?(rows.length/n).toFixed(1):'—','按参与学生计算 · 次',3)}</div>
 <div class="two">${box(row('<h2>各轮作答均分</h2>',tag(source,source==='示例班级'?'warn':''))+'<div class="wrap space">'+labs.map((l,i)=>'<small><span style="color:'+colors[i]+'">●</span> '+l+'</small>').join('')+'</div>'+chart(rows)+'<small>按轮次统计已评分作答，各轮参与人数可能不同。</small>')}${box(row('<h2>成绩分布</h2>',tag('按作答次数','muted'))+'<div style="margin-top:26px">'+dist+'</div><small>'+(source==='示例班级'?'':'未评分作答不计入分布。')+'</small>')}</div>
 ${box(row('<h2>实验概览</h2>',btn('全部记录 →','go(1)','ghost'))+labs.map((l,i)=>{let a=rows.filter(r=>r.lab===i);return '<div class="lines">'+row('<b>'+l+'</b>','<span>'+a.length+' 次作答　'+avg(a.filter(r=>r.score!=null).map(r=>r.score))+' 分</span>'+btn('查看明细','filter='+i+';keyword=\'\';page=0;go(1)','mini'))+'</div>'}).join(''),'space')}`)
 art()
}
function records(){
 show(title('作答记录','按学号查看多次提交。仅含已导入的报告，评分后可下载反馈。')+box(`<div class="wrap"><input id="search" placeholder="搜索学号" style="width:155px" maxlength="3" oninput="keyword=this.value;page=0;showReports()"><select onchange="filter=+this.value;page=0;showReports()"><option value="-1">全部实验</option>${options(labs,filter)}</select>${tag(source)}<div class="spacer"></div>${btn('刷新','load().then(showReports)','mini')}</div><div id="list"></div>`))
 $('search').value=keyword;showReports()
}
function showReports(){
 let a=selected().filter(r=>(filter<0||r.lab===filter)&&r.sid.includes(keyword)).reverse(),pages=Math.max(1,Math.ceil(a.length/10));page=Math.max(0,Math.min(page,pages-1))
 $('list').innerHTML=table(a.slice(page*10,page*10+10))+row('<small>共 '+a.length+' 条</small>',btn('上一页','page--;showReports()','mini')+(page+1)+' / '+pages+btn('下一页','page++;showReports()','mini'))
}
function table(a){return '<div class="scroll space"><table><tr><th>学号</th><th>实验</th><th>轮次</th><th>来源</th><th>得分</th><th>报告</th></tr>'+a.map(r=>`<tr><td class="num">${r.sid}</td><td>${labs[r.lab]}</td><td>第 ${r.seq} 轮</td><td>${tag(r.source,r.source==='示例班级'?'warn':'')}</td><td>${r.score??'待评'}</td><td>${btn('查看 →','detail('+r.id+')','ghost')+downloadButton(r)}</td></tr>`).join('')+'</table></div><p>'+(a.length?'':'暂无记录，可进入 AI 验证挑战提交一份报告。')+'</p>'}
function detail(id){
 const r=D.rows.find(x=>x.id===id)
 modal(r.sid+' · '+labs[r.lab]+' / 第 '+r.seq+' 轮',reportContext(r)+tag(r.source)+'　'+esc(r.stamp)+'　'+(r.score??'待评')+' 分'+[['初始判断',r.prediction],['实验记录',r.snapshot],['验证与结论',r.evidence],['独立迁移',r.transfer],['教师反馈',r.note]].filter(x=>x[1]).map(([k,v])=>'<h3 class="space">'+k+'</h3><p class="pre">'+esc(v)+'</p>').join('')+(D.teacher&&route===1&&r.source==='课堂提交'?`<label>教师评分（0–100）</label><input type="number" id="grade" min="0" max="100" value="${r.score??''}"><label>批注</label><textarea id="note">${esc(r.note)}</textarea>${btn('保存评价','review('+id+')','fill')}`:''))
}
async function review(id){
 if(!$('grade').value||!$('grade').checkValidity())return $('grade').reportValidity()||$('grade').focus()
 if(!$('note').value.trim())return $('note').focus();await post('/review',{id,score:+$('grade').value,note:$('note').value});$('modal').close();await load();showReports();notify('已保存教师评价')
}
const concepts=[
['1','引言','训练与推断','为什么模型需要独立测试集？',[],1],
['2','预备知识','张量与自动微分','两次反向传播之间不清零，梯度会怎样？',[0],0],
['3','线性神经网络','Softmax 分类','为什么要按行归一化？',[1],0],
['4','多层感知机','非线性与泛化','去掉所有非线性激活之后，多层线性网络还能表达 XOR 吗？',[2],0],
['5','深度学习计算','参数与模块','如何检查每一层输入和输出的维度？',[3],0],
['6','卷积神经网络','卷积与池化','分类器学到的是商品轮廓，还是拍摄模板？',[3,4],1],
['7','现代卷积网络','残差连接','为什么需要恒等映射？',[5],1],
['8','循环神经网络','隐藏状态','打乱输入顺序会怎样？',[3],2],
['9','现代循环网络','门控与编码器','如何控制历史信息的保留？',[7],2],
['10','注意力机制','Transformer','为什么位置编码无法代替因果掩码？',[2,8],2],
['13','计算机视觉','迁移学习','模型在新渠道上需要重新验证什么？',[6],1],
['15','自然语言处理','文本分类','双向分类和自回归生成需要相同的掩码吗？',[9],2]]
let mode=0,epoch=3,sample=0,masked=true,suffix=0,dir=0,hidden=8,rate=.3,rounds=150,snapshot='',runs=[]
function tabs(dest){if(dest===4)return taskBanner();return '<div class="wrap space">'+labs.map((l,i)=>btn('0'+(i+1)+'　'+(i===1&&dest===3?'CNN 卷积网络':l),'lab='+i+';go('+dest+')',lab===i?'fill':'')).join('')+'</div>'}
function studio(){
 show(title('交互实验室','自由探索。请从任务中心进入作业，在验证阶段保存实验结果。')+tabs(3)+'<div id="labbox"></div><div class="wrap space">'+btn('返回任务中心','go(7)','fill')+btn('向助教提问','askExperiment()')+'</div>')
 renderLab()
}
function renderLab(){[mlp,vision,attention][lab]()}
function select(label,items,v,action){return '<label>'+label+'</label><select style="width:100%" onchange="'+action+'">'+options(items,v)+'</select>'}
function cnn(){
 let result=C[['old','random','blank'][mode]+epoch],names=['原始关联','随机角标','遮盖角标']
 let acc=x=>(x.filter((v,i)=>v===i%2).length/3).toFixed(1),change=(result.old.filter((v,i)=>v!==result.flip[i]).length/3).toFixed(1)
 let imgs=['old','flip','blank'].map((m,i)=>`<div style="text-align:center"><img alt="商品样本" class="thumb" src="data:image/png;base64,${C.images[m][sample]}"><br>${['原图','反转','遮盖'][i]}<br>${tag(['T 恤','手提包'][result[m][sample]],result[m][sample]===sample%2?'':'warn')}</div>`).join('')
 snapshot=names[mode]+'训练 '+epoch+' 轮，原图 / 反转 / 遮盖准确率 '+[result.old,result.flip,result.blank].map(x=>acc(x)+'%').join(' / ')+'，配对改判率 '+change+'%。'
 ;($('visionContent')||$('labbox')).innerHTML='<div class="two">'+box(row('<h2>同一商品，三种角标</h2>',tag('PyTorch 预计算'))+'<p>合成验证集 300 张 · 样本 '+(sample+1)+' / 12 · 真值 '+['T 恤','手提包'][sample%2]+'</p><div class="dark wrap between">'+imgs+'</div><div class="space">'+row(btn('← 上一张','sample=(sample+11)%12;cnn()'),btn('下一张 →','sample=(sample+1)%12;cnn()'))+'</div><p class="space">固定商品像素，仅改变左上角 6 × 6 区域。三种训练策略使用相同初始化和样本。</p><div class="stats3">'+['old','flip','blank'].map((m,i)=>'<div><small>'+['原图','反转','遮盖'][i]+'准确率</small><strong>'+acc(result[m])+'%</strong><div class="bar"><i style="width:'+acc(result[m])+'%;background:'+colors[i]+'"></i></div></div>').join('')+'</div>')+box('<h2>对照设置</h2>'+select('训练集角标',names,mode,'mode=+this.value;cnn()')+select('训练轮次',['1 epoch','2 epochs','3 epochs'],epoch-1,'epoch=+this.value+1;cnn()')+'<div class="notice">'+snapshot+'</div><small>配对改判率指原图与反转图预测类别不同的比例。</small>')+'</div>'
}
function key(){return 'v2-'+sid+'-'+taskForLab()?.tid+'-'+lab}
function draft(){return JSON.parse(localStorage.getItem(key())||'{"step":0,"runs":[]}')}
function update(x){localStorage.setItem(key(),JSON.stringify({...draft(),...x}))}
function capture(){
 let d=draft()
 if(!d.step){update({preview:snapshot});return}
 if(d.step>1)return
 if(!d.runs.includes(snapshot)){update({runs:d.runs.concat(snapshot).slice(-5)});eventLog('实验',snapshot)}
}
const trans=['从圆环换到螺旋数据，怎样判断增加神经元是否有益？','新商家更换了摄影背景，如何评估上线风险？','文本分类和自回归生成任务，是否应使用同一种掩码？']
function challenge(){stopMotion();if(!taskForLab())return go(7);
 let d=draft()
 show(title('AI 验证挑战','独立预测，实验核验，最后在新问题上检验理解。草稿按学号和实验保存在本机。')+tabs(4)+'<div class="wrap space">'+['01　个人初判','02　实验验证','03　独立迁移'].map((s,i)=>tag(s,d.step===i?'':'muted')).join('')+'</div>'+box(
 d.step===0?'<h2>'+labs[lab]+' · 你同意这个建议吗？</h2><div class="notice">教师预设的 AI 建议　'+D.claims[lab]+'</div><label>写出你的判断、理由，以及什么证据会改变你的判断。</label><textarea id="prediction" oninput="update({prediction:this.value})">'+esc(d.prediction)+'</textarea>'+btn('锁定初判，开始实验 →','lock()','fill'):
 d.step===1?'<b>我的初判</b><p class="pre">'+esc(d.prediction)+'</p><div id="labbox"></div><div class="wrap space">'+btn('＋ 保存当前结果','capture();challenge()','fill')+btn('向助教提问','askExperiment()')+'</div><div class="notice">'+esc(d.runs.join('\n')||'请记录至少两个不同配置的结果，最多保存最近五条。')+'</div><label>依据实验结果，说明你采纳、修正或拒绝建议的理由。</label><textarea id="evidence" oninput="update({evidence:this.value})">'+esc(d.evidence)+'</textarea>'+btn('确认实验并进入迁移题 →','migrate()','fill'):
 '<h2>'+trans[lab]+'</h2><p>请独立写出对照方案、评估指标和结论边界。</p><textarea id="transfer" oninput="update({transfer:this.value})">'+esc(d.transfer)+'</textarea>'+btn('提交课堂报告','submitReport(this)','fill'),'space')+'<div class="space">'+btn('放弃本题草稿','discard()','ghost')+'</div>')
 if(d.step===1)renderLab()
}
function discard(){if(confirm('清除当前学号本题草稿？已提交记录不受影响。')){localStorage.removeItem(key());challenge()}}
function lock(){let prediction=$('prediction').value.trim();if(!prediction)return notify('请先填写你的判断');let d=draft();update({prediction,step:1,runs:[]});eventLog('初判','已锁定判断');challenge()}
function migrate(){let evidence=$('evidence').value.trim();if(draft().runs.length<2||!evidence)return notify('请记录两组不同结果，并写出验证结论');update({evidence,step:2});eventLog('迁移','开始独立作答');challenge()}
async function submitReport(b){
 let d=draft(),k=key(),transfer=$('transfer').value.trim()
 if(!transfer)return notify('请先完成迁移题')
 b.disabled=true
 try{await post('/submit',{tid:taskForLab().tid,events:[...(d.events||[]),logItem('提交','本机保存')],sid,lab,prediction:d.prediction,evidence:d.evidence,transfer,snapshot:d.runs.join('\n')});localStorage.removeItem(k);await load();source='课堂提交';keyword=sid;filter=lab;page=0;go(7);notify('已在本机保存，请下载报告包并交给教师')}catch(e){notify(e.message);b.disabled=false}
}
let query='',last=''
async function ask(b){
 b.disabled=true;let target=$('reply');const requested=!!$('cloud')?.checked;if($('cloud'))$('cloud').checked=false;target.innerHTML='正在获取提示…'
 try{let r=await post('/hint',{lab,question:$('query').value,online:requested});if(taskForLab()&&draft().step===1)eventLog(r.mode.startsWith('DeepSeek')?'在线提示':'离线提示',r.mode);target.innerHTML='<div class="notice">'+esc(r.mode)+'\n'+esc(r.text)+'</div>'}catch{target.textContent='请检查问题内容和本地连接。'}finally{b.disabled=false}
}
function profile(){
 let a=mine().reverse(),auth=a.filter(r=>r.source==='课堂提交')
 show(title('学号 '+sid+' · 学习档案','当前课堂提交单独计分，点击报告查看教师批注。')+'<div class="three">'+labs.map((l,i)=>{let x=auth.filter(r=>r.lab===i);return box(tag('实验 0'+(i+1))+'<h2 class="space">'+l+'</h2><p>课堂提交 '+x.length+' 次　已评均分 '+avg(x.filter(r=>r.score!=null).map(r=>r.score))+'</p>'+btn('进入挑战 →','lab='+i+';go(4)','ghost'))}).join('')+'</div>'+box('<h2>个人作答历史</h2>'+table(a),'space'))
}
Promise.all([load(),fetch('/cnn.json').then(r=>r.json())]).then(([,c])=>{C=c;if(location.hash==='#resnet'){lab=1;cnnPage=2;go(3)}else go(7)}).catch(e=>{$('page').textContent='加载失败，请检查本地服务。'+e.message})
function network(w,bias){
 const points=[2,w.length,1].map((n,i)=>Array.from({length:n},(_,j)=>[50+i*146,100+(j-(n-1)/2)*Math.min(70,165/n)]))
 let lines='',dots=''
 points.forEach((a,i)=>a.forEach(([x,y],j)=>{
 dots+='<circle cx="'+x+'" cy="'+y+'" r="'+(i===1?4:8)+'" fill="'+['#456fae','#395ff0','#d98b35'][i]+'"/>'
 if(i<2)points[i+1].forEach(([u,v],k)=>{
 let value=i===0?w[k][j]:w[j][3]
 lines+='<line x1="'+x+'" x2="'+u+'" y1="'+y+'" y2="'+v+'" stroke="'+(value>0?'#3366f4':'#df9734')+'" opacity=".58" stroke-width="'+Math.min(.65+Math.abs(value),3)+'"/>'
 })
 }))
 return '<svg class="chart" viewBox="0 0 390 207">'+lines+dots+'</svg><small>连接权重 · 蓝色为正，橙色为负，线宽表示绝对值</small>'
}



function askExperiment(){query=snapshot+' 请根据本次观察，提示我如何设计下一组对照实验。';go(5)}



