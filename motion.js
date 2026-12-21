// Shared clock for deterministic playback and frame seeking.
let timer=null, frame=0, limit=0, drawFrame, interval, speed=1
function stopMotion(){
 clearInterval(timer);timer=null;document.body.classList.remove('playing')
 if($('play'))$('play').textContent=frame===limit?'↻ 重播':'▶ 播放'
}
function jump(n){
 frame=Math.max(0,Math.min(limit,n))
 $('seek').value=frame
 drawFrame(frame)
 if(frame===limit||!timer)stopMotion()
}
function play(){
 if(timer)return stopMotion()
 if(frame===limit)jump(0)
 $('play').textContent='Ⅱ 暂停'
 timer=setInterval(()=>jump(frame+1),interval/speed)
}
function controls(max,delay,draw){
 stopMotion();limit=max;drawFrame=draw;interval=delay;speed=1
 $('deck').innerHTML=`<button id="play" class="fill" onclick="play()">▶ 播放</button>${btn('回到起点','stopMotion();jump(0)','mini')}${btn('上一步','stopMotion();jump(frame-1)','mini')}${btn('下一步','stopMotion();jump(frame+1)','mini')}<input aria-label="播放进度" type="range" min="0" max="${max}" value="0" id="seek" oninput="stopMotion();jump(+this.value)"><b id="clock"></b><select aria-label="播放倍速" onchange="speed=+this.value;if(timer){stopMotion();play()}"><option value=".5">0.5×</option><option value="1" selected>1×</option><option value="2">2×</option></select>`
 jump(0)
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&route===3)play()
}
const pick=(label,items,i,action)=>'<label>'+label+'<select onchange="'+action+'">'+options(items,i)+'</select></label>'
function scene(heading,desc,picks,content){
 let sceneNode=$('labbox').querySelector('.scene')
 if(!sceneNode){
   sceneNode=document.createElement('section')
   sceneNode.className='scene'
   ;($('visionContent')||$('labbox')).replaceChildren(sceneNode)
 }
 sceneNode.innerHTML=`<div class="wrap between"><div><h2>${heading}</h2><small>${desc}</small></div><div class="wrap picks">${picks}<button class="mini" onclick="document.fullscreenElement?document.exitFullscreen():this.closest('section').requestFullscreen()">⛶ 投屏全屏</button></div></div><div class="deck" id="deck"></div>${content}`
}
function mlp(){
 let seed=423
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)*2-1
 const data=Array.from({length:240},()=>{let x=rnd(),y=rnd();return [x,y,+(x*x+y*y<.58)]})
 const weights=Array.from({length:hidden},()=>[rnd(),rnd(),rnd(),rnd()])
 const predict=({w,b},x,y,h=[])=>{
   let t=b
   for(let j=0;j<w.length;j++){
     const v=w[j];h[j]=Math.tanh(v[0]*x+v[1]*y+v[2]);t+=h[j]*v[3]
   }
   return 1/(1+Math.exp(-t))
 }
 // Each frame uses a single weight snapshot for all displayed values.
 const frames=[]
 function evaluate(w,b){
   let l=0,count=0,val=0
   const state={w,b}
   data.forEach(([x,y,z],i)=>{
     const p=predict(state,x,y),ok=+(+(p>.5)===z)
     if(i<180){count+=ok;l-=Math.log(Math.max(1e-12,z?p:1-p))}else val+=ok
   })
   frames.push({...state,loss:l/180,train:100*count/180,test:100*val/60})
 }
 evaluate(weights,0)
 function train(){
   const state=frames.at(-1),g=state.w.map(()=>[0,0,0,0]),h=[]
   let db=0
   for(let i=0;i<180;i++){
     const [x,y,z]=data[i],d=predict(state,x,y,h)-z
     db+=d
     for(let j=0;j<hidden;j++){
       const a=g[j],u=d*state.w[j][3]*(1-h[j]*h[j])
       a[0]+=x*u;a[1]+=y*u;a[2]+=u;a[3]+=h[j]*d
     }
   }
   evaluate(state.w.map((v,j)=>v.map((x,k)=>x-rate*g[j][k]/180)),state.b-rate*db/180)
 }
 scene('多层感知机 · 学会区分圆环','二分类　/　全批量梯度下降　/　固定随机种子 423',
 pick('神经元',[2,4,8,16],[2,4,8,16].indexOf(hidden),'hidden=[2,4,8,16][this.value];mlp()')+
 pick('学习率',[.03,.3,1],[.03,.3,1].indexOf(rate),'rate=[.03,.3,1][this.value];mlp()')+
 pick('轮数',[10,50,150,500],[10,50,150,500].indexOf(rounds),'rounds=[10,50,150,500][this.value];mlp()'),
 `<div id="numbers" class="readouts"></div><div class="panels">
 <div class="viz"><h3>分类决策边界</h3><canvas id="net" width="400" height="320"></canvas><small>点为真值 · 背景为预测 · 白环为误判</small></div>
 <div class="viz"><h3>连接权重　<span class="dim">2 → ${hidden} → 1</span></h3><div id="weights"></div></div>
 <div class="viz"><h3>训练损失 · BCE</h3><div id="curve"></div><small>横轴为训练轮次，纵轴为平均交叉熵</small></div></div><div class="explain" id="coach"></div>`)
 const ctx=$('net').getContext('2d'),h=[]
 controls(rounds,95,k=>{
   while(frames.length<=k)train()
   const s=frames[k]
   $('clock').textContent='Epoch '+k+' / '+rounds
   $('numbers').innerHTML=[['训练损失',s.loss.toFixed(4)],['训练准确率',s.train.toFixed(1)+'%'],['验证准确率',s.test.toFixed(1)+'%'],['可训练参数',hidden*4+1]].map(([n,v])=>'<div>'+n+'<b>'+v+'</b></div>').join('')
   for(let x=0;x<400;x+=4)for(let y=0;y<320;y+=4){
     const p=predict(s,(x-200)/154,(y-160)/154,h)
     ctx.fillStyle=p>.5?'#c4dcff':'#ffdeba';ctx.fillRect(x,y,4,4)
   }
   for(let [x,y,z] of data){
     ctx.beginPath();ctx.arc(200+x*154,160+y*154,3.7,0,7)
     ctx.fillStyle=z?'#386ae5':'#db7422';ctx.fill()
     if(+(predict(s,x,y,h)>.5)!==z){ctx.strokeStyle='white';ctx.lineWidth=1.5;ctx.stroke()}
   }
   $('weights').innerHTML=network(s.w,s.b)
   const trace=frames.slice(0,k+1),top=Math.ceil(Math.max(...trace.map(f=>f.loss))*10)/10
   const X=i=>35+260*i/rounds,Y=v=>190-170*v/top
   $('curve').innerHTML=`<svg viewBox="0 0 310 220" class="chart" font-size="11" fill="#65788f">${[0,.5,1].map(f=>'<text x="1" y="'+(Y(top*f)+4)+'">'+(top*f).toFixed(2)+'</text><path stroke="#d8e3eb" stroke-dasharray="4 4" d="M35 '+Y(top*f)+'H295"/>').join('')}<polyline fill="none" stroke="#396eff" stroke-width="3" points="${trace.map((f,i)=>X(i)+','+Y(f.loss)).join(' ')}"/><circle r="5" cx="${X(k)}" cy="${Y(s.loss)}" fill="#315fec"/><text x="35" y="210">0</text><text x="275" y="210">${rounds}</text></svg>`
   $('coach').textContent=k===0?'初始权重随机生成。先预测哪些点会被分错，再点击下一步。':k<rounds?'每轮用 180 个样本计算梯度并更新权重。观察边界移动时，60 个验证样本的准确率是否同步提高。':'回拖进度条，找出损失下降但验证准确率没有提高的阶段。'
   snapshot='隐藏层 '+hidden+'，学习率 '+rate+'，第 '+k+' 轮，损失 '+s.loss.toFixed(4)+'，训练准确率 '+s.train.toFixed(1)+'%，验证准确率 '+s.test.toFixed(1)+'%。'
 })
}
let focusToken=2
function attention(){
 const tokens=['我','在','学习','深度','学习'],alt=['网络','模型','算法'][suffix]
 const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0)
 const project=(x,m)=>m.map(v=>dot(x,v))
 const pattern=[[1,0,.4,0],[0,1,0,.2],[.3,0,1,0],[0,.2,0,1]]
 function calc(ts){
   const X=ts.map((w,i)=>Array.from({length:4},(_,j)=>Math.sin(w.charCodeAt(0)*(j+1))+Math.cos((i+1)*(j+1)*.65)*.45))
   const Q=X.map(x=>project(x,pattern)),K=X.map(x=>project(x,pattern.slice().reverse())),V=X.map(x=>x.slice(1).concat(x[0]))
   const scores=Q.map(q=>K.map(k=>dot(q,k)/2))
   const M=scores.map((r,i)=>r.map((v,j)=>masked&&(dir===0?j>i:j<i)?-Infinity:v))
   const A=M.map(r=>{const ex=r.map(v=>Math.exp(v-Math.max(...r)));return ex.map(v=>v/ex.reduce((a,b)=>a+b))})
   const Y=A.map(a=>a.map((v,i)=>V[i].map(x=>v*x)).reduce((u,v)=>u.map((x,i)=>x+v[i])))
   return {X,Q,K,V,scores,M,A,Y}
 }
 const a=calc(tokens),b=calc([...tokens.slice(0,4),alt])
 const diff=a.Y.map((v,i)=>Math.max(...v.map((x,j)=>Math.abs(x-b.Y[i][j]))))
 const delta=Math.max(...diff.slice(0,4)),modes=['关闭掩码','正确因果掩码','反向掩码']
 snapshot=modes[masked?dir+1:0]+'，末词替换为“'+alt+'”，前四个位置输出最大绝对差 '+delta.toFixed(6)
 const steps=['输入向量','Q / K / V','缩放点积','掩码','Softmax','加权求和','后缀验证']
 const rules=['X = 词向量 + 位置特征','Q = XWq　K = XWk　V = XWv','S = QKᵀ / √4','S′ = S + M','A = softmax(S′)','Y = AV','Δ = max |Y − Y′|']
 const notes=['同一个“学习”在两个位置，与位置特征相加后表示不同。','对 X 作三次固定线性变换。Q 发出查询，K 参与匹配，V 提供内容。','将选中词的 Q 与每个 K 点乘，再除以 2。得分可以是负数。',masked?(dir?'反向掩码挡住过去，仍可能看到未来。':'未来位置被设为负无穷，归一化后对应权重为零。'):'当前没有屏蔽，所有位置均参与归一化。','按行归一化。每条线表示当前词分给该位置的权重，越粗权重越大。','用这一行的权重对五个 V 向量加权求和，得到当前词的四维输出。','固定前四个词，只改最后一个。正确因果掩码下前四个输出不变。单个样本的零差异不能证明任何输入都安全。']
 scene('Transformer · 自注意力如何传递信息','单头注意力教学算例　/　5 个词元　/　4 维向量',
 pick('可见范围',modes,masked?dir+1:0,'masked=+this.value>0;dir=Math.max(0,+this.value-1);attention()')+
 pick('替换末词',['网络','模型','算法'],suffix,'suffix=+this.value;attention()'),
 '<div id="steps" class="wrap"></div><div class="attgrid"><div class="viz" id="matrix"></div><div class="viz" id="flow"></div></div><div id="coach" class="explain"></div>')
 const vec=r=>r.map(v=>v===-Infinity?'−∞':v.toFixed(2)).join('　')
 controls(6,2400,k=>{
   const f=focusToken,mat=[a.X,a.Q,a.scores,a.M,a.A,a.Y,b.Y][k],labels=mat[0].length===4?['1','2','3','4']:tokens
   $('clock').textContent='步骤 '+(k+1)+' / 7'
   $('steps').innerHTML=steps.map((s,i)=>btn((i+1)+' '+s,'stopMotion();jump('+i+')','mini '+(i===k?'selected':''))).join('')
   $('matrix').innerHTML='<h3>'+rules[k]+'</h3><small>点击任意行选择查询词 · '+['输入 X','查询 Q','原始分数','屏蔽后分数','注意力权重','原序列输出','替换后输出'][k]+'</small><div class="matrix" style="grid-template-columns:repeat('+(labels.length+1)+',1fr)"><div></div>'+labels.map(x=>'<div>'+x+'</div>').join('')+mat.map((r,i)=>[k===6&&i===4?alt:tokens[i],...r].map((v,j)=>{
     let strength=Number.isFinite(v)?Math.min(1,Math.abs(v)/(k===4?1:2)):0
     let bg=!j?'#f1f6fa':v===-Infinity?'#e2e8ee':'rgba('+(v<0?'236,150,67':'85,143,255')+','+(.08+.75*strength)+')'
     return '<button onclick="focusToken='+i+';stopMotion();jump(frame)" style="background:'+bg+';box-shadow:'+(i===f?'inset 0 -3px #315fec':'none')+'">'+(!j?v:v===-Infinity?'−∞':v.toFixed(2))+'</button>'
   }).join('')).join('')+'</div>'
   let flow=''
   if(k<2)flow=(k?[a.Q,a.K,a.V]:[a.X]).map((v,i)=>'<div class="vector">'+(k?'QKV'[i]:'X')+'　'+vec(v[f])+'</div>').join('')
   else if(k===6)flow='<p>末词　学习 → '+alt+'</p>'+diff.map((d,i)=>'<div class="delta"><span>'+tokens[i]+'</span><i style="width:'+Math.min(60,d*100)+'%"></i>'+d.toFixed(6)+'</div>').join('')+'<b>前缀最大差值　'+delta.toFixed(6)+'</b>'
   else{
     let values=(k===2?a.scores:k===3?a.M:a.A)[f]
     flow='<svg class="chart" viewBox="0 0 400 205"><text x="200" y="25" text-anchor="middle">'+tokens[f]+' · Q'+(f+1)+'</text>'+values.map((v,j)=>{
       let x=40+80*j
       return (Number.isFinite(v)&&(k<4||v>0)?'<path class="thread" d="M200 40 Q200 90 '+x+' 136" fill="none" stroke="'+(v<0?'#da8a44':'#3e73ff')+'" stroke-width="'+(1+Math.abs(v)*(k>=4?10:2))+'"/>':'')+'<text text-anchor="middle" x="'+x+'" y="160">'+tokens[j]+'</text><text font-size="13" text-anchor="middle" x="'+x+'" y="185">'+(Number.isFinite(v)?v.toFixed(3):'−∞')+'</text>'
     }).join('')+'</svg>'+(k===5?'<div class="vector">Y　'+vec(a.Y[f])+'</div>':'')
   }
   $('flow').innerHTML='<h3>第 '+(f+1)+' 个词 · '+tokens[f]+'</h3>'+flow
   $('coach').textContent=notes[k]
 })
}


