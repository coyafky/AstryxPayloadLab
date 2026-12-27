# 翻译与审核实验

打开 [翻译管理中心](http://localhost:3000/admin/translations)，选中记录，展开 AI 翻译与审核。默认英译泰，可选择四种语言中的源语言和目标语言。选一个字段可手动提审，选全部缺译可批量生成。手动修改四语表格仍沿用原有直接保存路径。

- 候选来自当前记录中有原文且目标为空的文本字段。跳过结构化 JSON、缺失的数组行以及同一字段同一目标语言正在审核的任务。
- 通过前可以修改译文并点「保存候选译文」。数字、缩写、网址及占位符遗漏时会有提示。轮毂术语供人工核对，模型可能误译技术术语。
- [翻译审核](http://localhost:3000/admin/collections/translation-reviews) 中可查看任务、填写审核意见和选择状态。请从翻译中心发起任务。已审核任务不能再次改判。现有后台用户可以自行审核，未设置独立审核角色。
- Pages 通过后仅写入草稿，请在原生编辑器复核发布。其余集合和全局配置通过后立即生效。退回不改源文档。原文变动或目标已填时请退回，刷新后重试。
- 批量提审逐项创建，停止后已创建的任务保留。单批本机推理最多 100 个字段、每字段 8000 字符、合计 32000 字符。任务内容仅在本站和本机之间流转。

## 本机引擎

在项目根目录用 Python 3.13 运行 `python3 scripts/setup-translation.py` 可重建 macOS 本机环境。需要 curl。脚本安装 CTranslate2、SentencePiece 和六个英中、英泰、英阿双向模型，存放于 `~/.local/share/AstryxPayloadLab/translate`。非英语间翻译经英语中转，可能累积误差。服务端只接受已登录的 Payload 用户。浏览器端备选 Chrome AI 首次使用需要下载浏览器语言包。

模型源自 [Argos Translate 软件包索引](https://github.com/argosopentech/argospm-index)，采用 OPUS-MT，Jörg Tiedemann 与 Santhosh Thottingal，2020。各模型的 README 和许可证留在对应模型目录。项目内不分发权重。
