// Concepts are numbered in syllabus order. Neighbours are teaching links, not causal claims.
const routes=[
 [3,4,5,6,7,8,'识别任务|观察反馈|选择方法|确定目标'],
 [0,1,2,6,9,20,'采集样本|区分特征|标注目标|排查泄漏'],
 [3,4,5,23,29,35,'输入特征|模型预测|计算损失|更新参数'],
 [3,4,6,21,30,94,'标记各轴|核对维度|执行运算|检查形状'],
 [6,7,11,16,23,39,'拆分函数|求偏导|链式求导|汇总梯度'],
 [12,13,14,23,39,45,'标记参数|前向计算|反向传播|检查并清零'],
 [3,4,5,22,26,35,'划分数据|统计训练集|估计缺失项|验证偏差'],
 [11,13,7,30,35,36,'线性预测|计算残差|梯度回传|更新权重'],
 [5,11,21,29,76,95,'类别得分|指数归一化|查真类概率|取负对数'],
 [3,4,5,30,62,35,'读取图像|构建批次|执行分类|统计正确率'],
 [21,11,7,37,40,63,'输入向量|仿射变换|非线性激活|输出预测'],
 [3,7,29,36,37,102,'留出验证集|记录误差|比较差距|修正模型'],
 [23,34,35,63,69,103,'记录基线|施加约束|切换评估|复测泛化'],
 [13,14,16,69,70,80,'记录依赖|传播梯度|逐层比较|调整初始化'],
 [6,9,30,45,48,70,'定义子层|组织模块|执行前向|核对维度'],
 [13,42,44,48,70,104,'注册参数|初始化|复用模块|核对数量'],
 [42,44,45,8,103,104,'导出状态|映射设备|载入权重|恢复训练'],
 [9,11,46,55,58,60,'选择窗口|逐项相乘|求和输出|滑动卷积核'],
 [9,51,52,60,64,109,'读取输入|计入填充|滑动窗口|计算尺寸'],
 [9,51,52,65,66,70,'拆分通道|核内互相关|跨通道求和|堆叠输出'],
 [51,55,56,63,64,68,'输入特征图|定位窗口|聚合数值|下采样'],
 [31,52,62,66,70,103,'输入图像|卷积提取|压缩空间|类别判别'],
 [56,58,59,70,71,110,'分配通道|并行卷积|对齐尺寸|拼接特征'],
 [31,40,44,103,104,108,'提取特征|变换分支|融合信息|输出表征'],
 [3,4,9,75,78,111,'读取语句|切分词元|建立词表|查找索引'],
 [72,73,26,78,88,98,'截取前缀|预测下词|计算损失|评估困惑度'],
 [14,40,75,81,84,87,'展开时间步|更新状态|反向传播|裁剪梯度'],
 [32,78,40,84,87,88,'接收输入|重置历史|计算候选|更新状态'],
 [32,40,78,87,88,112,'筛选旧记忆|写入候选|更新记忆|输出状态'],
 [75,78,83,96,98,101,'编码源序列|生成候选|累计得分|保留前缀'],
 [11,25,87,94,96,101,'生成查询|匹配各键|归一化|对值加权'],
 [90,91,25,96,98,101,'计算分数|屏蔽位置|归一化|汇聚各值'],
 [90,94,95,99,100,101,'加入位置|按头投影|掩码与加权|拼接融合'],
 [70,88,96,113,118,119,'融合残差|跨序列检索|位置前馈|输出表示'],
 [34,38,70,29,105,108,'载入权重|调整分类头|分层训练|跨域验证'],
 [56,58,70,29,108,110,'生成候选框|按分数排序|计算交并比|抑制重叠'],
 [55,56,58,68,70,103,'提取特征|恢复分辨率|逐像素分类|核对掩膜'],
 [72,73,78,115,117,119,'映射词向量|提取上下文|聚合序列|预测情感'],
 [51,60,111,29,113,119,'构造词序列|滑动卷积|全局取最大|分类'],
 [87,96,101,113,26,29,'编码句对|词元对齐|融合表示|判断关系']
]
const worked={
 60:[51,55,56,62,64,116,'输入 26 × 26|窗口 2 × 2|最大值 3|输出 13 × 13','步幅为 2，窗口 [3, 3, 1, 1] 的输出为 3。若改成平均池化，输出是多少？'],
 61:[51,55,56,60,68,62,'输入 26 × 26|窗口 2 × 2|总和 8 ÷ 4|输出值 2','平均池化保留窗口的平均响应。怎样修改非最大元素，使均值改变而最大值不变？'],
 62:[51,31,61,63,64,70,'输入图像|卷积与池化|展平特征|全连接分类','若输入尺寸变化，第一层全连接的输入宽度如何调整？'],
 70:[31,40,59,71,103,104,'输入 x|计算 F(x)|相加 F(x) + x|激活输出','主分支与捷径分支通道数不同，怎样使用投影完成相加？'],
 98:[75,94,95,88,96,101,'计算 QKᵀ / √d|遮蔽未来位置|逐行 Softmax|对 V 加权','查询第 3 个词时，第 4、5 列权重应为零。只替换末词，前 4 行输出会改变吗？'],
 97:[72,111,11,96,98,100,'词元嵌入|加入位置信息|投影 Q、K、V|计算注意力','位置向量可以表达顺序，它能把未来位置的权重严格限制为零吗？'],
 31:[21,30,13,40,63,70,'输入 −2, 0, 3|逐项比较|取 max(0, x)|输出 0, 0, 3','如果每个输入都小于零，该神经元还能传递梯度吗？'],
 16:[13,14,15,17,23,79,'设 x = 3|求 y = x²|y.backward()|梯度为 6','重新构造计算图，再做一次反向传播而未清零，累积梯度是多少？']
}
let trail=[]
function revealCurrent(){
 const item=$('branches').querySelector('.selected')
 if(item&&!findText)$('branches').scrollTop=Math.max(0,item.offsetTop-$('branches').clientHeight*.59)
}
function choosePoint(i,track=true,fromGraph=false){
 if(!points[i])return
 if(track&&points[i]!==currentPoint)trail.push(points.indexOf(currentPoint))
 const p=currentPoint=points[i]
 if(fromGraph){findText='';$('lookup').value=''}
 expanded.add('c'+p.ch);expanded.add('g'+p.ch+'-'+p.g)
 tree();insight();if(fromGraph)revealCurrent()
 if(innerWidth<861)$('insight').scrollIntoView({block:'start'})
}
function drawAtlas(p,g){
 const index=points.indexOf(p),r=worked[index]||routes[Math.floor(index/3)]
 const peers=g.points.filter(n=>n!==p&&!r.slice(0,6).includes(points.indexOf(n)))
 const tones=['#295ee8','#794fe0','#b66315']
 function link(k,x,y,c,peer=false){
  const item=points[k],label=item.label,w=peer?176:192,h=peer?34:56
  const size=Math.min(17,Math.floor(158/Math.max(1,Array.from(label).reduce((n,s)=>n+(s.charCodeAt(0)>255?1:.6),0))))
  return `<g class="mapNode" role="button" tabindex="0" aria-label="${esc(label)}" onclick="choosePoint(${k},true,true)" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.dispatchEvent(new MouseEvent('click'))}" transform="translate(${x},${y})" style="color:${tones[c]}">
  <title>${esc(label+' · '+item.info)}</title><rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="${peer?17:12}" fill="${['#f2f7ff','#f6f2ff','#fff6e5'][c]}" stroke="${['#9cbcff','#c3aaf9','#edc687'][c]}"/>
  <text y="${peer?5:0}" font-size="${size}" fill="currentColor" font-weight="650">${esc(label)}</text>${peer?'':`<text y="19" fill="#526581" font-size="12">第 ${concepts[item.ch][0]} 章 · ${esc(treeData[item.ch][item.g].name)}</text>`}</g>`
 }
 let lines='',nodes=''
 for(let j=0;j<3;j++){
  const y=70+j*86,cy=156+(j-1)*39
  lines+=`<path d="M210 ${y} C 276 ${y},265 ${cy},${j===1?297:308} ${cy}" stroke="#6995ff" marker-end="url(#arr0)"/><path d="M${j===1?461:450} ${cy} C509 ${cy},492 ${y},546 ${y}" stroke="#9c78f0" marker-end="url(#arr1)"/>`
  nodes+=link(r[j],114,y,0)+link(r[j+3],646,y,1)
 }
 peers.forEach((q,j)=>{
  lines+=`<path d="M380 156 V${j?277:35}" stroke="#dda656" stroke-dasharray="4 4"/>`
  nodes+=link(points.indexOf(q),380,j?282:30,2,true)
 })
 const short=p.label.length>10?14:p.label.length>6?17:21
 return `<div class="mapScroll"><svg class="atlas" viewBox="0 0 760 316" role="group" aria-label="${esc(p.label)}的知识关系图">
 <defs><linearGradient id="hub" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#2274ff"/><stop offset="1" stop-color="#6243e5"/></linearGradient>
 ${tones.slice(0,2).map((c,i)=>`<marker id="arr${i}" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 Z" fill="${c}"/></marker>`).join('')}</defs>
 <g text-anchor="middle"><g font-size="14" font-weight="bold"><text x="114" y="22" fill="#3566d7">基础与回顾</text><text x="646" y="22" fill="#7353ce">应用与拓展</text></g>
 <g fill="none" stroke-width="2.4">${lines}</g>
 <circle cx="380" cy="156" r="82" fill="#e2eaff" stroke="#b8cdff"/><circle cx="380" cy="156" r="73" fill="url(#hub)"/>
 <g fill="#fff"><text x="380" y="129" font-size="13">当前知识点</text><text x="380" y="163" font-size="${short}" font-weight="700">${esc(p.label)}</text>
 <text x="380" y="188" font-size="13">第 ${concepts[p.ch][0]} 章</text></g>${nodes}</g></svg></div>
 <div class="process"><b>${worked[index]?'计算过程':esc(g.name)+' · 主题流程'}</b><div class="stages">${r[6].split('|').map((t,i)=>`<span><i>${i+1}</i>${esc(t)}</span>`).join('<em>→</em>')}</div><div class="promptText">${esc(r[7]||g.question)}</div></div>`
}
function insight(){
 const p=currentPoint,c=concepts[p.ch],g=treeData[p.ch][p.g]
 $('insight').innerHTML=`<div class="wrap between"><div><small>第 ${c[0]} 章　/　${c[1]}　/　${g.name}</small><h2>${esc(p.label)}<span>${esc(p.info)}</span></h2></div>
 <div class="wrap">${trail.length?btn('← 返回','choosePoint(trail.pop(),false,true)','mini'):''}${btn('全屏图谱',"document.fullscreenElement?document.exitFullscreen():$('insight').requestFullscreen()",'mini')}</div></div>
 ${drawAtlas(p,g)}
 <div class="wrap atlasActions">${btn('关联实验 · '+['神经网络','CNN','Transformer'][c[5]],'openPoint(false)','fill')}${btn('请助教讲解','openPoint(true)')}<span class="dim">点选节点继续探索 · 虚线表示同主题</span></div>`
 const scroller=$('insight').querySelector('.mapScroll')
 if(scroller)scroller.scrollLeft=(scroller.scrollWidth-scroller.clientWidth)/2
}
function assistant(){
 show(row(title('智能助教','《动手学深度学习》PyTorch 版 · 按当前实验提供提示'),btn('个人 API 设置','apiPanel()','fill'))+tabs(5)+box(row('<h2>'+labs[lab]+' · 实验问答</h2>',tag(D.online?'DeepSeek · 已配置':'本地教师问题卡'))+
 '<p>可使用本人 DeepSeek API Key。每次发送前请核对问题，勿包含姓名、学号或隐私。未勾选时使用本地问题卡。</p>'+
 (D.online?'<label><input id="cloud" type="checkbox"> 本次将文本框内容和实验主题发送给 DeepSeek</label>':'')+
 '<textarea id="query" placeholder="输入问题或实验结果" maxlength="1400">'+esc(query)+'</textarea><div class="wrap">'+btn('获取提示','ask(this)','fill')+btn('示例问题',"$('query').value=D.claims[lab]")+btn(D.teacher?'返回任务中心':'回到验证挑战',D.teacher?'go(7)':'go(4)')+'</div><div id="reply" aria-live="polite"></div>','space'))
 query=''
}
function apiPanel(){
 modal('个人 API 设置',`<p>${D.teacher?'教师端':'学生端'} · 使用自己的 DeepSeek 账户。密钥仅供当前本机服务使用。</p>
 <label for="apiSecret">DeepSeek API Key</label><input type="password" id="apiSecret" placeholder="在这里输入本人密钥" autocomplete="off" maxlength="256" spellcheck="false">
 <label for="apiModel">模型名称</label><input id="apiModel" value="${esc(D.model)}" maxlength="80" spellcheck="false">
 <div class="notice">保存时不发起在线请求。勾选后获取提示可能产生费用。关闭服务后本次输入失效，共用电脑请先清除密钥再退出。</div>
 <p id="apiNote" role="alert"></p><div class="wrap">${btn('本次启用','saveAPI(false)','fill')}${D.online?btn('清除并切回离线','saveAPI(true)'):''}${btn('取消',"$('modal').close()")}</div>`)
 $('modal').addEventListener('close',()=>{const key=$('apiSecret');if(key)key.value=''},{once:true})
}
async function saveAPI(clear){
 const pending=$('query').value
 try{
  const payload=clear?{clear:true}:{key:$('apiSecret').value,model:$('apiModel').value}
  const r=await post('/api-session',payload)
  $('apiSecret').value='';$('modal').close();Object.assign(D,r);query=pending;assistant()
  notify(clear?'已切换到本地问题卡':'已配置，仅本次运行有效，尚未验证在线连接')
 }catch(e){$('apiNote').textContent=e.message}
}
