// Each row defines one topic group with specific concepts and a retrieval question.
const syllabus=[
[
'学习任务|监督学习:从带目标值的样本学习映射|无监督学习:利用无标签数据发现结构|强化学习:在交互中优化累积回报|哪个任务的反馈可能延迟出现？',
'数据表示|样本:一次观测对应一条记录|特征:预测时可获得的输入变量|标签:训练时希望预测的目标|订单完成时间能否用来预测下单时的等待时长？',
'训练与应用|模型:把输入映射到预测的参数化函数|损失函数:衡量预测与目标之间的偏差|推断:用已确定的参数处理新输入|推断时还有必要传入标签吗？'
],[
'张量运算|形状与维度:shape 按轴描述元素个数|广播:从尾轴开始对齐，相等或为 1 的维度可兼容|矩阵乘法:内维相同，输出保留两个外维|形状为 (3,1) 和 (1,4) 的张量相加得到什么形状？',
'微积分|偏导数:固定其他变量时的变化率|梯度:各个偏导构成的向量|链式法则:沿计算路径相乘，多条路径贡献相加|共享参数的梯度如何合并？',
'自动微分|requires_grad:标记需要追踪梯度的张量|backward:从输出反向传播梯度|梯度清零:避免无意累加多个批次的梯度|连续执行两次独立前向和反向而不清零会怎样？',
'概率与数据|条件概率:给定事件后重新计算概率|期望:按概率加权平均|缺失值处理:填补规则应只在训练集拟合|为什么不能用全数据均值填补训练集？'
],[
'线性回归|仿射变换:预测值等于输入与权重的内积加偏置|均方误差:平方残差的平均值|小批量梯度下降:每次用一批样本估计梯度|一个离群点如何影响平方损失？',
'分类原理|独热编码:类别对应位置取 1，其余为 0|Softmax:按指数归一化得到类别分布|交叉熵:单标签分类时为真类概率的负对数|为什么 CrossEntropyLoss 通常接收原始 logits？',
'图像数据|Fashion-MNIST:十类服饰灰度图像数据集|DataLoader:组织批次、采样与加载|分类准确率:预测正确数除以样本总数|类别极不平衡时准确率为何可能误导？'
],[
'隐藏层|全连接层:每个输出连接所有输入分量|ReLU:保留正数，将负值置零|Sigmoid:把实数映射到 0 与 1 之间|删去所有非线性后多层网络等价于什么？',
'泛化|欠拟合:训练误差和验证误差都较高|过拟合:训练表现好但未见数据表现差|验证集:用于模型选择而非最终独立测试|为什么不应该反复用测试集调整超参数？',
'正则化|权重衰减:更新时抑制权重过度增长|Dropout:训练时随机屏蔽部分激活|训练与评估模式:eval 会改变特定模块的行为|eval 和 no_grad 有什么区别？',
'梯度传播|计算图:记录算子间依赖关系|梯度消失:连乘使早期层梯度过小|Xavier 初始化:根据输入输出宽度设置初始尺度|层数增加时怎样监控各层梯度？'
],[
'组织模块|nn.Module:封装参数与前向逻辑|Sequential:按指定顺序串联模块|forward:定义输入如何变为输出|有分支的残差连接怎样定义前向过程？',
'管理参数|Parameter:被模块注册的可训练参数类型|参数共享:多个位置使用同一参数对象|自定义初始化:训练前设定权重分布|同一个层使用两次会增加参数量吗？',
'计算与存储|state_dict:保存参数和持久缓冲区|设备迁移:将模型与输入放到兼容设备|恢复训练:还需恢复优化器等训练状态|为什么只保存模型权重可能无法精确续训？'
],[
'二维卷积|互相关:卷积核不翻转，与局部窗口逐元素相乘并求和|卷积核:在空间位置共享的一组权重|边缘检测:相邻区域的差异产生方向响应|为什么常量图在无填充 Sobel 核下输出为零？',
'输出形状|填充 Padding:在边界补充像素以控制输出尺寸|步幅 Stride:相邻窗口起点间隔|感受野:一个输出单元所依赖的输入区域|28×28 输入用 3×3 核、步幅 1、无填充，输出多大？',
'通道变换|多输入通道:各通道互相关结果相加形成一个输出|多输出通道:不同核组提取不同特征|1×1 卷积:逐位置线性组合输入通道|1×1 卷积如何改变通道数量？',
'下采样与网络|最大池化:取窗口最大值|平均池化:取窗口算术平均值|LeNet:卷积和下采样后进行分类|为何池化后很难恢复原始像素位置？'
],[
'经典结构|AlexNet:较深卷积结构结合 ReLU 和 Dropout|VGG:堆叠小卷积核形成重复块|NiN:以逐点卷积增强通道变换|两个步幅 1 的 3×3 核有效感受野多大？',
'多尺度表示|Inception:并行分支捕获不同尺度信息|通道拼接:分支保持相同空间尺寸再拼接|全局平均池化:对每个通道的空间位置求均值|哪些维度必须相同才能拼接分支？',
'深层网络|批量归一化:训练时利用批次统计量标准化|ResNet:将变换结果与捷径分支相加|DenseNet:拼接来自此前层的特征|残差相加时形状不一致如何处理？'
],[
'文本数据|分词:把文本划分为词元序列|词表:将词元映射到整数索引|未知词元:用特殊标记处理未收录词元|字符级建模和词级建模的序列长度有何差异？',
'语言模型|自回归:根据已有前缀预测下一个词元|困惑度:平均负对数似然取指数|时间序列划分:按时间留出未来作为评估集|为什么随机划分时间序列可能泄漏信息？',
'循环计算|隐藏状态:压缩过去时间步的信息|时间反向传播:沿展开的时间步累计梯度|梯度裁剪:限制过大的梯度范数|裁剪能否直接解决梯度消失？'
],[
'门控循环单元|GRU 更新门:控制旧状态保留比例|GRU 重置门:调节历史状态对候选值的影响|候选隐状态:结合当前输入与调节后的历史|重置门接近零时历史如何影响候选？',
'长短期记忆|遗忘门:选择保留哪些旧记忆|输入门:控制候选内容写入|输出门:控制记忆向隐状态的暴露|记忆单元与隐状态有什么区别？',
'序列到序列|编码器:构建源序列表示|解码器:逐步生成目标序列|束搜索:保留多个候选前缀继续扩展|增大束宽能保证翻译质量提升吗？'
],[
'注意力基础|查询 Q:表达当前位置希望获取的信息|键 K:与查询匹配的索引表示|值 V:参与加权求和的内容|改变 V 而固定 Q、K，会改变注意力权重吗？',
'评分与归一化|加性注意力:通过可学习函数评估查询和键的匹配|缩放点积:点积除以键向量维度的平方根|掩蔽 Softmax:归一化前屏蔽不可见位置|为何缩放后更不容易出现极端概率？',
'自注意力|多头注意力:在不同投影子空间并行聚合|位置编码:给序列表示加入顺序信息|因果掩码:禁止当前位置读取未来词元|位置编码可以替代因果掩码吗？',
'Transformer 结构|残差与层归一化:融合捷径信号并稳定特征尺度|位置前馈网络:各位置独立通过共享的非线性变换|交叉注意力:用解码器查询读取编码器表示|交叉注意力的键和值来自哪里？'
],[
'图像迁移|数据增广:训练时随机生成合理图像变换|微调:在新任务上更新预训练模型|冻结特征层:保留部分参数只训练其余层|哪些翻转可能改变图像标签？',
'目标检测|边界框:用坐标描述目标位置|交并比 IoU:交集面积除以并集面积|非极大值抑制:抑制重叠过高的低分候选框|密集目标下阈值过低会怎样？',
'像素预测|语义分割:逐像素预测类别|转置卷积:可学习的空间上采样运算|全卷积网络:保留空间对应关系输出密集预测|为什么转置卷积不等价于还原输入？'
],[
'情感分析|词嵌入:用连续向量表示词元|双向循环网络:聚合左右两侧上下文|序列分类:由整段文本表示预测类别|为何评论分类可以读取后文？',
'文本卷积|一维卷积:沿序列扫描局部片段|TextCNN:并行利用不同宽度的卷积核|全局最大池化:保留每个通道最强响应|池化后还知道关键词的确切位置吗？',
'自然语言推断|前提与假设:判断两段文本之间的逻辑关系|词元对齐:计算两个序列间的关联|蕴含与矛盾:区分支持、冲突和信息不足|交换前提与假设是否保持推断结果？'
]]
const treeData=syllabus.map((groups,ch)=>groups.map((line,g)=>{
 const parts=line.split('|'),name=parts.shift(),question=parts.pop()
 return {name,question,points:parts.map((p,j)=>{const [label,info]=p.split(':');return {label,info,ch,g,j}})}
}))
const points=treeData.flatMap(groups=>groups.flatMap(g=>g.points))
const expanded=new Set(['c5','g5-0','g5-1','g5-3'])
let currentPoint=treeData[5][3].points[0],findText=''
function graph(){
 show(title('课程知识图谱','《动手学深度学习》PyTorch 版　/　12 章　·　'+treeData.flat().length+' 个主题　·　'+points.length+' 个知识点')+
 '<div class="mapLayout">'+box('<div class="wrap"><input id="lookup" placeholder="搜索知识点，如 池化、GRU" oninput="findText=this.value.trim();tree()">'+btn('展开全部','expandTree(true)','mini')+btn('折叠全部','expandTree(false)','mini')+'</div><div id="branches"></div>')+
 '<div class="card" id="insight"></div></div>')
 $('lookup').value=findText;tree();insight();revealCurrent()
}
function expandTree(open){
 findText='';$('lookup').value='';expanded.clear()
 if(open)treeData.forEach((gs,i)=>{expanded.add('c'+i);gs.forEach((_,j)=>expanded.add('g'+i+'-'+j))})
 tree()
}
function tree(){
 const q=findText.toLowerCase(),old=$('branches').scrollTop
 let n=0
 function branch(id,label,children){
  if(!children)return ''
  const on=q?!expanded.has('hide'+id):expanded.has(id)
  return '<button class="branch" aria-expanded="'+on+'" onclick="toggleTree(this.dataset.id)" data-id="'+(q?'hide':'')+id+'">'+(on?'▾':'▸')+'　'+label+'</button>'+(on?'<div class="limb">'+children+'</div>':'')
 }
 $('branches').innerHTML=treeData.map((gs,i)=>{
  let chapter='第 '+concepts[i][0]+' 章　'+concepts[i][1]
  return branch('c'+i,chapter,gs.map((g,j)=>branch('g'+i+'-'+j,g.name,g.points.map(p=>{
   if(!(chapter+g.name+p.label+p.info).toLowerCase().includes(q))return ''
   n++
   return btn(p.label,'choosePoint('+points.indexOf(p)+')',currentPoint===p?'leaf selected':'leaf')
  }).join(''))).join(''))
 }).join('')||'<p>没有匹配项，试试“梯度”或“注意力”。</p>'
 $('branches').scrollTop=q?0:old
}
function toggleTree(id){
 if(expanded.has(id))expanded.delete(id)
 else{
  expanded.add(id)
  if(!findText){
   const [c,g]=id.slice(1).split('-').map(Number)
   const topic=treeData[c][g??0]
   if(currentPoint.ch!==c||g!==undefined&&currentPoint.g!==g){
    trail.push(points.indexOf(currentPoint));currentPoint=topic.points[0];insight()
   }
  }
 }
 tree()
}
function openPoint(askAI){
 const p=currentPoint,c=concepts[p.ch]
 lab=c[5];cnnPage=p.label==='ResNet'&&D.full?2:0
 if(askAI){
   query='请优先讲解第'+c[0]+'章的'+p.label+'。结合这个问题给我提示：'+(worked[points.indexOf(p)]?.[7]||treeData[p.ch][p.g].question)
   go(5);return
 }
 if(lab===1){
   if(p.label==='平均池化')pooling=1
   if(p.label==='最大池化')pooling=0
 }
 go(3)
 if(lab===1&&p.label.includes('池化')){stopMotion();jump(26*26*2)}
 if(p.ch===9){stopMotion();jump([[1,1,1],[2,2,4],[1,0,3],[5,5,5]][p.g][p.j])}
}

