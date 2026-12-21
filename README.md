# DL-Lab · 深度学习实验教学平台

在自己的电脑上观察神经网络训练、拆解一张图片的卷积过程、检验 Transformer 是否提前看到了后文。教师和学生分别运行本地程序，用任务包、报告包和反馈包完成一次实验。

**[下载最新版本](https://github.com/HeHuangDortmund/DL-Lab/releases/latest)　｜　[师生使用指南](使用指南.md)　｜　[提交问题](https://github.com/HeHuangDortmund/DL-Lab/issues)**

## 选择下载包

Windows 10 / 11，64 位。首次试用建议选轻量版。四种包都自带 Python，下载后完整解压到可写目录，双击 `启动平台.cmd` 并保留运行窗口。

| 使用者 | 轻量版 · 约 10 MB | 完整版 · 约 180 MB |
| --- | --- | --- |
| 教师 | [下载教师轻量版](https://github.com/HeHuangDortmund/DL-Lab/releases/latest/download/DL-Lab-Teacher-Lite.zip) | [下载教师完整版](https://github.com/HeHuangDortmund/DL-Lab/releases/latest/download/DL-Lab-Teacher-Full.zip) |
| 学生 | [下载学生轻量版](https://github.com/HeHuangDortmund/DL-Lab/releases/latest/download/DL-Lab-Student-Lite.zip) | [下载学生完整版](https://github.com/HeHuangDortmund/DL-Lab/releases/latest/download/DL-Lab-Student-Full.zip) |

两版都能使用知识图谱、三组实验、离线问题卡与作业收发。完整版另含 CPU 推理环境及 ResNet-18 权重，支持上传本地图片、查看 67 个中间输出及图像分类概率。解压前请留出 2 GB 空间。页面未自动弹出时，教师访问 [本机 8820](http://127.0.0.1:8820/)，学生访问 [本机 8821](http://127.0.0.1:8821/)。

> 请选择上表的发布包。GitHub 页面上的 Code → Download ZIP 只包含源码。运行过的目录里可能有本人的作答或评分，请勿转发整个目录。

## 先做一个小实验

在交互实验室打开「学会区分圆环」，保留默认参数，播放到第 64 轮后暂停，再点「下一步」。训练误差变小了，为什么验证集却少分对一个点？对照点的颜色、背景和错分白圈，找出刚刚改变类别的位置。

| 神经网络训练 · 看分类边界移动 | Transformer · 查看每个词能参考的前文 |
| --- | --- |
| ![训练过程](docs/mlp.png) | ![因果掩码](docs/trans.png) |

从知识图谱的「最大池化」进入关联实验，先算出四个数的最大值，再切换为平均池化，比较同一位置的输出。图中 001 为演示编号。

![知识图谱与关联实验入口](docs/map.png)

## 完成一次师生交互

1. **教师发布**　教师在任务中心创建实验，下载 `.dltask.json`，用学习通、企业微信或邮件发给学生。
2. **学生实验**　学生在自己的电脑绑定学号，导入任务，点击「进入任务」。先写独立判断，再保存两组实验结果，解释是否接受建议。
3. **学生交作业**　「提交课堂报告」将结果保存到本机。还需点击「下载报告包」，把 `.dlreport.json` 私下提交给教师。
4. **教师反馈**　教师在创建任务的原目录批量导入报告，逐份评分、写批注，下载 `.dlfeedback.json`，单独发给对应学生。
5. **学生订正**　学生在原目录导入反馈，进入学习档案查看批注，再进入同一任务补做。

报告包包含学号和作答，属于明文文件。请使用课程指定的私密渠道，勿把真实作业、成绩、密钥或个人数据上传到 GitHub。文件中的时间和学号由本机记录，教师可结合现场演示和口头追问核验。

## 可选的 DeepSeek 助教

默认使用离线问题卡。师生可各自在「智能助教 → 个人 API 设置」中输入本人密钥和可用模型名。仅在勾选在线发送并获取提示时，问题与实验背景才会发送至 DeepSeek，可能产生费用。共用电脑使用后请清除密钥并关闭服务。在线助教与作业收发彼此独立。

## 从源码运行

使用 Python 3.11，基础功能只需标准库。在两个终端中分别执行以下命令，也可以只运行自己需要的一端。

```shell
python app.py --teacher --open
python app.py --student --open
```

两端默认使用不同端口和 SQLite 文件。端口冲突时分别设置环境变量 `DL_PORT`，教师可用 `DL_STUDENTS` 调整计划人数。请在同一电脑上为不同学生使用独立目录及浏览器配置。程序仅监听本机回环地址，当前没有云端账号或自动同步服务。不要直接把本机服务开放到公网。

可选的完整版使用 PyTorch 2.7.1 CPU、torchvision 0.22.1 CPU、Pillow 和 NumPy。将 [ResNet-18 官方权重](https://download.pytorch.org/models/resnet18-f37072fd.pth) 按原文件名放在 `app.py` 同级目录。运行环境与模型出处见[指南](使用指南.md)。

```shell
python -m unittest test_exchange
python -m unittest test_resnet
```

第二项测试还需完整依赖及 torchvision 的官方模型缓存。更新前请停止程序，单独备份数据库和原目录。维护者可将本项目已核验的学生轻量、完整发布包放入独立目录，使用 `python tools/package.py <发布包目录>` 复用其中的 Windows 运行环境和权重，在 `dist` 生成四个新包与 SHA-256 校验清单。

## 版本与反馈

本仓库用于持续维护教师版和学生版。通过 [Releases](https://github.com/HeHuangDortmund/DL-Lab/releases) 获取版本说明、程序和校验清单。反馈问题时请注明版本、角色、操作步骤与预期结果，截图中遮盖姓名、学号及个人信息。
