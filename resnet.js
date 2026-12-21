let rn=null,rnOwner='',rnStep=0,rnIndex=0,rnChannel=0,rnPage=0,rnSorted=true,rnFull=false,rnPalette=0
let rnController=null
function detachNet(){
 rnController?.abort()
 rnController=null
 if(rnOwner!==sid){rn=null;rnOwner=''}
}
const rnInput=()=>'<label class="filepick">选择本机图片<input type="file" accept="image/png,image/jpeg,image/webp" onchange="runNet(this)"></label>'
function netView(){
 stopMotion()
 const root=$('visionContent')
 snapshot='ResNet-18 预训练分类实验，尚未选择图片。'
 root.innerHTML='<div id="rnHost" class="scene"></div>'
 if(rn&&rnOwner===sid)return netScene()
 $('rnHost').innerHTML=`<div class="rnIntro"><div><small>IMAGENET-1K　 /　 RESNET-18</small><h1>跟随一张照片穿过残差网络</h1><p>选一张主体清晰的照片，观察从边缘、纹理到高层特征的变化。</p>
 <div class="picks wrap">${rnInput()}${btn('使用建筑示例','runNet(this,true)')}</div><p>JPEG、PNG、WebP　·　最大 12 MB，2400 万像素</p></div>
 <div class="rnStack">${[64,128,256,512].map((c,i)=>'<div><i style="--s:'+(96-17*i)+'px"></i><b>'+c+' 通道</b><span>'+[56,28,14,7][i]+' × '+[56,28,14,7][i]+'</span></div>').join('')}</div></div>
 <div class="explain" id="rnInfo">图片只发往本机 Python 服务，不写入磁盘或发送给 DeepSeek。使用 torchvision 官方预训练权重，首次加载可能需要数秒。</div>
 <small>建筑示例　<a href="https://www.flickr.com/photos/danielbuechele/6061409035/" target="_blank" rel="noopener">danielbuechele</a> · <a href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noopener">CC BY 2.0</a> · 预览为中心裁剪</small>`
}
async function runNet(input,example=false){
 const file=example?await (await fetch('/china.jpg')).blob():input.files[0]
 if(!input.isConnected)return
 if(!file)return
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>12*1024*1024){
   input.value='';return alert('请选用不超过 12 MB 的 JPEG、PNG 或 WebP 文件。')
 }
 stopMotion();detachNet()
 const host=$('rnHost'),controller=new AbortController()
 rnController=controller;rn=null;rnOwner=sid;snapshot='ResNet-18 正在处理图片。'
 host.innerHTML='<div class="rnLoading"><h2>正在本机运行 ResNet-18</h2><p>读取图片 → 中心裁剪 → 计算特征图 → 分类</p><progress></progress><p>'+btn('取消','detachNet();netView()','mini')+'</p></div>'
 try{
   const res=await fetch('/resnet',{method:'POST',body:file,signal:controller.signal})
   const data=await res.json()
   if(!res.ok)throw Error(data.error)
   if(!host.isConnected||controller.signal.aborted)return
   rn=data;rnStep=0;rnSorted=true;rnFull=false;netScene()
 }catch(e){
   if(controller.signal.aborted||!host.isConnected)return
   netView();$('rnInfo').textContent=e.message||'连接本地服务失败，请重试。'
 }
}
function netScene(){
 const list=rn.layers.map((_,i)=>i).filter(i=>rnFull||/^(conv1|relu|maxpool|avgpool)$|\.relu2$/.test(rn.layers[i].name))
 const ranking=rn.prob.map((p,id)=>({id,p,name:rn.labels[id]})).sort((x,y)=>y.p-x.p)
 const lead=ranking[0],host=$('rnHost')
 host.innerHTML=`<div class="wrap between"><div><h2>ResNet-18 · 特征图浏览器</h2><small>ImageNet-1K　/　一次真实前向传播的分层回放</small></div>
 <div class="wrap picks">${rnInput()}${btn('清除','rn=null;netView()','mini')}${btn('⛶ 全屏',"document.fullscreenElement?document.exitFullscreen():$('rnHost').requestFullscreen()",'mini')}</div></div>
 <div class="deck" id="deck"></div>
 <div class="wrap rnOpts">${btn(rnFull?'全部层 · 67':'关键层 · 12','rnFull=!rnFull;netScene()','selected mini')}
 <select id="rnLayer" aria-label="选择任意层" onchange="rnSelect(+this.value)">${options(rn.layers.map((l,i)=>(i+1)+'　'+l.name),0)}</select>
 ${['卷积入口','残差组 1','残差组 2','残差组 3','残差组 4','全局池化'].map((t,i)=>btn(t,'rnSelect('+rn.layers.findIndex(l=>l.name===['conv1','layer1.1.relu2','layer2.1.relu2','layer3.1.relu2','layer4.1.relu2','avgpool'][i])+')','mini')).join('')}
 ${btn('查看分类 ↓',"stopMotion();jump(limit);$('ranked').scrollIntoView({block:'nearest'})",'mini')}</div>
 <div class="rnGrid">
 <div class="viz"><h3>模型输入　224 × 224</h3><img class="rnCrop" alt="模型实际接收的中心裁剪区域" src="data:image/png;base64,${rn.crop}"><small>短边缩放至 256，再中心裁剪并按 ImageNet 统计量归一化。</small></div>
 <div class="viz"><h3 id="rnFocus"></h3><canvas width="112" height="112" id="rnBig"></canvas><div id="rnScale"></div></div>
 <div class="viz"><div class="wrap between"><h3 id="rnShape"></h3><button class="ghost" id="rnSort" onclick="rnOrder()"></button></div><div id="rnTiles"></div>
 <div class="wrap between">${btn('‹','rnMove(-1)','mini')}<small id="rnCount"></small>${btn('›','rnMove(1)','mini')}<label>通道 <input id="rnJump" type="number" min="0" onchange="rnPick(+this.value)"></label></div></div></div>
 <div class="explain" id="rnExplain"></div>
 <div id="ranked" class="rnResult"><div><small>分类结果　/　TOP 1</small><h2>${esc(lead.name)}</h2><strong>${(lead.p*100).toFixed(2)}%</strong><p>ImageNet 类别索引 #${lead.id}</p></div>
 <div>${ranking.slice(0,5).map((x,i)=>`<div class="rnRank"><span>${i+1}　${esc(x.name)}</span><div class="bar"><i style="width:${x.p*100}%"></i></div><b>${(x.p*100).toFixed(2)}%</b></div>`).join('')}</div></div>
 <small>Softmax 在全部 1,000 类上归一化。百分比是模型给出的相对概率，不能保证预测正确。特征图按通道独立拉伸，仅展示响应，不能直接解释类别因果关系。</small>
 <details id="rnScores"><summary>查看全部 1,000 类概率与全连接层原始分数</summary><div class="scroll"><table><tr><th>排名</th><th>类别编号</th><th>分类标签</th><th>Logit</th><th>概率</th></tr>${ranking.map((x,i)=>'<tr><td>'+(i+1)+'</td><td>'+x.id+'</td><td>'+esc(x.name)+'</td><td>'+rn.logits[x.id].toFixed(4)+'</td><td>'+(x.p*100).toPrecision(5)+'%</td></tr>').join('')}</table></div></details>`
 const initial=rnStep
 controls(list.length-1,rnFull?1300:2000,k=>{
    rnStep=list[k];rnIndex=k
    $('rnLayer').value=rnStep
    $('clock').textContent=(k+1)+' / '+list.length
    rnPage=0;rnChannel=orderOf()[0];renderMaps()
    $('ranked').classList.toggle('rnFinal',k===list.length-1)
 })
 if(initial){stopMotion();jump(Math.max(0,list.findIndex(x=>x>=initial)))}
}
function rnSelect(i){
 stopMotion()
 rnStep=i
 if(!rnFull&&!/^(conv1|relu|maxpool|avgpool)$|\.relu2$/.test(rn.layers[i].name)){rnFull=true;netScene();return}
 const visible=rn.layers.map((l,j)=>rnFull||/^(conv1|relu|maxpool|avgpool)$|\.relu2$/.test(l.name)?j:-1).filter(j=>j>=0)
 jump(visible.indexOf(i))
}
function orderOf(){
 const l=rn.layers[rnStep],indexes=l.energy.map((_,i)=>i)
 return rnSorted?indexes.sort((i,j)=>l.energy[j]-l.energy[i]):indexes
}
function rnOrder(){
 stopMotion();rnSorted=!rnSorted;rnPage=0;rnChannel=orderOf()[0];renderMaps()
}
function rnMove(d){
 stopMotion()
 const a=orderOf(),pages=Math.ceil(a.length/12)
 rnPage=(rnPage+d+pages)%pages;rnChannel=a[rnPage*12];renderMaps()
}
function rnPick(i){
 stopMotion();const order=orderOf()
 if(order.includes(i)){rnChannel=i;rnPage=Math.floor(order.indexOf(i)/12)}
 renderMaps()
}
function drawFeature(canvas,l,id){
 const [,h,w]=l.shape;canvas.width=w;canvas.height=h
 const ctx=canvas.getContext('2d'),im=ctx.createImageData(w,h)
 const palette=[[22,30,80],[50,69,178],[78,152,249],[152,215,255],[255,227,113]]
 if(!l.raw)l.raw=atob(l.pixels)
 for(let i=0;i<h*w;i++){
   const value=l.raw.charCodeAt(id*w*h+i)
   const t=(l.low[id]===l.high[id]?Math.abs(l.high[id])/Math.max(...l.high.map(Math.abs),1e-8):value/255)*4
   const j=Math.min(3,Math.floor(t))
   for(let c=0;c<3;c++)im.data[4*i+c]=palette[j][c]+(t-j)*(palette[j+1][c]-palette[j][c])
   im.data[i*4+3]=255
 }
 ctx.putImageData(im,0,0)
}
function renderMaps(){
 const l=rn.layers[rnStep],a=orderOf(),c=rnChannel,[n,h,w]=l.shape
 $('rnShape').textContent=n+' × '+h+' × '+w
 $('rnSort').textContent=rnSorted?'按响应强度 ▾':'按通道编号 ▾'
 $('rnFocus').textContent=l.name+'　#'+c
 $('rnJump').max=n-1;$('rnJump').value=c
 $('rnCount').textContent=(rnPage+1)+' / '+Math.ceil(n/12)+' 页'
 $('rnTiles').innerHTML=a.slice(12*rnPage,12*rnPage+12).map(i=>'<button aria-label="通道 '+i+'" onclick="rnPick('+i+')" class="'+(i===c?'picked':'')+'"><canvas></canvas><span>#'+i+'</span></button>').join('')
 $('rnTiles').querySelectorAll('canvas').forEach((el,i)=>drawFeature(el,l,a[rnPage*12+i]))
 drawFeature($('rnBig'),l,c)
 $('rnScale').innerHTML='<div class="rnGradient"></div>'+row('<small>最小 '+l.low[c].toFixed(3)+'</small>','<small>最大 '+l.high[c].toFixed(3)+'</small>')+'<small>平均绝对响应 '+l.energy[c].toFixed(4)+'</small>'
 const desc=l.name==='avgpool'?'全局平均池化将每个 7 × 7 通道压缩成一个数，再由全连接层映射到 1,000 个类别。':l.name.endsWith('.add')?'主分支输出与捷径分支逐元素相加。对比前后的 ReLU，观察哪些负值被截断。':l.name.includes('downsample')?'捷径分支通过投影匹配主分支的尺寸和通道数。':l.name.includes('bn')?'推理模式下，批量归一化使用训练中保存的统计量。':l.name.includes('relu')?'ReLU 把负响应截断为零。暗色区域可能表示该通道在这里没有激活。':l.name==='maxpool'?'最大池化缩小空间尺寸，保留局部较强响应。':'观察不同通道对轮廓、颜色、局部结构的响应。按响应强度排序时，每层展示的通道编号可能不同。'
 $('rnExplain').textContent=desc
 const top=rn.prob.indexOf(Math.max(...rn.prob))
 snapshot='ResNet-18 ImageNet-1K，Top 1 为 '+rn.labels[top]+'，Softmax 概率 '+(100*rn.prob[top]).toFixed(2)+'%。当前 '+l.name+'，通道 '+c+'，平均绝对响应 '+l.energy[c].toFixed(4)+'。'
}
