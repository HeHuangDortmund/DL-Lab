// A fixed, depthwise CNN to make every dot product independently inspectable.
const filters=[
 ['垂直边缘',[-1,0,1,-2,0,2,-1,0,1]],
 ['水平边缘',[-1,-2,-1,0,0,0,1,2,1]],
 ['轮廓增强',[0,-1,0,-1,4,-1,0,-1,0]],
 ['锐化',[0,-1,0,-1,5,-1,0,-1,0]]
]
let channel=0,pooling=0,cnnPage=0,upload=null,uploadOwner=''
const layerNames=['输入','卷积 1','ReLU 1','池化 1','逐通道卷积 2','ReLU 2','池化 2']
function windowAt(img,r,c,k){
 return Array.from({length:k*k},(_,i)=>img[r+Math.floor(i/k)][c+i%k])
}
function cnnLayers(img,index,avgPool){
 const layers=[{data:img}]
 for(let i=1;i<=6;i++){
   const src=layers[i-1].data
   const pool=i%3===0,relu=i%3===2,k=pool?2:relu?1:3,stride=pool?2:1
   const kernel=filters[index][1],n=Math.floor((src.length-k)/stride)+1
   const data=Array.from({length:n},(_,r)=>Array.from({length:n},(_,c)=>{
     const values=windowAt(src,r*stride,c*stride,k)
     if(relu)return Math.max(0,values[0])
     if(pool)return avgPool?mean(values):Math.max(...values)
     return values.reduce((s,v,j)=>s+v*kernel[j],0)
   }))
   layers.push({data,k,stride,pool,relu,kernel,n})
 }
 return layers
}
function defaultInput(){
 return Array.from({length:28},(_,r)=>Array.from({length:28},(_,c)=>{
   const x=Math.abs(c-13.5)
   if(r>=10&&r<=23&&x<9)return r<13?130:x<3&&r<18?240:190
   if(r>=4&&r<10&&x<6&&(x>=4||r<6))return 215
   return 20+Math.round(20*c/27)
 }))
}
async function chooseImage(input){
 const file=input.files[0],student=sid
 if(!file)return
 stopMotion()
 try{
   if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>12*1024*1024)throw Error()
   const bitmap=await createImageBitmap(file)
   const canvas=document.createElement('canvas');canvas.width=canvas.height=28
   const ctx=canvas.getContext('2d'),scale=28/Math.max(bitmap.width,bitmap.height)
   ctx.fillStyle='#fff';ctx.fillRect(0,0,28,28)
   ctx.imageSmoothingQuality='high'
   ctx.drawImage(bitmap,(28-scale*bitmap.width)/2,(28-scale*bitmap.height)/2,bitmap.width*scale,bitmap.height*scale)
   bitmap.close()
   if(!input.isConnected||student!==sid)return
   const rgba=ctx.getImageData(0,0,28,28).data
   upload=Array.from({length:28},(_,r)=>Array.from({length:28},(_,c)=>{
     const i=4*(r*28+c)
     return Math.round(.299*rgba[i]+.587*rgba[i+1]+.114*rgba[i+2])
   }))
   uploadOwner=student;cnnMotion()
 }catch{input.value='';$('imageInfo').textContent='无法读取，请换用 12 MB 以内的 PNG、JPEG 或 WebP。'}
}
function raster(canvas,data,count=Infinity,focus=null,gray=false){
 const ctx=canvas.getContext('2d'),n=data.length,u=canvas.width/n
 const peak=Math.max(1,...data.flat().map(Math.abs))
 ctx.fillStyle='#263d99';ctx.fillRect(0,0,canvas.width,canvas.width)
 data.forEach((row,r)=>row.forEach((v,c)=>{
   if(r*n+c>=count)return
   let t=Math.sqrt(Math.abs(v)/peak)
   ctx.fillStyle=gray?'rgb('+[v,v,v]+')':v<0?'rgb('+[19+230*t,45+108*t,63+21*t]+')':'rgb('+[16+95*t,33+145*t,88+167*t]+')'
   ctx.fillRect(c*u,r*u,u+.4,u+.4)
 }))
 if(focus){
   const [r,c,k]=focus
   ctx.lineWidth=4;ctx.strokeStyle='#ffd24a';ctx.fillStyle='#ffcf3933'
   ctx.fillRect(c*u,r*u,k*u,k*u);ctx.strokeRect(c*u+2,r*u+2,k*u-4,k*u-4)
 }
}
function cnnMotion(){
 const img=upload&&uploadOwner===sid?upload:defaultInput()
 const layers=cnnLayers(img,channel,pooling)
 let total=0
 for(const l of layers.slice(1)){l.start=total;total+=l.n*l.n}
 const matrix=(a,k,hot=-1)=>'<div class="kernel" style="grid-template-columns:repeat('+k+',1fr)">'+a.map((n,i)=>'<span class="'+(i===hot?'hot':'')+'">'+n+'</span>').join('')+'</div>'
 scene('CNN · 一张图片如何变成特征图','固定教学卷积核 · 4 个通道 · 无填充、无偏置',
 '<label class="filepick">上传图片<input type="file" accept="image/jpeg,image/png,image/webp" onchange="chooseImage(this)"></label>'+
 btn('恢复示例','upload=null;cnnMotion()','mini')+
 pick('卷积核',filters.map(f=>f[0]),channel,'channel=+this.value;cnnMotion()')+
 pick('池化',['最大值','平均值'],pooling,'pooling=+this.value;cnnMotion()'),
 `<div id="imageInfo">${upload?'本地图片':'示例 · 手提包'}　/　28 × 28 灰度输入　·　图片只在浏览器处理，切换学号后清除。</div>
 <div class="film">${layers.map((l,i)=>`<button id="stage${i}" onclick="stopMotion();jump(${l.start||0})"><canvas width="90" height="90"></canvas><span>${layerNames[i]}<small>${l.data.length} × ${l.data.length}</small></span></button>`).join('')}</div>
 <div class="convolve"><div class="viz"><h3 id="inTitle"></h3><canvas id="inMap" width="392" height="392"></canvas><small id="windowPos"></small></div>
 <div class="viz calc"><h3 id="formula"></h3><div id="terms"></div><div id="sum"></div></div>
 <div class="viz"><h3 id="outTitle"></h3><canvas id="outMap" width="392" height="392"></canvas><small>点选输出位置，查看对应计算</small></div></div>
 <div class="explain" id="cnnTip"></div>
 <small>上方各层为完整预览，点击可跳转。主图逐格生成，蓝色为正，橙色为负，亮度按各图最大绝对值缩放。第二组卷积独立处理每个通道。</small>`)
 layers.forEach((l,i)=>raster($('stage'+i).querySelector('canvas'),l.data,Infinity,null,!i))
 let current=0
 $('outMap').onclick=e=>{
    const l=layers[current],bounds=e.target.getBoundingClientRect()
    stopMotion();jump(l.start+Math.floor(e.offsetY*l.n/bounds.height)*l.n+Math.floor(e.offsetX*l.n/bounds.width))
 }
 controls(total-1,34,f=>{
   const i=layers.findLastIndex(l=>l.start<=f),l=layers[i],prev=layers[i-1].data
   const pos=f-l.start,r=Math.floor(pos/l.n),c=pos%l.n,y=r*l.stride,x=c*l.stride
   const values=windowAt(prev,y,x,l.k),out=l.data[r][c]
   if(current!==i){
     current=i
     layers.forEach((_,j)=>$('stage'+j).classList.toggle('selected',j===i))
     $('inTitle').textContent=layerNames[i-1]+'　'+prev.length+' × '+prev.length
     $('outTitle').textContent=layerNames[i]+'　'+l.n+' × '+l.n
     $('formula').textContent=l.pool?(pooling?'平均池化':'最大池化'):l.relu?'ReLU 激活':'逐元素相乘 · 求和'
     $('cnnTip').textContent=l.pool?'窗口 2 × 2，步幅 2。末尾不足一个窗口的行和列被舍弃。':l.relu?'逐格保留正数，将负值置零。对照卷积结果，哪些边缘消失了？':'窗口 3 × 3，步幅 1。按 PyTorch 互相关约定直接使用卷积核，无需翻转。'
   }
   $('clock').textContent=(pos+1)+' / '+l.n*l.n
   $('windowPos').textContent='窗口左上角 · 行 '+(y+1)+'　列 '+(x+1)
   raster($('inMap'),prev,Infinity,[y,x,l.k],i===1)
   raster($('outMap'),l.data,pos+1,[r,c,1])
   const local=matrix(values,l.k,l.pool&&!pooling?values.indexOf(out):-1)
   $('terms').innerHTML=l.pool||l.relu?local:'<div class="product">'+local+'<b>×</b>'+matrix(l.kernel,3)+'</div>'
   const exp=l.pool?(pooling?'('+values.join(' + ')+') / 4':'max('+values.join(', ')+')'):l.relu?'max(0, '+values[0]+')':values.map((v,j)=>v*l.kernel[j]).join(' + ').replaceAll('+ -','− ')
   $('sum').innerHTML='<div>'+exp+'</div><b>Y['+(r+1)+', '+(c+1)+'] = '+out+'</b>'
   snapshot='固定教学 CNN，'+filters[channel][0]+'，'+(pooling?'平均':'最大')+'池化，'+layerNames[i]+'，输出形状 '+l.n+' × '+l.n+'，位置 ('+(r+1)+', '+(c+1)+') 的值为 '+out+'。'
 })
}
function vision(){
 if(route===4)return cnn()
 detachNet()
 $('labbox').innerHTML='<div class="wrap space">'+['卷积与池化','商品角标对照','ResNet-18 图片分类'].slice(0,D.full?3:2).map((t,i)=>btn(t,'cnnPage='+i+';stopMotion();vision()',cnnPage===i?'selected mini':'mini')).join('')+'</div><div id="visionContent"></div>'
 ;[cnnMotion,cnn,netView][cnnPage]()
}
