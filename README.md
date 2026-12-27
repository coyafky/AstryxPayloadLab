# Astryx × Next.js × Payload｜从轮毂选型到海外询盘

## 在另一台电脑上运行公开版

[直接下载 ZIP](https://github.com/coyafky/AstryxPayloadLab/archive/refs/heads/main.zip) 后解压，在含有 `package.json` 的目录打开终端。也可使用 `git clone https://github.com/coyafky/AstryxPayloadLab.git`。建议使用符合下文 engines 要求的 Node.js 和 npm。

```bash
npm ci
node scripts/init-local.mjs
npm run dev
```

首次运行时打开 [Payload 管理后台](http://localhost:3000/admin)，创建你自己的管理员。初始化脚本仅在首次使用时执行，会生成随机本地密钥并默认关闭外发邮件。以后只需运行 `npm run dev`。

**公开版从空白 SQLite 开始。** 本仓库包含源码、学习手册、测试与模板静态资源。原实验数据库、上传文件、客户资料、私有配置、截图和生成产物未打包。下文的页面编号、产品数据、示例活动和验收结果是原始实验记录。下载后可先打开 [Astryx 组件实验页](http://localhost:3000/zh/astryx-lab)，再按第 7 章用自己的媒体创建页面。历史 seed 和验证脚本有各自的数据前提，不要批量运行。需要登录的维护脚本请自行在本地设置 `PAYLOAD_EMAIL` 和 `PAYLOAD_PASSWORD`。

---


> AstryxPayloadLab 实验手册 · 2026-12-27 · 中文主文档  
> 适合正在学习 Payload 的开发者、维护多语言内容的编辑，以及想理解询盘来源的业务人员。

一位泰国经销商想采购 19 英寸、PCD 5×114.3、哑光黑的轮毂。他从 Google 广告进入产品中心，找到 FW-19，查看检测资料，把选中的规格发给同事，最后向销售提出询价。这个流程里有一个容易忽略的问题：**产品页面上能看到的三个属性，可能没有同时出现在任何一条可供货的 SKU 上。**

原始本地实验使用了这样一组数据，第 10 章列出了全部示例行。用它可以验证从后台录入到前台筛选、询价篮、PDF、邮件和销售跟进的整条路径。另一个贯穿全篇的例子是信任中心。一名编辑如何在后台放入证书、工厂图库、视频和下载资料，并在四种语言中维护它们？

这是学习用的本地实验园。MyMind 铝合金轮毂是需求背景，站内仍沿用 Meridian 演示品牌。产品、证书图、客户案例和交期示例不构成真实供应承诺。项目没有在线付款、库存锁定或订单履约。原始模板说明保存在 [README.payload-template.md](README.payload-template.md)。

## 阅读路线

| 我想做什么 | 从哪里开始 |
|---|---|
| 打开已有项目，亲自走一遍 | [01 快速体验](#start) · [02 运行环境](#setup) |
| 看懂三个技术层如何协作 | [03 架构](#architecture) · [04 内容建模](#model) |
| 在后台搭页面、换模板 | [05 页面渲染](#pages) · [06 Astryx](#astryx) · [07 十个信任区块](#trust) |
| 管理全站导航、联系入口和推广 | [08 全局组件](#globals) · [09 采购组件](#buyer) |
| 理解商品数据与交互 | [10 品类与 SKU](#sku) · [11 搜索、列表、详情、对比](#discover) |
| 跟踪一次真实的业务提交 | [12 询价篮](#basket) · [13 三种 PDF](#pdf) · [14 询盘和邮件](#mail) · [15 来源追踪](#journey) |
| 管理四语内容和搜索展示 | [16 多语言](#locale) · [17 AI 翻译审核](#review) · [18 SEO](#seo) |
| 用工具扩展和验证项目 | [19 MCP](#mcp) · [20 新增组件](#extend) · [21 验收](#verify) · [22 排错与下一步](#limits) |

<a id="start"></a>

## 01　先用十分钟体验完整采购路径

以下链接以本机 `http://localhost:3000` 为例。需要已运行的开发服务和本实验的 SQLite 数据。第一次编译可能较慢。公开浏览与后台编辑最好使用不同的浏览器会话，避免管理员工具条或草稿预览影响观察。

### 采购商视角

1. 打开[普通产品中心](http://localhost:3000/zh/products)，再打开[带 Google 活动参数的产品中心](http://localhost:3000/zh/products?utm_source=google&utm_medium=cpc&utm_campaign=forged_wheels)。比较横幅、推荐型号和报价入口。若要观察首次来源，**从新的标签页直接打开活动链接**，在该页选择允许记录。
2. 进入锻造轮毂分类，先选 19 英寸和 5×114.3，再尝试哑光黑。观察选项计数、不可选择的组合与结果变化。改为拉丝灰，找到 FW-19。
3. 打开「快速预览」，核对 SKU、表面工艺和 MOQ。进入 [FW-19 详情页](http://localhost:3000/zh/products/fw-19-forged-wheel?sku=DEMO-FW19-GR)，修改数量，向下滚动，检查底部询价栏是否保留当前选择。
4. 浏览[信任中心](http://localhost:3000/zh/trust-center)。打开过期证书示例，查看适用产品和质检报告，展开 FAQ，试播视频。用适用产品链接返回目录中的具体型号。
5. 再查看 [FF-18](http://localhost:3000/zh/products/ff-18-flow-formed-wheel)，试用[并排对比](http://localhost:3000/zh/compare?ids=9,10)。将两款可供货规格加入[询价篮](http://localhost:3000/zh/rfq/basket)，逐行调整数量。
6. **只想演练时，到导出 RFQ PDF 即可。** 打开文件核对型号、规格、数量和语言。此步骤不会创建正式询盘。
7. 需要测试提交时，先核对邮件配置、业务收件人和买家测试邮箱。确认都由自己控制后再提交。记录返回的 RFQ 编号，切到后台查看同一条记录。

### 运营与销售视角

| 入口 | 观察重点 |
|---|---|
| [Pages](http://localhost:3000/admin/collections/pages) | 标题、模板、slug、发布状态。列表只显示日期时，用 Columns 恢复标题等列 |
| [信任中心文档](http://localhost:3000/admin/collections/pages/12?locale=zh) | 「页面内容」中的十个区块和 SEO 标签 |
| [产品品类](http://localhost:3000/admin/collections/product-categories) · [产品](http://localhost:3000/admin/collections/products) | 品类定义参数，商品填写值，SKU 定义可供应组合 |
| [采购组件](http://localhost:3000/admin/globals/buyer-tools) · [推广活动](http://localhost:3000/admin/collections/campaigns) | 全局开关、文案、活动命中条件 |
| [目录留资](http://localhost:3000/admin/collections/catalog-leads) | 申请下载目录时的邮箱、来源和型号 |
| [询盘](http://localhost:3000/admin/collections/inquiries) · [访客旅程](http://localhost:3000/admin/journeys) | 实际提交的产品、授权轨迹、邮件结果和跟进状态 |
| [翻译中心](http://localhost:3000/admin/translations) · [翻译审核](http://localhost:3000/admin/collections/translation-reviews) | 四语原值、缺译、候选译文和审核 |
| [SEO 中心](http://localhost:3000/admin/seo) | 编辑字段、公开 HTML 和 Sitemap 之间的差异 |

### 实验快照

整理文档时，本机有 12 条 Pages、10 个产品、2 个产品品类模板、8 条页面元数据和 20 条 Media。FW-19 与 FF-18 共 6 条 SKU，其中 5 条可供货。首页是文档 2，信任中心是文档 12，两个轮毂示例是产品 9 和 10。ID 只适用于当前数据库。换库后先按 slug 或型号查找，尤其不要照搬对比链接中的数字。

<a id="setup"></a>

## 02　运行环境、数据和复现实验

### 2.1 技术基线

| 层 | 本项目使用的版本与职责 |
|---|---|
| Payload | 3.97.0，原生集合、全局配置、字段、Blocks、后台、版本和 API |
| Payload 插件 | 同版本的 SEO、MCP、表单、重定向、搜索等，按 [插件配置](src/plugins/index.ts) 启用 |
| Next.js / React | 16.4.6 / 19.2.9，App Router、Server Components、Route Handlers、元数据 |
| Astryx | `@astryxdesign/core` 与 `@astryxdesign/theme-neutral` 均锁定 0.7.35 |
| 样式 | Tailwind CSS 4、Astryx 主题和现有模板的颜色体系 |
| 数据与文件 | Payload SQLite 适配器、`payload.db`、`public/media/` |
| PDF 与邮件 | `playwright-core` 调用本机 Chrome，Payload Resend 或 Nodemailer 适配器 |

版本以 [package.json](package.json) 和 [package-lock.json](package-lock.json) 为准。当前 Node engines 为 `^22.23.5 || ^24.22.3 || >=26.13.1`。修改 Next.js 代码前先读本项目安装版本的 `node_modules/next/dist/docs/`。项目约定见 [AGENTS.md](AGENTS.md)。

### 2.2 已有实验环境

```bash
cd AstryxPayloadLab
node --version
npm run dev
```

如果 3000 端口已有本项目在运行，直接打开[首页](http://localhost:3000/zh)和[后台](http://localhost:3000/admin)。避免两个开发进程对同一份 SQLite 做 schema 同步。当前实验目录没有 Git 版本保护，数据操作前优先备份。

### 2.3 在另一台机器复现

1. 准备源码和锁文件。首次安装使用 `npm ci`。已有正常依赖的开发环境无需反复重装。
2. 检查 `.env.example`，在本机私有配置中设置下表所需变量。不要把密钥、管理员密码、客户邮箱或带个人信息的数据库提交到公共仓库。
3. 要复现现有演示，使用经授权、已脱敏的数据库备份和对应的媒体目录。只复制源码会得到应用逻辑，无法还原后台已经录入的页面与活动。
4. 空库启动后按后台提示创建首位管理员。先建媒体和品类，再建产品，最后配置页面、关联项和全局组件。邮件可以留到最后。
5. 需要 PDF 时安装可用的 Chrome。需要本地机器翻译时再配置 Python 和模型。普通页面浏览不依赖这两个实验能力。

| 变量 | 用途 |
|---|---|
| `DATABASE_URL` | 本机示例 `file:./payload.db` |
| `PAYLOAD_SECRET` | 每个环境独立的私有随机值，保持稳定 |
| `NEXT_PUBLIC_SERVER_URL` | 本机示例 `http://localhost:3000`，影响链接、社交图与站点地图 |
| `RESEND_API_KEY`、`RESEND_FROM` | Resend 鉴权及已验证域名下的发件地址 |
| `SMTP_HOST`、`SMTP_PORT`、`SMTP_FROM`、`SMTP_USER`、`SMTP_PASS` | 备用 SMTP 配置，用户名与密码成对使用 |
| `RFQ_CHROME_PATH` | 指定 PDF 渲染用的可执行文件，未设时使用 Chrome 通道 |
| `CRON_SECRET` | 定时任务相关鉴权，见 [Payload 配置](src/payload.config.ts) |

**邮件隔离**：在单独的测试环境中同时检查 Resend 和 SMTP。清空 Resend 配置仍可能启用 SMTP。仅关闭客户回执也不会关闭销售通知。变更环境变量后重新启动对应开发服务。

### 2.4 备份与变更次序

本机采用 SQLite WAL。运行中只复制主数据库文件可能漏掉尚未合并的写入。以下命令使用 SQLite 备份接口，保留不同时间的副本。

```bash
dest="$HOME/.local/share/AstryxPayloadLab/backups/$(date +%Y%m%d-%H%M%S)"
mkdir -p "$dest"
sqlite3 payload.db ".backup '$dest/payload.db'"
sqlite3 "$dest/payload.db" 'PRAGMA integrity_check;'
cp -R public/media "$dest/media"
```

尽量在没有人上传媒体时操作，确保两份数据对应。恢复先在独立目录和副本上演练。旧的 `scripts/seed-*` 各自对应不同实验阶段，可能重写字段、更新已有记录或清理草稿。不要把它们当成按顺序全跑的一键初始化程序。

<a id="architecture"></a>

## 03　三层如何协作

### 3.1 一次页面请求

```mermaid
flowchart TD
  A["买家访问 /zh/trust-center"] --> B["Next.js 按语言和 slug 查询"]
  E["运营人员在 Payload 编辑并发布"] --> C["Pages、Media、Products、Globals"]
  C --> B
  B --> D["PageTemplate 选择页面模板"]
  D --> H["RenderHero"]
  D --> R["RenderBlocks 根据 blockType 分发"]
  R --> S["服务端输出标题、步骤、产品链接"]
  R --> I["Astryx 弹窗与按钮等客户端交互"]
  B --> M["generateMetadata 生成搜索与分享信息"]
```

**Payload 决定可编辑的数据。** 例如证书有持证主体、编号、有效期和适用产品。字段配置同时影响后台表单、数据库、API 与生成的 TypeScript 类型。

**Next.js 决定请求如何变成页面。** 它解析语言与路径，按公开访问或草稿预览读取数据，选择模板，输出 HTML 和 metadata。接收询盘时，它还负责重新核对商品、保存记录、启动通知。

**Astryx 决定交互怎样呈现。** 同一份证书数据可以在图库中缩略展示，在弹窗中放大。按钮是否打开、选择了哪条 SKU 属于当前交互。证书何时过期、哪条 SKU 可供应属于业务数据。

### 3.2 一次询盘请求

```mermaid
sequenceDiagram
  participant U as 采购商
  participant UI as Astryx 与 React
  participant N as Next.js
  participant P as Payload
  participant M as 邮件服务
  U->>UI: 选 SKU 与数量，加入询价篮
  UI->>N: POST /api/rfq
  N->>P: 读取公开产品，复核规格和 MOQ
  alt 明细不再有效
    N-->>UI: 提示重新选择，不创建询盘
  else 校验通过
    N->>P: 创建 inquiries 和授权旅程
    N-->>UI: 201 和 RFQ 编号
    opt 邮件已配置并满足发送条件
      N->>M: 通知销售
      N->>M: 向客户发送回执和 PDF
      N->>P: 分别更新两项发送状态
    end
  end
```

读这两张图时注意一个差别。内容页的主要工作是读取并呈现，询价流程还包含写入和外部副作用。页面重新打开不应重复发邮件，下载产品目录也不应创建 RFQ。

### 3.3 状态应该放在哪里

| 数据 | 存放位置 | 理由 |
|---|---|---|
| 企业信息、页头页脚、悬浮工具 | Payload Globals | 全站共享，编辑一次即可复用 |
| 产品、文章、询盘、活动 | Payload Collections | 各自有多条记录、关系、权限和生命周期 |
| 页面区块顺序、条目、文案 | Pages 的 layout | 内容随页面保存，可用草稿和版本管理 |
| 弹窗、当前选项、临时输入 | React 客户端状态 | 仅服务当前交互 |
| 对比 ID、详情页指定 SKU、活动参数 | URL | 方便进入指定上下文，服务端仍需验证 |
| 询价篮 | 浏览器 localStorage | 同源持久化、跨标签页同步，不要求登录 |
| 授权选择、旅程、最近浏览 | 浏览器 sessionStorage | 局限于当前标签页，遵守授权约定 |
| 最终询价明细、通知结果 | Inquiries | 支持事后核对，不能依赖客户浏览器仍保留数据 |

<a id="model"></a>

## 04　先学会选用 Payload 的原生模型

### 4.1 从业务问题到字段类型

| 业务问题 | 采用的原语 | 本项目实例 |
|---|---|---|
| 同类对象会持续增加吗？ | Collection | Products、Posts、Campaigns |
| 整站只需要一份配置吗？ | Global | Header、Footer、BuyerTools |
| 一组固定字段属于同一对象吗？ | group | hero、link |
| 同构数据可重复、排序吗？ | array | SKU 行、流程步骤、FAQ 条目 |
| 编辑需要在不同组件间自由组合吗？ | blocks | Pages.layout、悬浮工具列表 |
| 内容要引用已有记录吗？ | relationship | 证书适用产品、产品品类 |
| 是否需要引用图片、视频或 PDF？ | upload | 指向 Media 的 file、poster、image |
| 只有文字随语言变化吗？ | localized 字段 | 产品名称、页面标题、信任区块说明 |
| 需要富文本结构和链接吗？ | richText | Lexical 的 Hero 与 Content |
| 需要把编辑表单分区吗？ | tabs | 页面首屏、内容、SEO |

**array 与 blocks 的区别最值得亲自操作。** 一条生产流程里，五步都使用「工序标题 + 内容」，因此用 array。一个信任中心中，流程、证书、视频、FAQ 各有不同字段，因此外层用 blocks。两者还能嵌套。运营人员可以调整整块位置，也可以只调整某一道工序。

### 4.2 内容复用有三个层次

- **共用渲染代码**。两个页面都用 FAQ Block，默认交互一致。改变该组件实现会影响所有引用它的页面。
- **分别保存内容**。两个页面各有自己的 FAQ 条目，修改其中一页的答案不会自动更新另一页。
- **共用一份记录**。多处引用同一 Media 或 Product 时，引用指向同一实体。若以后要求一张证书在几十个页面统一更新有效期，应将证书独立成集合，由 Block 选取。当前十个信任区块的文字和条目仍归所属 Page 管理。

排查关系字段时要看 `depth`。浅层查询可能只返回数值 ID，预览组件需要展开后的 `url`、`mimeType`，产品链接需要 `slug`。本地 API 在公共页面上要显式考虑 `overrideAccess: false`，不能把仅供后台使用的数据直接交给浏览器。

<a id="pages"></a>

## 05　Pages、模板与路由的演进

### 5.1 为什么保留两套首页

最初的代码首页用于快速验证布局、导航和演示数据，保留在 [home-lab](http://localhost:3000/zh/home-lab)。当前[正式实验首页](http://localhost:3000/zh)读取 slug 为 `home` 的 Pages 文档。对照两页，能看出修改一句文案是改源文件还是通过后台保存。

[语言根路由](src/app/%28frontend%29/%5Blocale%5D/page.tsx) 复用 [通用页面路由](src/app/%28frontend%29/%5Blocale%5D/%5Bslug%5D/page.tsx) 的默认导出和 `generateMetadata`。缺少 slug 时按 `home` 查询。原模板还保留了缺少首页文档时的静态回退，因此看到首页不代表数据库一定已有 home。

### 5.2 路由归属表

| URL | 主数据 | 编辑入口 |
|---|---|---|
| `/[locale]`、`/[locale]/about`、`/[locale]/trust-center` | Pages | 对应 Page 的首屏、页面内容和 SEO |
| `/[locale]/manufacturing-capability`、`/oem-custom-wheels`、`/contact` 等同语言页面 | Pages | 由 slug 定位文档 |
| `/[locale]/products` | 产品列表 PLP | Products、Product Categories、page-meta |
| `/[locale]/products/[slug]` | 产品详情 PDP | 对应 Product 的规格、图库、SKU 和 meta |
| `/[locale]/search`、`/[locale]/compare` | 查询与计算结果 | 代码处理交互，页面级 SEO 使用 page-meta |
| `/[locale]/rfq`、`/[locale]/rfq/basket` | 表单与询价篮 | 业务路由，提交结果进入 Inquiries |
| `/[locale]/blog` 与 `/posts` | 前者是可编辑页面，后者是模板博客列表 | 文章本身存入 Posts，分类在 Categories |
| `/[locale]/home-lab`、`/nav-lab`、`/astryx-lab` | 同语言下的实验路由 | 用来对照代码实现、导航和组件行为 |

**为什么后台改了 products 页面，前台没有变？** 项目里确实存在一条 slug 为 `products` 的 Page。具体的 `products/page.tsx` 路由优先匹配，通用 `[slug]` 接不到这次请求。编辑列表标题和描述前先分清界面文案、商品数据与页面 meta。SEO 中心也会标记这类冲突。

### 5.3 四个独立模板的实验

| 后台模板 | 演示页 | 对布局做什么 |
|---|---|---|
| wheelManufacturing | [轮毂制造](http://localhost:3000/zh/wheel-manufacturing) | 将相邻的内容与媒体按工艺说明组织 |
| tireProducts | [轮胎产品](http://localhost:3000/zh/tires) | 将内容组织为产品导购布局 |
| tireManufacturing | [轮胎制造](http://localhost:3000/zh/tire-manufacturing) | 以步骤突出生产过程 |
| customAluminum | [定制铝制品](http://localhost:3000/zh/custom-aluminum-products) | 将说明与询价表单分栏组织 |

入口是 [模板注册表](src/components/pages/templates/index.tsx)。`template` 是页面上的选择字段，各语言共用。默认模板调用 `RenderHero` 和 `RenderBlocks`。四个独立模块处理各自需要的结构，其余区块交给 [RenderBlock](src/blocks/RenderBlocks.tsx)。

当时的疑问是「改一个共享组件会不会让其他页面也变」。可以用下表判断影响范围。

| 改动 | 推荐位置 |
|---|---|
| 仅修改某一页的文案、图片或区块顺序 | 编辑该 Page |
| 同类区块需要紧凑版与展开版 | 给 Block 加 variant 选择，保留已有默认值 |
| 一组页面需要特有的分栏或区块配对逻辑 | 新增 PageTemplate 模块 |
| 所有弹窗的键盘行为都需要修正 | 修复共享预览组件，回归所有调用场景 |
| 需要筛选、分页、动态比较、提交等业务逻辑 | 独立路由或交互组件，保留可编辑的数据来源 |

性能取决于单次请求查询多少数据、客户端收到多少 JavaScript、首屏加载多少媒体。仅增加一个服务端模板文件，无法推导出页面会慢多少。判断时应比较相同数据和设备下的响应时间、资源大小及可交互时间。

### 5.4 编辑一个普通页面

进入 Pages，创建草稿，填写 title 和唯一 slug。选择默认模板，先用低强调首屏。切到「页面内容」添加 Content、Media Block 或 CTA，调整顺序。在 SEO 页签补充标题、描述和分享图。使用预览确认后发布。切换语言继续填写本地化字段。

原有五个区块分别是 `content`、`mediaBlock`、`archive`、`cta`、`formBlock`。Archive 用于聚合内容，Form Block 关联表单构建器中的表单。**表单构建器的普通提交与专用 RFQ 是两套入口**，普通联系方式表单不会天然拥有 SKU 校验、询盘编号和客户 PDF 回执。

页面的 [发布钩子](src/collections/Pages/hooks/revalidatePage.ts) 会重新验证各语言路径和页面站点地图标签。若预览有内容而匿名访问没有，先查发布状态、内容语言和实际匹配的路由。


<a id="astryx"></a>

## 06　Astryx 如何进入 Next.js 展示层

### 6.1 从两个实验页开始

[组件实验页](http://localhost:3000/zh/astryx-lab) 用来认识组件 API 和主题。[导航实验页](http://localhost:3000/zh/nav-lab) 用来观察顶部导航、语言切换和菜单组织。把它们和普通 Page 对照，可以区分组件本身、页面结构和 CMS 数据。

[全局样式入口](src/app/%28frontend%29/globals.css) 引入了 neutral 字体、reset、核心样式和主题 CSS。[AstryxProviders](src/providers/AstryxProviders.tsx) 将以下三件事放在一个地方处理。

1. Theme 使用 neutral 主题及显式 light 模式。原模板也会管理 HTML 上的 `data-theme`，两套主题初始化相互影响时可能导致页面隐藏或颜色异常。
2. InternationalizationProvider 把项目语言映射为 `en`、`zh-CN`、`th-TH`、`ar-SA`，传入方向和组件内置文案。泰语轮播有专门的覆盖文案。
3. LinkProvider 接入 Next.js Link，让组件库的导航行为与站内路由配合。

### 6.2 从一个可编辑按钮理解数据流

假设编辑在「采购组件」里把中文目录按钮改成「下载轮毂选型册」。[SiteShell](src/components/nav/SiteShell.tsx) 按 locale 读取全局配置，通过 BuyerProvider 交给下级组件。[CatalogDownload](src/components/buyer/CatalogDownload.tsx) 读取 `downloadLabel`，为空时使用内置文案。点击按钮后才打开表单。

以下是交互边界的简化示意，省略导入和校验。

```tsx
const label = tools.downloadLabel || copy[locale].download

<Button label={label + ' · PDF'} onClick={() => setOpen(true)} />
<Dialog isOpen={open} onOpenChange={setOpen}>
  <DialogHeader title={label} onOpenChange={setOpen} />
  {/* 这里才放邮箱、公司和提交按钮 */}
</Dialog>
```

实际项目里，Astryx Button 的文字用 `label`，受控 Dialog 用 `isOpen` 和 `onOpenChange`。写组件时先查本项目安装版本的 props。涉及表单要同时考虑字段标签、键盘操作、提交中状态、失败提示和重复点击。

### 6.3 哪些部分需要客户端 JavaScript

| 服务端可完成 | 需要浏览器参与 |
|---|---|
| 从 Payload 读取并裁剪公开字段 | 点击后打开弹窗、关闭后恢复操作 |
| 渲染证书日期、工艺步骤、产品链接 | 切换 SKU、数量和图库大图 |
| 计算 metadata、解析活动条件 | 访问 localStorage、sessionStorage 和滚动位置 |
| 复核商品明细、生成 PDF、发送邮件 | 触发浏览器下载、显示成功或错误状态 |

[信任区块渲染器](src/blocks/Trust/Component.tsx) 输出主体，[Preview](src/blocks/Trust/Preview.tsx) 使用 `'use client'` 处理弹窗。FAQ 使用原生 `details` 和 `summary`。关闭视频弹窗会卸载播放器。这样视频无需在用户打开页面时就全部播放。

### 6.4 本仓库的 Astryx 工作流

```bash
npx astryx build "supplier trust center with galleries and documents"
npx astryx component Dialog
npx astryx component Button
npx astryx docs layout
npx astryx doctor --built .
```

新建独立界面时按 [项目约定](AGENTS.md) 从模板开始。已有页面保留原来的框架，在内部放入组件。先查组件属性、主题和布局能力，再决定是否需要额外样式。`doctor` 做静态检查，不能验证后台是否保存成功、下载文件是否正确或视频是否可播放。

<a id="trust"></a>

## 07　信任中心：把十种采购证据放进 Pages

[中文演示](http://localhost:3000/zh/trust-center) · [English](http://localhost:3000/en/trust-center) · [ไทย](http://localhost:3000/th/trust-center) · [العربية](http://localhost:3000/ar/trust-center) · [编辑文档](http://localhost:3000/admin/collections/pages/12?locale=zh)

### 7.1 从采购商的问题组织内容

采购商查看工厂照片，想知道谁在生产。查看检测报告，想知道是哪一批、哪一种产品、依据什么标准。查看证书，想核对持证主体、范围和有效期。这些问题决定了编辑表单中需要哪些独立字段。

对于贸易商，介绍合作工厂时应区分自有能力、合作方能力和可协调的采购服务。供应商的体系证书不能自动代表所有轮毂型号通过了某项产品检测。客户名称、唛头、地址、签名和批次资料公开前应逐项检查授权。

| 区块与 blockType | 后台填写内容 | 买家可以做什么 |
|---|---|---|
| 认证证书展示墙 `certificationGallery` | 持证主体及签发机构、编号、到期日、核验网址、原件、适用产品 | 放大图片或看 PDF，核对有效期，跳转产品或核验站点 |
| 工厂实景图库 `factoryGallery` | 场景、图片、说明 | 查看生产、检测与仓储环境的细节 |
| 生产流程时间轴 `manufacturingProcess` | 工序标题和内容，按实际顺序排列 | 从材料、机加工、涂装、检测看到包装 |
| 质量检测展示 `qualityControl` | 检测项目、依据、说明、可选公开报告、产品 | 查看报告、下载并对应具体型号 |
| 出货案例 `shipmentShowcase` | 目的地、日期、包装或装柜照片、产品、说明 | 查看某次供货如何交接 |
| 客户案例 `caseStudies` | 市场、采购需求、解决方案、可选结果、产品 | 对照自己的采购问题判断适用性 |
| 视频弹窗 `videoModal` | MP4 或 WebM、封面、标题、说明 | 点击后播放，关闭后停止 |
| 常见问题 `faqAccordion` | 每条问题与答案 | 按需展开 MOQ、交期等问题 |
| 贸易保障说明 `tradeAssurance` | 条款、适用条件 | 核实验货、付款、售后如何约定 |
| 文件下载中心 `documentLibrary` | 类别、公开文件、说明、产品 | 直接预览或下载获准公开的文件 |

### 7.2 在后台重新制作一个页面

1. 进入 Pages，新建一个不同 slug 的草稿，例如 `dealer-guide-lab`。保留现有 trust-center 作为对照。
2. 选择默认模板，填写标题，在首屏选择低强调样式。进入「页面内容 → 添加 Layout」。菜单应出现五个基础区块与十个信任区块。
3. 添加「认证证书展示墙」。在引言写清资料性质。添加条目，输入持证主体和编号，从 Media 选中示例图片，再通过关系字段选择 FW-19。
4. 添加「生产流程时间轴」，建立三条工序后拖动其中一条。预览顺序编号是否随之变化。再拖动整个时间轴，观察外层 layout 顺序与内部 items 顺序互不干扰。
5. 添加「常见问题手风琴」，填写两条答案。添加「文件下载中心」，选用一份获准公开的资料。
6. 在原生编辑器切换内容语言，填写标题、引言和每条说明。四语共享条目结构，删除条目会影响其他语言。仅修改当前语言文案时不要删除整行。
7. 打开 SEO 标签，填写标题、描述和图片。先预览，再决定是否发布。若只是练习，保留草稿即可。

### 7.3 证书有效期与核验的判断

- 日期精度为天，按 UTC 日期比较，到期日当天仍在有效期范围内。超过日期显示「已过期」。未填写日期时不会凭空生成一个有效状态。
- 核验链接为可选 HTTPS 地址，校验会拒绝带账号密码的 URL。通过格式校验不代表对方机构已确认这张证书。当前示例没有伪造第三方核验地址。
- 过期示例保留预览，方便演示历史资料与状态。若业务要求过期自动隐藏、提前提醒、存储复核人，需要增加明确规则和后台任务。
- 产品关系帮助买家定位型号。它本身无法证明该证书范围涵盖每一种 SKU，编辑仍应核对原件。

### 7.4 代码如何落地

[区块定义](src/blocks/Trust/config.ts) 中每个 Block 包含本地化的 `heading`、`intro` 和可排序的 `items`。条目各有自己的字段。它们注册到 [Pages](src/collections/Pages/index.ts) 的 layout，生成 [Payload 类型](src/payload-types.ts)，再由 [RenderBlocks](src/blocks/RenderBlocks.tsx) 交给信任组件。

用下面的只读请求区分真实翻译和英文回退。文档 ID 不同时请替换。

```bash
curl --noproxy '*' -fsS \
  'http://localhost:3000/api/pages/12?locale=zh&fallback-locale=none&depth=1' \
  | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const p=JSON.parse(s);console.table(p.layout.map(b=>({type:b.blockType,title:b.heading,rows:b.items?.length})))})'
```

把 `zh` 改为 `th` 或 `ar`，再把 `depth=1` 改为 `depth=0`。第一组操作观察本地化，第二组观察关系展开。这是理解「后台已有一个文件，为什么前台拿不到 URL」最直接的练习。

### 7.5 当前示例的边界

演示中使用了自制工序示意图、过期证书样张、模拟报告、模拟出货与案例、六秒无声视频，以及当前实验轮毂目录。四语页面共享部分文件，文件本身不会被自动翻译。中文目录在其他语言页面上仍是中文样本。

[Media 配置](src/collections/Media.ts) 允许公开读取，静态文件位于 `public/media/`。**即使某个页面仍是草稿，也不要上传保密图纸、未脱敏客户单据或受限报告到这个公开媒体库。** 需要受控分发时，应单独设计私有存储、访问授权与下载审计。

<a id="globals"></a>

## 08　Header、Footer、站点设置与悬浮工具

### 8.1 从写死导航到全局管理

最初验证 UI 时可以用固定菜单。进入多语言阶段，同一导航会出现在首页、详情页、信任中心和询价页。把导航抽成 Globals 后，编辑只需维护一份结构，渲染层按语言整理链接。

| 后台入口 | 常见变更 | 代码 |
|---|---|---|
| [站点设置](http://localhost:3000/admin/globals/site-settings) | 品牌、Logo、联系方式、地址和营业时间 | [SiteSettings](src/globals/SiteSettings.ts) |
| [页头](http://localhost:3000/admin/globals/header) | 导航分组、子项、推荐内容、询价入口 | [Header](src/Header/config.ts) |
| [页脚](http://localhost:3000/admin/globals/footer) | 分组链接、外部渠道、法律链接 | [Footer](src/Footer/config.ts) |
| [悬浮工具栏](http://localhost:3000/admin/globals/floating-tools) | 联系方式、设备、路径范围和顺序 | [FloatingTools](src/globals/FloatingTools.ts) |
| [采购组件](http://localhost:3000/admin/globals/buyer-tools) | 最近浏览、预览、粘性栏、目录与横幅 | [BuyerTools](src/globals/BuyerTools.ts) |
| [询盘通知](http://localhost:3000/admin/globals/inquiry-notifications) | 销售收件人与客户回执开关 | [InquiryNotifications](src/globals/InquiryNotifications.ts) |

[siteData](src/globals/siteData.ts) 组织站点数据，[getGlobals](src/utilities/getGlobals.ts) 提供缓存读取。编辑之后前台没变化，按「实际读的是哪个 Global → 当前语言 → 保存是否成功 → 缓存是否失效」检查。换 Logo 时还要检查是否有组件仍使用演示品牌常量。

### 8.2 悬浮工具栏本身也是 Block Builder

现有工具类型包括 WhatsApp、邮件、二维码、快速询价、返回顶部和自定义链接。可以控制左右位置、桌面或手机端、页面包含或排除规则、各工具是否启用。二维码可指向当前页、WhatsApp、指定链接，也能使用上传的二维码图片。

一个可复现的设置练习是给产品页保留快速询价和 WhatsApp，给桌面端增加当前页二维码，在 RFQ 页面避免重复遮挡提交按钮。需要 LINE 时可先使用自定义链接。**按国家自动识别买家并切换 LINE 优先级**仍是后续实验方向，不能仅靠翻译按钮文字实现。

### 8.3 三类联系动作要分开

- 点击 WhatsApp 或邮件链接，只能确认用户发起了跳转。是否最终发出消息，需要对应平台反馈。
- 目录申请可产生 `catalog-leads`，表示用户请求一份资料。
- 成功写入 `inquiries` 才产生可由销售跟进的站内询盘。其采购价值仍需人工评估。

<a id="buyer"></a>

## 09　五个采购交互组件与活动匹配

| 组件 | 触发逻辑 | 编辑与验证重点 |
|---|---|---|
| [最近浏览](src/components/buyer/Recent.tsx) | 授权后进入详情或打开快速预览 | 当前标签页记忆、重复置顶、排除当前产品、可清空。默认展示 4 个，可配置 1 至 12 个 |
| [快速预览](src/components/buyer/QuickView.tsx) | 从产品列表打开弹窗 | 沿用当前匹配的 SKU，切换后可查看详情或加入询价篮 |
| [粘性询价栏](src/components/buyer/StickyBar.tsx) | 原询价按钮滚出视口上方 | 显示当前型号、SKU、数量和报价入口。滚回原按钮时收起 |
| [目录下载](src/components/buyer/CatalogDownload.tsx) | 输入邮箱并申请 PDF | 公司可选，目录产品可配置，下载申请单独记录 |
| [活动横幅](src/components/buyer/CampaignBanner.tsx) | 当前 URL 命中活动条件 | 显示本地化标题、正文、行动按钮和推荐产品 |

### 9.1 复现一条 Google 渠道活动

打开 [Campaigns](http://localhost:3000/admin/collections/campaigns)，找到 `Lab · Google / Forged wheels`。本机示例的来源为 `google`，活动为 `forged_wheels`，展示路径为 `/products`，推荐 FW-19。示例没有强制填写 medium。以下验收表说明每个参数的作用。

| 访问 | 应观察到的效果 |
|---|---|
| [普通中文目录](http://localhost:3000/zh/products) | 没有 UTM，不显示这一活动 |
| [Google 中文目录](http://localhost:3000/zh/products?utm_source=google&utm_medium=cpc&utm_campaign=forged_wheels) | 匹配，出现中文横幅 |
| [Google 泰语目录](http://localhost:3000/th/products?utm_source=google&utm_medium=cpc&utm_campaign=forged_wheels) | 匹配，出现泰语文案 |
| [Facebook 对照](http://localhost:3000/zh/products?utm_source=facebook&utm_campaign=forged_wheels) | 来源不同，不应展示 Google 活动 |
| [Google 详情页对照](http://localhost:3000/zh/products/fw-19-forged-wheel?utm_source=google&utm_campaign=forged_wheels) | 目标路径不同，不应展示限定为列表页的横幅 |

[middleware](src/middleware.ts) 从当前请求提取 source、medium、campaign 和去除语言前缀后的路径。[匹配逻辑](src/components/buyer/model.ts) 将已填写的条件一起判断。UTM 比较忽略首尾空格和大小写，开始时间包含边界，结束时间不包含边界。多条活动同时匹配，优先级高者优先，同级取最近更新者。

**展示与归因的时钟不同。** 从活动页进入详情页，当前链接可能已经没有 UTM，横幅因此消失。若访客此前已授权，同一旅程仍可保留首次来源。可以直接用这对现象理解为何活动横幅与后台来源不会总是同步出现。

<a id="sku"></a>

## 10　产品建模：品类、型号和真实 SKU

### 10.1 三层分别解决什么问题

| 层级 | 示例 | 维护内容 |
|---|---|---|
| 品类模板 | 锻造轮毂、旋压轮毂 | 参数 key、类型、单位、组别、可选值、是否必填、是否筛选或突出显示 |
| 产品型号，可理解为 SPU | FW-19 | 型号、slug、名称、介绍、图片、图库、价格区间、MOQ、交期、品类、SEO |
| SKU | DEMO-FW19-GR | 编码、是否供应、直径、宽度、PCD、ET 和表面工艺 |

[ProductCategories](src/collections/ProductCategories.ts) 支持 text、number、select、boolean。字段 key 提供稳定身份，label 负责多语言显示。比如 `finish` 可以在前台显示为「表面工艺」，数据库仍保存稳定的枚举值。修改已经投入使用的 key 前要检查现有商品值和筛选代码。

[Products](src/collections/Products.ts) 使用 `category` 指向模板，`attributeValues` 保存参数值。[动态后台字段](src/components/admin/CategoryAttributesField.tsx) 根据模板生成输入界面，[校验逻辑](src/collections/validateProductAttributes.ts) 帮助检查数据。SKU 使用原生数组。旧实验保留 `variants`、`specs` 和 `customizations` 等结构化内容，编辑时不要将这些 JSON 文本直接当 SKU 库。

### 10.2 用真实实验行解释组合筛选

| SKU | 尺寸 | PCD | ET | 表面工艺 | 可供货 |
|---|---|---|---:|---|---|
| DEMO-FW19-GR | 19 × 8.5J | 5×114.3 | 35 | 拉丝灰 | 是 |
| DEMO-FW19-BK | 19 × 8.5J | 5×112 | 42 | 哑光黑 | 是 |
| DEMO-FW20-BK | 20 × 9J | 5×114.3 | 40 | 哑光黑 | 是 |
| DEMO-FW19-OFF | 19 × 8.5J | 5×114.3 | 35 | 哑光黑 | 否 |
| DEMO-FF18-BK | 18 × 8J | 5×112 | 42 | 亮黑 | 是 |
| DEMO-FF18-BR | 18 × 8J | 5×114.3 | 38 | 古铜 | 是 |

对 FW-19 应用「19 英寸 + 5×114.3 + 哑光黑」三个条件。第一行缺少哑光黑，第二行孔距不同，第三行直径不同，第四行完全匹配但不可供货。**正确结果是零条。** 如果先分别收集直径、PCD 和颜色再判断，用户就会看到无法成交的组合。

[wheelSku.ts](src/utilities/wheelSku.ts) 中的 `matchRows` 对每一条 SKU 单独合并品类属性并求匹配。下面的伪代码只演示组合规则。

```ts
const matching = product.skus.filter(row =>
  row.available &&
  selectedDiameters.includes(row.diameter) &&
  selectedPCDs.includes(row.pcd) &&
  selectedFinishes.includes(row.finish)
)
```

实际实现还会忽略空筛选项、匹配搜索词，并支持无 SKU 的普通商品。同一字段选多个值表示「其中之一」，不同字段之间需要同时成立。`available` 是人工维护的可供货标志，无法说明仓库里实时有多少套。

### 10.3 如何增加一个测试品类

1. 在 Product Categories 建立模板，先选两三个稳定参数，例如材质、工艺和重量。设置单位、选项值以及 filterable。
2. 创建一个测试商品并关联品类。观察后台输入控件如何变化，再尝试提交缺失必填值的记录。
3. 添加图片与本地化名称，填写 MOQ 和交期。若是轮毂，添加可供货 SKU，并保留一条暂停供应的对照记录。
4. 在列表、详情和对比三个页面分别检查。模板级的显示和筛选能力可以复用，轮毂 SKU 的五维规则仍是业务代码。若扩展到轮胎，不能把胎宽、扁平比和速度等级硬塞进轮毂 ET 字段。

<a id="discover"></a>

## 11　从搜索到详情，再到产品对比

### 搜索与联想

[搜索页](http://localhost:3000/zh/search)、[快捷搜索](src/components/search/GlobalSearchCommand.tsx)、[搜索 API](src/app/api/search/route.ts) 和 [评分逻辑](src/utilities/productSearch.ts) 共同服务产品发现。试着搜索型号、名称或关键词，再切换语言观察不同文案对匹配的影响。快捷入口支持键盘操作，可试用 ⌘K。

导航中的全局搜索入口主要查询 Products。安装了 Payload 搜索插件，不意味着这个自定义产品搜索已经统一索引 Pages、Posts、Media 和全部 PDF。长文档全文检索、泰语分词和同义词库要单独验证。

### 产品列表 PLP

[产品列表路由](src/app/%28frontend%29/%5Blocale%5D/products/page.tsx) 读取品类和产品，构造可用分面与商品摘要。[ProductCatalog](src/components/catalog/ProductCatalog.tsx) 管理分类、关键字、筛选、排序、选择 SKU、快速预览和对比托盘。无可用 SKU 的已配置产品会被排除。

这里采用适合小样本的实现，当前列表读取上限为 50 个品类和 200 个产品，产品搜索也有 200 个候选的上限。将来扩展到上万 SKU，需要按数据库查询、索引、分页和聚合重新设计，不能只把上限不断调大。

### 商品详情 PDP

[详情页](src/app/%28frontend%29/%5Blocale%5D/products/%5Bslug%5D/page.tsx) 负责解析商品和关联数据。[ProductGallery](src/components/product/ProductGallery.tsx) 负责主图、缩略图和放大查看。[ProductPurchasePanel](src/components/product/ProductPurchasePanel.tsx) 管理 SKU、数量、选项、询价、加入询价篮和目录入口。

练习时看三个位置是否一致。切换 SKU 后，规格摘要应变化。继续调整数量，原询价按钮和粘性询价栏应指向相同的选择。加入询价篮后，明细还应保留完整规格。产品图片只是演示素材时，不能依赖图片颜色推断实际 SKU。

### 对比页

[对比页](http://localhost:3000/zh/compare?ids=9,10) 用 URL 中的产品 ID 决定左右列，根据品类模板的参数并集对齐并突出差异。一个型号缺少字段时，不应解释成该参数为零。对比用于缩小候选范围，具体采购仍应回到 SKU 确认。车型适配、安全认证及安装间隙不能仅凭参数相似度判断。


<a id="basket"></a>

## 12　询价篮如何把选型结果带到销售端

### 12.1 一行明细的身份

采购商买同一型号的两种颜色时，销售需要两行；同一规格分两次加入时，通常只需一行并合并数量。[篮子模型](src/components/basket/model.ts) 使用 `lineKey` 解决这个问题。

- 有 SKU 时使用产品 ID 和 SKU 编码组合识别。相同编码再次加入会累加数量。
- 无 SKU 时使用产品 ID 和排序后的选项键值组合识别。排序避免仅仅因为选项录入顺序不同而产生重复行。
- [BasketProvider](src/components/basket/Basket.tsx) 使用 `meridian.rfq.v1` 保存篮子，监听同源 storage 变化。顶部数字是明细行数，采购总件数是各行数量之和。
- 本实验最多 100 行，每行数量是 1 至 1,000,000 的整数。服务端还会检查每行产品 MOQ。当前没有将不同 SKU 合并计算混批 MOQ 的规则。

例如，第一次加入 4 件 GR，再加入 8 件 GR，最后加入 4 件 BK，应得到两行、16 件。语言切换后，同一 SKU 的身份仍由稳定编码确定。旧版无 SKU 选项使用具体值，需要留意翻译变化对匹配的影响。

### 12.2 请求中的明细是什么样

下面是一条可供货 SKU 的示例形状，仅供阅读与单元测试。它没有买家联系方式，也不会执行提交。

```json
{
  "productId": 9,
  "locale": "zh",
  "sku": "DEMO-FW19-GR",
  "quantity": 12,
  "options": [
    { "key": "diameter", "value": "19" },
    { "key": "widthJ", "value": "8.5J" },
    { "key": "pcd", "value": "5×114.3" },
    { "key": "offset", "value": "35" },
    { "key": "finish", "value": "brushed-grey" }
  ]
}
```

注意乘号 `×`、宽度的 `J` 和颜色枚举。`skuLine` 负责从已选行生成这些值。传输时保留稳定值，面向采购商的 PDF 再使用 `skuSummary` 按语言显示。

### 12.3 为什么服务端还要查一次产品

浏览器中的篮子可能放了几天。期间产品可能下架、MOQ 变化或某条 SKU 暂停供应。更重要的是，浏览器发来的表单可以被修改。不能直接拿客户端名称、价格和规格生成正式记录。

[resolveItems](src/app/api/rfq/resolveItems.ts) 被询价篮 PDF 和提交接口共用。它按以下顺序处理：

1. 校验行结构与数量范围，拒绝重复行。
2. 按明细使用的语言分组，批量读取公开产品。
3. 核对 MOQ。对 SKU 商品检查编码、可供货状态及五项规格，缺一项也会失败。
4. 对普通商品，若带有变体选项，核对对应的选项组及可选值。
5. 从服务器读到的商品信息生成型号、名称、规格和数量快照。

单品入口也有两种情形。[RfqForm](src/app/%28frontend%29/%5Blocale%5D/rfq/RfqForm.tsx) 对有 SKU 的产品构造只有一行的 `items`。无 SKU 的普通单品可以使用 `productId` 和 `quantity`。服务端不接受同时传入两种明细，也拒绝用裸 productId 跳过已配置的 SKU。旧版单品分支的数量校验跟篮子路径不同，后续可以统一。

<a id="pdf"></a>

## 13　三种下载与一份客户回执

| 操作 | 内容来源 | 是否写入业务记录 | 是否发邮件 |
|---|---|---|---|
| 信任中心下载公开文件 | Media 中已上传的文件 | 不产生目录留资或 RFQ | 否 |
| 产品中心申请目录 | 当前产品数据动态生成 | 生成成功后记录 catalog-leads | 否 |
| 询价篮导出 PDF | 当前经校验的询价明细 | 不创建 Inquiries | 否 |
| 提交询盘后收到 PDF 附件 | 已创建的 RFQ、编号与校验后的明细 | 已有 Inquiries，另更新客户回执状态 | 取决于配置与发送结果 |

### 13.1 产品目录

[目录接口](src/app/api/catalog-download/route.ts) 验证邮箱、语言、可选公司名和反垃圾字段，读取采购组件开关，按配置选取公开产品。[目录排版](src/app/api/catalog-download/render.ts) 生成 A4 内容，包含型号、图片、MOQ、交期与可供货 SKU。

默认选取已分配品类的产品。编辑可在 Buyer Tools 中手选并排序，最多 100 个。已配置 SKU 且全部不可供应的产品会跳过。实验中的 FW-19 与 FF-18 合计显示五条可供应规格。产品图若仍是占位图，导出的文件也会沿用该素材。

目录留资记录邮箱、公司、语言、请求路径、可取得的来源与活动及型号。它表示服务端已经成功生成目录并记录申请，不能证明用户打开或阅读过文件。目录表单没有邮件验证过程，填写邮箱本身也不代表同意接收营销邮件。

### 13.2 询价单 PDF

[询价 PDF 接口](src/app/api/rfq/pdf/route.ts) 接收篮子与联系人信息，调用 `resolveItems`，再交给 [渲染器](src/app/api/rfq/renderInquiryPdf.ts)。渲染使用 Node.js 环境和本机浏览器。手动导出的文件还没有正式询盘编号，客户确认附件则使用已经分配的编号。

验收时检查每行数量与规格、长名称换行、分页、阿拉伯语方向、泰语字形和纸张边缘。HTTP 200 只能说明收到了响应，还应打开 PDF 确认内容。遇到 429 先检查并发渲染，遇到 503 再检查 Chrome 路径、启动权限和字体。

**容易混淆的两种浏览器用途**：EgoLite 用于操作并验证网站。`playwright-core` 在这里是 PDF 渲染依赖。项目保留旧 Playwright 回归脚本，不影响日常优先用 EgoLite 验证。

<a id="mail"></a>

## 14　询盘入库、销售通知与客户确认

### 14.1 提交后发生了什么

读 [RFQ 路由](src/app/api/rfq/route.ts) 时，从 `POST` 向下跟踪即可。

1. 解析 JSON，检查隐藏反垃圾字段、姓名、邮箱、留言、语言和数量。留言需至少 10 个字符。
2. 核验产品或篮子明细，清理来源路径，解析可用的授权旅程。
3. 调用 `payload.create` 写入 [Inquiries](src/collections/Inquiries.ts)，初始业务状态为 `new`。
4. 正常创建返回 HTTP 201、记录 ID 与格式化编号，例如 `RFQ-0042`。这里的数字是示例。
5. 配置了发信服务时，Next.js `after` 在响应之后并行执行销售通知和客户回执。两个结果独立保存。

反垃圾蜜罐命中时可能返回模拟成功的 `RFQ-0000`，但不会建档。排查客户反馈时，应以后台实际记录为准。邮件失败时也先检查记录，避免客户重复提交。

### 14.2 在后台看什么

打开[询盘集合](http://localhost:3000/admin/collections/inquiries)，按编号找到记录。姓名、公司、国家、邮箱和留言来自表单。产品关系、SKU、规格和数量帮助销售复核需求。来源路径和旅程提供采购背景。[后台提醒](src/components/InquiryAlerts.tsx) 提供新询盘入口。

| 字段 | 可见状态 | 由谁决定 |
|---|---|---|
| `status` | new、replied、closed | 销售人员跟进并更新 |
| `notification` | disabled、pending、sent、failed | 销售通知任务 |
| `customerReceipt` | disabled、pending、sent、pdf_failed、failed、limited | 客户回执任务 |

三列分别回答「客户跟进了没有」「销售是否收到系统通知」「客户确认是否发出」。客户收到自动回执后，销售跟进状态仍然可以是 new。closed 没有区分成交和丢单，不能直接拿它统计销售额。

### 14.3 Resend 与 DNS 的实验过程

本次实验曾使用 Spaceship 管理实验域名，在 Resend 中完成发信域验证，并通过自有测试邮箱确认收信。下面记录配置逻辑，不公布实际密钥、私人收件地址或 DNS 记录值，也不据此推断当前外部服务状态。

1. 在 Resend 中添加要使用的域名或发信子域，查看该域专属的 DNS 验证要求。
2. 在实际托管 DNS 的控制台添加面板给出的名称、类型、值及优先级。区分根域和子域，核对 DKIM、SPF 或退信相关记录，不覆盖已有业务收信配置。
3. 等待 Resend 面板核验通过。使用该域下可用的 From 地址，在服务端配置 `RESEND_API_KEY` 与 `RESEND_FROM`。密钥不能使用 `NEXT_PUBLIC_` 前缀。
4. 重新加载开发服务，进入[询盘通知](http://localhost:3000/admin/globals/inquiry-notifications)，设置销售团队收件人，确认是否给客户发送 PDF。
5. 使用自己控制的邮箱做一次受控提交，核对 RFQ 编号、销售邮件、客户回执及 PDF。最后检查两条后台状态和收件箱中的实际结果。

[发信适配器](src/utilities/inquiryEmail.ts) 优先使用完整的 Resend 配置，其次使用可用的 SMTP。销售通知将客户邮箱放在 Reply-To，便于销售直接回复。客户邮箱不应冒充发信域的 From。

### 14.4 客户回执如何独立工作

[customerReceipt.ts](src/app/api/rfq/customerReceipt.ts) 根据提交语言选取主题和正文，生成带编号的 PDF，再作为附件发送。销售收件人可以留空，客户确认由独立开关控制。历史询盘不会因重新启用开关而自动补发。

当前限制逻辑检查同一邮箱过去一小时内较早的 pending 或 sent 记录，已有五条时后续自动回执标为 limited，询盘仍可保存。这项限制不能替代完善的反滥用和队列系统。

`sent` 只表示发送服务接受了请求。若系统显示已发但对方没有收到，下一步检查提供商日志、投递事件、退信以及收件箱过滤。当前 `after` 任务也没有持久化重试保证，进程异常退出后应检查长期 pending 的记录。

<a id="journey"></a>

## 15　UTM、访客行为和询盘来源

### 15.1 为什么以询盘为中心看旅程

销售打开 RFQ，最想知道客户从哪里来、对哪些产品感兴趣、最后真正提交了哪些规格。当前实现把访客允许记录的片段附在询盘中。它适合逐条复盘已经提交的客户，不覆盖所有未提交的匿名访客。

| 参数 | 示例 | 解释 |
|---|---|---|
| `utm_source` | google、facebook | 来源平台 |
| `utm_medium` | cpc、social | 投放媒介 |
| `utm_campaign` | forged_wheels | 活动名称 |
| `utm_content` | hero_a | 广告内容或素材版本 |
| `utm_term` | forged_wheel | 投放词标记，勿放个人资料 |

[带参数的泰语入口](http://localhost:3000/th/products?utm_source=google&utm_medium=cpc&utm_campaign=forged_wheels&utm_content=hero_a) 可以同时演练泰语文案、活动展示和首次来源。这里的 UTM 是传入标签，不是广告平台签发的身份证明。

### 15.2 一次授权访问怎样保存

- [Consent](src/components/journey/Consent.tsx) 提供选择。允许后从当时页面开始记录，拒绝或撤回会清掉当前标签页的旅程和最近浏览记录。
- [session](src/components/journey/session.ts) 把首次触点和事件保存在 sessionStorage。30 分钟无活动后开始新旅程，最多保留最近 50 条事件。成功提交后清理本次轨迹。
- [服务端归因](src/app/api/rfq/journey.ts) 检查时间顺序、有效期、路径和商品。首触点超过 24 小时的快照不会作为有效旅程保存。来源优先使用 utm_source，其次是外部引荐域名，最后为 Direct / Unknown。
- [访客旅程后台](http://localhost:3000/admin/journeys) 可按来源筛选、搜索型号、客户、活动和编号，并查看访问时间线与最终询价明细。

例如，客户看过 FW-19 和 FF-18，却只提交 FF-18，销售可以询问另一款是否还需比较，报价时仍以提交明细为准。关闭当前标签页、换设备或拒绝授权后，无法依靠这套机制还原所有历史。撤回当前访问记录不会删除已经写入的历史询盘。

当前旅程实现不主动保存 IP、浏览器指纹、完整引荐网址或自由搜索词。服务器访问日志与其他平台的记录需要分别评估。正式运营还要制定保留期限、访问权限和删除流程。

### 15.3 如何解释数据

| 事件 | 业务含义 | 当前能否从 Inquiries 单独得到 |
|---|---|---|
| 浏览某款轮毂 | 对商品产生兴趣 | 只能查看已提交且已授权的关联轨迹 |
| 点击 WhatsApp 或 LINE | 有沟通意向 | 不能据此断定已发消息 |
| 请求下载目录 | 有资料需求 | 查 Catalog Leads |
| 提交有效 RFQ 表单 | 产生一条站内询盘 | 可以按实际记录统计 |
| 销售认定为有效采购线索 | 具备可跟进的采购需求 | 尚需明确的资格字段与人工判定 |
| 签约成交、复购 | 产生实际业务结果 | 需要订单、CRM 或其他业务数据 |

如果要计算「Google 询盘中有多少条属于有效采购线索」，必须先定义并记录有效线索。如果要算「Google 访客转询盘率」，还需要同一时间范围、同一口径的访问分母。只看旅程列表无法得到后者。更多演练见[访客旅程专题](docs/inquiry-journeys.md)。


<a id="locale"></a>

## 16　多语言：同一个「中文」可能指四件事

最初后台的 Locale 选择器容易让人误以为界面已经切换到中文。后来项目同时配置了内容本地化与后台界面翻译。理解它们的独立性，才能解释为什么英文后台也能编辑泰语产品。

| 层 | 决定什么 | 示例 |
|---|---|---|
| Payload `localization` | 当前读写哪种语言的字段值 | 同一条 Product 的中文名称和泰语名称 |
| Payload `i18n` | 管理员所见的按钮、字段标签和菜单 | 在界面语言偏好中选择中文 |
| Next.js locale 路由 | 当前访问哪个语言版本 | `/zh/products` 与 `/th/products` |
| Astryx 与业务文案 | 弹窗、按钮、快捷搜索及读屏提示 | 组件消息、语言字典、Global 覆盖值 |

在 [payload.config.ts](src/payload.config.ts) 中，内容语言为 en、zh、th、ar，默认内容语言是 en，允许回退。阿拉伯语标记 RTL。后台支持同样四种语言，后台回退语言为 zh。[locales.ts](src/utilities/locales.ts) 负责前台的语言码、方向和组件语言映射。

### 16.1 如何判断某个字段到底翻译了没有

1. 在原生编辑器选择英文内容，查看产品名称与交期。再切到泰语，比较对应字段。
2. 在[翻译管理中心](http://localhost:3000/admin/translations?source=products) 打开同一产品，选择「仅看缺译」，核对四列原值。
3. 对照下面两次只读请求。第一条按站点正常规则读取，第二条禁止回退。只有存在缺译时结果才会不同。

```bash
curl --noproxy '*' -fsS 'http://localhost:3000/api/products/9?locale=th&depth=0&select%5Bname%5D=true'
curl --noproxy '*' -fsS 'http://localhost:3000/api/products/9?locale=th&fallback-locale=none&depth=0&select%5Bname%5D=true'
```

**前台有文字、字段有独立译文、译文经过审核**是三个不同判断。第一个可能来自英文回退，第二个只说明有值，第三个需要审核记录或人工核对。

### 16.2 哪些字段应该共享

通常共享 SKU 编码、数值尺寸、产品关系、区块顺序、证书编号和有效期。名称、描述、工序说明、FAQ 答案和 SEO 标题可按语言保存。具体以字段配置中的 `localized` 为准，不能假设选择 Locale 会自动复制整份页面。

当前信任区块的标题和条目说明有本地化设置。早期 Hero、Content 中的一些富文本字段仍属共享结构，编辑前要检查对应 schema。若要求每种语言自由更换图片或采用完全不同的布局，需要显式设计媒体或布局的本地化策略。

### 16.3 翻译中心覆盖到哪里

[来源列表](src/components/admin/translations/labels.ts) 登记了 Pages、Products、Product Categories、Page Meta、站点设置、页头、页脚、采购组件、推广活动与悬浮工具栏。[字段映射](src/components/admin/translations/data.ts) 决定每类记录有哪些可见单元格。

目前 Pages 在四语矩阵中登记的是 `title`、`meta.title`、`meta.description`。**十个新信任区块的内部文案要在原生 Pages 表单切换内容语言编辑。** 它们已经支持本地化，但尚未逐项接入自定义四语矩阵。要扩展矩阵，还要处理不同 blockType 的路径、数组行身份和并发修改。

切换到阿拉伯语时，除检查文案外，还要看导航方向、浮动工具、表格、标点、型号、电话号码和 PDF。类似 `DEMO-FW19-GR` 的代码应保持可辨认的顺序。泰语则重点看断行、字体、按钮宽度和长句。

<a id="review"></a>

## 17　AI 翻译与内容审核

### 17.1 两条编辑路径

**人工直改**适合已经审定的译文。进入四语表格，选中字段，修改目标语言，保存。Pages 的修改进入草稿，再去原生页面确认发布。其他配置可能直接影响前台，保存前注意当前来源与语言。

**生成候选并审核**适合批量补缺。下面以英译泰为例。

1. 打开一个英文已有内容、泰语仍缺失的产品。选择源语言 en 和目标语言 th。
2. 展开 AI 翻译与审核，先选一个字段。生成候选后检查数字、品牌、PCD、ET、单位、网址和占位符。
3. 需要修改时先保存候选译文，再进入[审核集合](http://localhost:3000/admin/collections/translation-reviews)。核对原文、译文和目标字段。
4. 通过后复查目标记录，退回则保持原内容。若原文已变或目标字段被其他编辑填入，刷新后重新评估，避免覆盖较新的内容。
5. 批量处理时，检查缺译统计与正在审核的任务。停止批次不会自动删除已建立的任务。

当前候选流程跳过结构化 JSON、缺失的数组行以及同字段同语言的重复待审任务。审核实现见 [TranslationReviews](src/collections/TranslationReviews.ts)。当前管理员可以自行审核，尚未建立译者与审批人的职责分离。

### 17.2 本地翻译引擎

[本机翻译设置脚本](scripts/setup-translation.py) 与 [翻译执行脚本](scripts/translate-local.py) 对应 Python、CTranslate2、SentencePiece 和模型资源。已有配置无需重复安装。需要重建时先读[翻译与审核实验](docs/translation-review.md)，核对 Python 版本、模型下载与磁盘空间。

英中、英泰、英阿各有双向模型。中文到泰语等路径通过英文中转，误差可能叠加。服务端接口只接受已登录的 Payload 用户。一次本机批量推理最多 100 个字段，单字段 8,000 字符，总计 32,000 字符。浏览器端备选能力还依赖实际浏览器支持和已下载语言包。

技术翻译可以用一个反例验收：若译文把 `5×114.3` 变成 `5×112`，即便语法自然也必须退回。尺寸、工艺、MOQ 和交期应以产品数据与业务审核结论为准。

<a id="seo"></a>

## 18　SEO 从内容字段到公开 HTML

### 18.1 为什么选择混合方案

| 页面 | 元数据主来源 | 代码读取 |
|---|---|---|
| 普通 Page、首页、信任中心 | 文档内的 meta | `generateMetadata` 调用 [generateMeta](src/utilities/generateMeta.ts) |
| 商品详情 | 当前 Product 的 meta，部分字段回退产品描述和主图 | PDP 的 generateMetadata |
| 博客文章 | Post 自身的 meta | 非本地化文章路由 |
| 产品列表、对比、搜索、RFQ 等代码页面 | [page-meta 集合](http://localhost:3000/admin/collections/page-meta) | [buildPageMetadata](src/utilities/pageMeta.ts) 按 route 与 locale 查询并使用默认值 |

当前 page-meta 的八个 route key 是 `products`、`compare`、`rfq`、`search`、`legal`、`nav-lab`、`astryx-lab`、`home-lab`。一个路由键可以有四语字段。新增一个普通 Page 通常无需再建一条 page-meta，嵌套业务路由也不会自动拥有独立的 route key。

### 18.2 官方 SEO 字段与 Next.js 的分工

Pages 使用 `@payloadcms/plugin-seo/fields` 的原生字段。OverviewField 提供概览，MetaTitleField、MetaDescriptionField、MetaImageField 负责录入，PreviewField 提供预览。SEO 标签组织这些字段并保存到 `doc.meta`。前台只读取数据，无需把后台字段组件渲染到买家页面。

当前通用标题优先取 `meta.title`，再取文档标题和演示品牌。代码会处理 Meridian 后缀。代码路由的标题拼接策略与普通页面略有不同。更换品牌时，除了 Site Settings，还应搜索元数据生成函数、分享图和邮件中的固定名称。

[seoRoutes](src/utilities/seoRoutes.ts) 构造 canonical 和各语言替代地址，英文为 x-default。普通语言路由去掉 UTM 后仍应指向相同规范地址。替代 URL 存在并不保证对应语言内容已完整翻译。

### 18.3 在 SEO 中心做一次闭环检查

1. 打开 [SEO 管理中心](http://localhost:3000/admin/seo)。先看来自 pages、products、page-meta 和 posts 的字段清单。Posts 目前按单语言路径处理。
2. 查找缺少标题、描述、社交图及重复标题的记录。注意草稿、路由冲突与字段回退。
3. 打开对应原生文档编辑，保存并按需要发布。避免仅修改被代码路由遮住的 Page。
4. 运行公开页面检查。[审计逻辑](src/components/admin/seo/audit.ts) 使用不携带登录凭据的请求读取 HTML，核对标题、描述、OG、H1、图片 alt、canonical、hreflang 和 JSON-LD 等项目。
5. 对照 [Sitemap 索引](http://localhost:3000/sitemap.xml)、[页面地图](http://localhost:3000/pages-sitemap.xml)、[文章地图](http://localhost:3000/posts-sitemap.xml)。若索引域名和当前访问域名不一致，先核对公开站点 URL。
6. 修改后重新扫描。公开 HTML 正确、站点地图包含 URL、搜索引擎真正收录是三个阶段，最后一个阶段需要站外证据。

[页面地图实现](src/app/%28frontend%29/%28sitemaps%29/pages-sitemap.xml/route.ts) 收录公开 Pages、产品详情、产品中心、legal 等，刻意略过搜索、对比、询价和实验路由。看到 Sitemap 缺项先判断页面是否应收录。演示信任中心是已发布的普通 Page，将来若把实验库用于公开站点，务必先撤下或替换示意资料。

<a id="mcp"></a>

## 19　Payload MCP 在内容维护中的位置

同一批数据可以从多个入口访问。选择入口时先问谁在操作，以及谁负责校验。

| 入口 | 适用场景 | 要检查的边界 |
|---|---|---|
| Payload Admin | 编辑、排序、预览、审核、运营跟进 | 登录、角色、字段权限 |
| Local API | Next.js 服务端读取、批处理、建档 | 公开读取显式检查访问控制，批处理控制写入范围 |
| REST API | 浏览器侧查询、翻译中心、外部集成 | 登录状态、请求参数、字段选择与分页 |
| 自定义 Route Handler | RFQ、PDF、目录留资、翻译 | 专用校验、防滥用、外部副作用 |
| MCP | 让支持协议的客户端按工具权限查询或维护内容 | 工具白名单、密钥能力、语言、草稿和审计 |

[插件注册](src/plugins/index.ts) 中的 MCP 端点为 `/api/mcp`，使用 POST 和 Bearer key。后台 MCP API Keys 集合用于管理访问密钥。直接在浏览器地址栏打开一个 GET 地址不能验证 MCP 工具是否可用。

本实验显式开放了 Pages、Posts、Products、Product Categories、Media、Categories、Page Meta 的查询、创建与更新能力，关闭这些集合的删除。Inquiries 配置查询和更新。Globals 中开放了浮动工具、Header 和 Footer 的查询与更新。**新建集合或 Global 不会因此自动得到同样的 MCP 权限**，实际可调用的工具还要看所用密钥。

推荐先用只读任务验证，例如查找 `trust-center` 的四语标题、列出哪些商品缺少英文描述、核对指定产品的 SKU。再在隔离副本上演练一次受限草稿修改，回读字段并复核预览。不要把询盘里的真实客户信息作为普通内容样例导出到外部系统。

[已有冒烟脚本](scripts/mcp-smoke-test.ts) 会创建临时密钥、执行检查并在清理阶段删除该密钥。运行前阅读脚本，注意可选写入分支。遇到中断，应回到后台确认本次临时密钥是否清理，不能误删其他客户端使用的密钥。

<a id="extend"></a>

## 20　下一次新增组件，先按什么顺序做

### 20.1 场景练习：增加「包装方式」区块

这是扩展设计练习，尚未作为第十六个区块注册。采购商想知道单箱件数、外箱尺寸和毛重。先判断这些字段是否参与运费计算。如果只做图文说明，可以使用页面区块。如果后续要自动计算 CBM 和装柜量，尺寸与重量应由 Product 或 SKU 维护，区块只负责选择与展示。

```ts
import type { Block } from 'payload'

export const PackingGuide: Block = {
  slug: 'packingGuide',
  interfaceName: 'PackingGuideBlock',
  fields: [
    { name: 'heading', type: 'text', localized: true, required: true },
    { name: 'description', type: 'textarea', localized: true },
    { name: 'product', type: 'relationship', relationTo: 'products', required: true },
  ],
}
```

上述示意只定义结构。要把它真正接入项目，需要完成以下步骤。

1. 先检查是否能复用 Content、Media 或现有信任区块。只有新增业务结构或行为时才需要新增块类型。
2. 编写 Block 配置，给稳定 slug 和字段设计明确含义，提供后台标签。明确单位、本地化、必填项、数据范围和访问权限。
3. 注册到 Pages 的 layout。先备份数据库，再同步开发环境 schema。不要手改 `payload-types.ts`。
4. 运行 `npm run generate:types`。涉及后台自定义组件注册时，按需运行 `npm run generate:importmap`。
5. 在 RenderBlock 的 switch 增加明确分支。当前 default 处理十个信任区块，新结构不能直接套用它们的 items 模型。
6. 在服务端解析 product 关系，妥善处理浅层 ID、记录不可见和媒体缺失。仅给需要交互的部分增加客户端边界。
7. 使用 Astryx 的现有基础组件。检查默认模板和四个独立模板的分发路径。需要矩阵翻译时另行登记字段，不能只写 localized。
8. 用草稿测试新增、复制、重排、保存、再次打开、四语切换、移动端、公开访问和旧页面回归。最后决定是否开放 MCP 或增加统计。

### 20.2 一次改动该查哪些文件

| 需求 | 第一处 | 第二处 |
|---|---|---|
| 后台新字段、区块或权限 | [Payload 配置](src/payload.config.ts) | [Pages](src/collections/Pages/index.ts) 或对应集合 |
| 页面块有数据但不显示 | [RenderBlocks](src/blocks/RenderBlocks.tsx) | [模板注册表](src/components/pages/templates/index.tsx) |
| 采购组件按钮与开关 | [BuyerTools](src/globals/BuyerTools.ts) | [buyer 组件](src/components/buyer/) |
| 组合筛选与 SKU 传值 | [wheelSku](src/utilities/wheelSku.ts) | [ProductCatalog](src/components/catalog/ProductCatalog.tsx) |
| 旧篮子为什么不能提交 | [篮子模型](src/components/basket/model.ts) | [服务端复核](src/app/api/rfq/resolveItems.ts) |
| 客户收不到附件 | [客户回执](src/app/api/rfq/customerReceipt.ts) | [PDF 渲染](src/app/api/rfq/renderInquiryPdf.ts) |
| 来源与提交内容对不上 | [浏览器旅程](src/components/journey/model.ts) | [服务端归因](src/app/api/rfq/journey.ts) |
| 新字段未出现在翻译中心 | [来源标签](src/components/admin/translations/labels.ts) | [字段映射](src/components/admin/translations/data.ts) |
| 修改 SEO 后公开标题没变 | [普通文档元数据](src/utilities/generateMeta.ts) | [代码路由元数据](src/utilities/pageMeta.ts) |


<a id="verify"></a>

## 21　怎样验证一次实验真的成功

### 21.1 先读数据，再看页面，最后核对副作用

一个显示成功的绿色提示无法证明后台已保存、邮件已投递或客户收到的附件正确。建议每次实验保留四类证据。

| 证据 | 示例 |
|---|---|
| 输入 | 活动 URL、内容语言、示例 SKU、采购数量、是否授权 |
| 交互 | 哪个按钮触发、显示什么、切换语言或刷新后是否保留 |
| 服务端结果 | HTTP 状态、对应记录 ID、结构化明细、是否创建额外记录 |
| 最终产物 | 公开 HTML、PDF 实际内容、收件箱邮件与附件、后台跟进状态 |

对外分享截图或报告前遮挡邮箱、电话、真实客户需求、API Key、Cookie 和管理员身份信息。

### 21.2 本地检查命令

以下命令都从项目根目录运行。第一组检查不会主动发起真实 RFQ。

```bash
node_modules/.bin/tsc --noEmit --pretty false
node_modules/.bin/vitest run tests/int/{buyer-tools,journey,review,seo,translations,trust,wheel-sku}.int.spec.ts
npx astryx doctor --built .
```

整理本手册时，第二条命令的七组业务测试共 25 项通过。它们覆盖 [SKU 组合](tests/int/wheel-sku.int.spec.ts)、[采购组件](tests/int/buyer-tools.int.spec.ts)、[信任区块](tests/int/trust.int.spec.ts)、[旅程](tests/int/journey.int.spec.ts)、[SEO](tests/int/seo.int.spec.ts)、[翻译](tests/int/translations.int.spec.ts) 和 [审核](tests/int/review.int.spec.ts)。这些检查不能替代真实浏览器和受控邮件验证。

`npm run test:int` 还包含会初始化 Payload 的 API 测试，先核对测试环境指向哪份数据库。`npm run test:e2e` 保留既有 Playwright 回归方式，使用前阅读测试内容，隔离有写入、通知或真实发信风险的路径。`npm run build` 包含 Next.js 构建及后续站点地图生成，不是单纯的类型检查。

### 21.3 EgoLite 浏览器验证

本项目优先通过 EgoLite 观察网页。先读取本机版本用法，按其说明管理任务空间。下例只读检查页面，不登录、不点提交、不调用邮件接口。每次独立演练使用新的任务名，继续同一任务时复用原空间 ID。

```bash
~/.local/bin/ego-browser skill
~/.local/bin/ego-browser nodejs <<'EOF'
const task = await taskSpace('README 信任中心只读检查')
const p = task.page('p1')
console.log('TaskSpace', task.spaceId)
await p.goto('http://localhost:3000/zh/trust-center', { timeout: 180000 })
await p.waitForSelector('[data-trust=faqAccordion]')
console.log(await p.evaluate(() => ({
  title: document.title,
  blocks: Array.from(document.querySelectorAll('[data-trust]'), el => el.dataset.trust),
  products: Array.from(document.querySelectorAll('[data-trust] nav a'), a => a.textContent),
  downloads: document.querySelectorAll('[data-trust] a[download]').length
})))
await task.finish({ keep: [] })
EOF
```

在当前演示数据下，应能看到十种 blockType。若浏览器导航在 load 前超时，先查看现有页面的 URL、readyState 和服务日志。页面内容可见时，客户端脚本可能尚未接管按钮。不要因超时立刻重复提交表单。

### 21.4 手动回归清单

| 场景 | 具体操作 | 通过标准 |
|---|---|---|
| 页面搭建 | 打开页面内容，点添加 Layout | 五个基础区块和十个信任区块均可选 |
| 内容独立 | 在新草稿改一条 FAQ，查看旧页面 | 旧页面的独立答案不变 |
| 语言回退 | 对同一记录比较默认查询与禁用回退 | 能区分原译文、缺译与回退 |
| 四个模板 | 对照工艺、导购、步骤、分栏页面 | 模板各有结构，原有块能继续显示 |
| 证书状态 | 打开信任中心的演示证书 | 显示已过期，FW-19 链接正确 |
| 视频与下载 | 打开视频，等待实际播放，再下载 PDF | 播放时间前进，关闭后停止，文件可打开 |
| SKU 反例 | 选 19 英寸、5×114.3、哑光黑 | 不会把暂停供应行当作正常可购规格 |
| 数量与去重 | 同规格加两次，再加另一颜色 | 相同项合并，颜色不同保留两行 |
| 旧数据 | 在测试副本中让一条已入篮 SKU 暂停供应 | PDF 和提交都拒绝无效明细 |
| 渠道匹配 | 对照 Google、Facebook 和无参数链接 | 指定 Google 横幅只在条件满足时出现 |
| 隐私 | 新标签页拒绝记录，再尝试预览产品 | 不保存授权旅程和最近浏览，仍可选品 |
| 目录申请 | 在测试环境用自有地址下载 | 有目录留资，没有新 RFQ，未触发询盘邮件 |
| 正式提交 | 在隔离环境用自有邮箱提交 | 编号与后台一致，销售通知与客户回执单独核验 |
| SEO | 修改一个页面的 meta 并发布 | 匿名 HTML、规范链接及后台扫描结果一致 |
| 移动与 RTL | 缩窄视口并切到阿拉伯语 | 弹窗可关闭，底部按钮不遮住表单，规格码可读 |

### 21.5 今天已实际验证的范围

实验过程中已在 EgoLite 中查看后台的新增区块菜单、中文信任中心十个区块、预览弹窗、视频播放和 PDF 下载。下载文件与示例目录文件执行过字节比对。四语内容写入已核对，其他三种语言仍建议按上表完整做一次界面回归。采购组件实验还验证了 UTM 命中、快速预览、最近浏览、粘性询价与目录留资。

此前受控邮件实验已经由收件人确认成功。本次整理 README 没有再次发送邮件。这些是本地实验记录，无法替代公开环境的压力测试、权限审查、数据合规检查或邮件投递监控。

<a id="limits"></a>

## 22　排错、知识复盘与后续实验

### 22.1 把今天踩过的问题变成排查顺序

| 症状 | 先检查 | 再处理 |
|---|---|---|
| Pages 列表只有日期 | 当前用户 Columns 配置 | 显示 title、template、slug 和状态，再决定是否调整字段 |
| 更新首页没有变化 | 修改的是 home 还是 home-lab | 核对 slug、草稿、语言和缓存 |
| 修改 products Page 没有效果 | 具体代码路由是否优先 | 分别去产品集合、page-meta 和 PLP 组件处理 |
| 改了中文界面但商品仍英文 | 管理语言和内容语言 | 禁用 fallback 读取，检查字段是否 localized |
| 翻译中心找不到新区块 | 检查字段映射 | 先用原生编辑器切换内容语言，后续扩展映射 |
| 前台读得到新字段，后台表单却空白 | 数据、schema、类型、import map 是否一致 | 检查开发服务热更新缓存，保存工作后重载对应服务 |
| SQLite 出现 SQLITE_BUSY | 是否有多个进程同时同步或写库 | 暂停重复写入，检查锁、WAL 和备份，再核对整条记录 |
| 页面只出现部分区块 | REST 中 layout 的长度和条目是否完整 | 检查是否发生写入中断，再看模板分支与关系深度 |
| 点击预览没响应 | 客户端是否已完成加载、控制台是否报错 | 检查弹窗开关、媒体类型、请求状态与授权 |
| 预览 PDF 失败 | Chrome 路径、可执行权限、字体 | 查看渲染错误、负载与素材是否存在 |
| 询盘存在但没有邮件 | 两个发送状态、服务配置、收件人和回执开关 | 分别排查 PDF 失败、发送限制和投递日志 |
| 归因显示未知 | 授权时机、同标签页、UTM 和首次触点 | 检查空闲超时、快照年龄及服务端校验 |
| SEO 扫描超时 | 当前公开页面是否可匿名打开 | 区分开发编译延迟、重定向和实际 HTML 问题 |

信任中心实验中出现过一个很有价值的反例。开发环境第一次写入多语言页面时发生 SQLite 锁冲突，部分字段已出现，但 layout 不完整。最终使用备份核对、恢复 WAL、经 Payload Local API 重新写入示例，并分别检查语言、区块数量、关联数据与后台编辑器。**只看到一条 Page 记录并不能证明全部嵌套数据都已写好。**

以下是只读诊断，不会修改业务内容。

```bash
sqlite3 payload.db 'PRAGMA journal_mode; PRAGMA integrity_check; PRAGMA foreign_key_check;'
sqlite3 payload.db 'SELECT id, slug, template, _status FROM pages ORDER BY id;'
curl --noproxy '*' -fsS 'http://localhost:3000/api/search?locale=zh&q=FW-19&limit=3'
```

健康数据库的 integrity_check 应返回 ok，foreign_key_check 不应返回违规行。它们只能检查数据库层面的一致性，不能确认每种语言都填写完整。不要为了消除开发报错就删除数据库、重跑全部 seed 或清空媒体目录。

### 22.2 今天的实验是怎样一步步演进的

| 阶段 | 最初的问题 | 得到的设计经验 |
|---|---|---|
| 1. 首页与命名 | 为什么后台看不到清晰的页面名称 | 列设置、文档标题、URL 和 SEO 标题是四个概念 |
| 2. 原生内容页 | 能否让 CMS 驱动前台 | Pages 持有内容，通用路由负责读取和分发 |
| 3. Astryx 与四个模板 | 修改一处会影响哪些页面 | 用数据隔离文案，用模板隔离布局，用基础组件复用交互 |
| 4. 自由组合 | 新增页面是否必须写代码 | 组合已注册 Blocks 无需新路由，新能力需要 schema 和渲染实现 |
| 5. 全站配置 | Header、Footer 和联系工具怎样管理 | Globals 管共享内容，工具列表可继续使用 Blocks |
| 6. 产品建模 | 为什么多选筛选出现不存在的规格 | 品类定义规则，SKU 行决定实际组合 |
| 7. 采购流程 | 如何一次询问多款产品 | 用结构化明细传递需求，服务端复核，保留快照 |
| 8. 邮件和资料 | 下载、通知与回执能否独立失败 | 先落库，分别记录外部操作结果 |
| 9. 多语言与 SEO | 如何发现回退、缺译和错误页面 | 同时检查原始字段、发布状态和匿名前台 |
| 10. 来源与增长 | 广告展示、访问与询盘如何关联 | 分开当前 UTM、授权旅程及实际提交 |
| 11. 五个采购组件 | 哪些交互可以减少重复操作 | 复用同一套 SKU、采购篮和全局开关 |
| 12. 十个信任区块 | 买家如何核对供应商能力 | 让证据关联具体产品、范围、日期和原始材料 |

### 22.3 哪些能力值得继续做

下面的条目属于后续实验，不应当作已交付功能介绍给买家。

| 下一项 | 可以复用什么 | 首个验收问题 |
|---|---|---|
| SKU 批量选择矩阵 | skus、matchRows、lineKey | 一个表格能否只展示存在且可供应的组合，并一次加入多行 |
| Excel 粘贴与 CSV 询价 | resolveItems、询价篮 | 未知 SKU、重复行、低于 MOQ 能否逐行纠正 |
| 询价篮分享链接 | 结构化采购明细 | 如何生成可撤销、有期限且不暴露联系方式的只读清单 |
| 样品申请 | 产品关系、专用表单和邮件适配器 | 样品数量、费用和寄送地址如何与批量询盘分开 |
| CBM 与装柜估算 | 品类参数、SKU、数量、PDF | 能否统一单位、包装件数和毛重，并标出缺失数据 |
| 证书主档与到期提醒 | Media、关联产品、信任 Blocks | 同一证书能否一处更新、多处生效 |
| 运营审核与线索管理 | 翻译审核、Inquiries、旅程 | 能否分配责任人，记录有效性、原因与跟进历史 |
| 正式应用的可靠性 | 环境配置、访问控制、通知状态 | 能否隔离数据、验证备份恢复、限制滥用、重试并避免重复通知 |

### 22.4 继续阅读

- [Astryx 与 Payload 的早期实验](docs/astryx-payload-experiment.md) 记录初始探索。早期路由和数据数量以当前代码为准。
- [Payload 原生能力实践](docs/payload-native-best-practices.md) 适合继续研究字段、生命周期和模型选择。
- [外贸 B2B 组件与内容地图](docs/b2b-component-map.md) 包含需求调研与候选功能。阅读时区分规划项和已实现项。
- [翻译与审核实验](docs/translation-review.md) 记录本机环境和候选审核细节。
- [访客旅程与询盘来源](docs/inquiry-journeys.md) 记录授权、留存和归因范围。
- [项目原始模板说明](README.payload-template.md) 保留上游模板的使用背景，具体版本和启动命令以当前项目为准。

---

**复盘题**：明天业务同事说「我想给泰国经销商做一页锻造轮毂采购指南」，你会先写一个新路由吗？

先尝试创建一条 Page，使用已有模板，组合工艺流程、质检报告、FAQ、目录资料和询价入口。关联已有产品，填写泰语内容与 SEO，预览后用带 UTM 的链接演练。若需求进一步变成「在这页动态挑选所有符合指定孔距的可供应 SKU 并批量加入询价篮」，就有了明确的新开发任务。前者检验内容模型是否好用，后者检验交互和校验逻辑能否复用。这正是整个实验项目要回答的问题。

