# AstryxPayloadLab

**Payload × Next.js × Astryx 的模块化 B2B 采购站样板**

从多语言产品目录、SKU 选型、产品对比、询价篮，到 RFQ PDF、邮件回执、来源归因与移动端体验，这个仓库把一条完整的海外询盘路径拆成可阅读、可测试、可替换的模块，用来学习 **Payload 原生内容建模 + Next.js App Router + Astryx 组件库** 如何协作。

> 这是学习与验证用的本地实验项目，不是可直接上线的商业站点。页面中的价格、交期、供应商指标、证书和案例均为演示数据，不构成真实供应承诺；项目不包含在线支付、库存锁定或订单履约。

**快速导航**：[快速开始](#quick-start) · [功能地图](#features) · [架构与模块](#architecture) · [移动端体验](#mobile) · [验证](#verify) · [文档索引](#docs) · [已知边界](#limits)

---

<a id="quick-start"></a>
## 快速开始

需要 Node.js `^22.23.5 || ^24.22.3 || >=26.13.1`（以 `package.json` 的 `engines` 为准）。

```bash
git clone https://github.com/coyafky/AstryxPayloadLab.git
cd AstryxPayloadLab
npm ci
node scripts/init-local.mjs   # 生成 .env：本地 SQLite + 随机密钥，默认不发邮件
npm run dev
```

打开：

- 前台：<http://localhost:3000/zh>（也可切换 `/en`、`/th`、`/ar`）
- 后台：<http://localhost:3000/admin>

首次进入后台会引导创建管理员；也可以在停止开发服务后，用脚本创建：

```bash
PAYLOAD_EMAIL=you@example.com PAYLOAD_PASSWORD='your-password' \
  NODE_ENV=production node --env-file=.env --import tsx scripts/ensure-admin.ts
```

> 仓库**不包含**本地数据库 `payload.db` 和 `public/media/` 中的上传文件（都在 `.gitignore` 中）。克隆后是干净的空库；可以直接在后台录入内容，或按需使用 `scripts/` 下的种子脚本。种子脚本各自对应不同实验阶段，可能重写数据，**不要把它们当成一键初始化程序全部顺序执行**。

如果本机已经有 `.env` 或 `.env.local`，`init-local.mjs` 不会覆盖它。复制 `.env.example` 时至少填写 `PAYLOAD_SECRET` 和 `NEXT_PUBLIC_SERVER_URL`。

### 环境变量

| 变量 | 用途 |
| --- | --- |
| `DATABASE_URL` | 本机示例 `file:./payload.db` |
| `PAYLOAD_SECRET` | 每个环境独立的私有随机值 |
| `NEXT_PUBLIC_SERVER_URL` | 站点地址，影响链接、Open Graph 与站点地图 |
| `RESEND_API_KEY` / `RESEND_FROM` | Resend 发件配置（可选） |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` / `SMTP_FROM` | SMTP 发件配置（可选） |
| `RFQ_CHROME_PATH` | PDF 渲染使用的 Chrome/Chromium 路径（可选） |
| `CRON_SECRET` / `PREVIEW_SECRET` / `PAYLOAD_EMAIL` / `PAYLOAD_PASSWORD` | 定时任务、草稿预览与本地脚本使用（可选） |

邮件功能默认关闭。配置 Resend 或 SMTP 后才会发送销售通知和客户回执；测试时请使用自己的邮箱和隔离环境，不要把真实客户数据提交进仓库。

---

<a id="features"></a>
## 功能地图

| 模块 | 你可以看到什么 | 主要入口 |
| --- | --- | --- |
| **Payload 原生页面** | 用 `Pages` 的 Hero + Layout Blocks 搭建页面，支持草稿、版本、本地化预览和 SEO 文件字段 | [Pages](src/collections/Pages/index.ts) · [RenderBlocks](src/blocks/RenderBlocks.tsx) |
| **内容区块** | 信任中心 10 个区块、图片交互轮播、轮毂展示台、阅读实验室、表单、归档、CTA 等 | [blocks](src/blocks) · [templates](src/components/pages/templates/index.tsx) |
| **产品与品类建模** | 品类定义参数模板，产品保存属性值，SKU 行定义真实可供货组合与 MOQ；后台动态表单按品类生成输入项 | [Products](src/collections/Products.ts) · [ProductCategories](src/collections/ProductCategories.ts) |
| **产品目录 PLP** | 品类切换、关键词搜索、模板驱动的分面筛选、排序、网格/列表、加载更多、对比托盘 | [ProductCatalog](src/components/catalog/ProductCatalog.tsx) · [catalogQuery](src/domain/procurement/catalogQuery.ts) |
| **产品详情 PDP** | 图库与 Lightbox、视频面板、SKU 切换、数量与 MOQ、变体与定制选项、核心参数、分组规格、相关产品 | [产品详情页](src/app/%28frontend%29/%5Blocale%5D/products/%5Bslug%5D/page.tsx) · [loadProductDetail](src/server/procurement/loadProductDetail.ts) |
| **产品对比** | 最多 4 款并排对比，基础行 + 品类参数并集，差异高亮，移动端可横向滚动 | [compare/page.tsx](src/app/%28frontend%29/%5Blocale%5D/compare/page.tsx) · [compare.ts](src/domain/procurement/compare.ts) |
| **搜索与快速预览** | 全站搜索、Typeahead、结构化筛选、⌘K / Ctrl+K 快捷搜索、商品快速预览、最近浏览 | [search](src/components/search) · [QuickView](src/components/buyer/QuickView.tsx) |
| **询价篮与 RFQ** | 批量加入、拖拽排序、撤销删除、导出询价单 PDF、提交询盘；服务端重新核对产品、SKU、MOQ 并保存记录 | [BasketView](src/components/basket/BasketView.tsx) · [RfqForm](src/components/rfq/RfqForm.tsx) · [api/rfq](src/app/api/rfq/route.ts) |
| **询盘通知与回执** | 销售通知与客户回执的状态分别记录，可查看来源、授权旅程和跟进状态；产品目录下载单独留资 | [Inquiries](src/collections/Inquiries.ts) · [inquiryEmail](src/utilities/inquiryEmail.ts) · [catalog-download](src/app/api/catalog-download/route.ts) |
| **四语与翻译审核** | `en / zh / th / ar`（阿拉伯语 RTL）；翻译中心查看原值、缺译与候选译文，人工审核后写回 | [locales](src/utilities/locales.ts) · [翻译中心](src/components/admin/translations) · [翻译审核](src/collections/TranslationReviews.ts) |
| **SEO** | Payload 页面使用官方 plugin-seo 本地化字段；代码路由用 `page-meta`；SEO 中心对比 meta 与公开 HTML | [pageMeta](src/utilities/pageMeta.ts) · [SEO 中心](src/components/admin/seo) |
| **来源归因** | UTM 与活动匹配、授权访问旅程、以询盘为中心的来源解释和后台时间线 | [journey.ts](src/domain/journey.ts) · [journeys](src/components/admin/journeys) |
| **Payload MCP** | 通过 `@payloadcms/plugin-mcp` 暴露内容查询/维护 tools，后台可创建 API Key | [plugins](src/plugins/index.ts) · [smoke test](scripts/mcp-smoke-test.ts) |
| **移动端体验** | 底栏、筛选抽屉、横滑图库、规格矩阵、选型面板、规格卡片、弱网提示、离线草稿、PWA 安装等 | 见下方 [移动端体验](#mobile) |
| **实验页** | `home-lab`（B2B 首页练习）、`astryx-lab`、`nav-lab`、`legal`、信任中心与交互实验室页面 | [home-lab](src/app/%28frontend%29/%5Blocale%5D/home-lab/page.tsx) · [astryx-lab](src/app/%28frontend%29/%5Blocale%5D/astryx-lab/page.tsx) |

### 十分钟体验路线

1. 打开 `/zh/products?utm_source=google&utm_medium=cpc&utm_campaign=forged_wheels`，观察渠道横幅和推荐产品。
2. 在品类筛选中选择锻造型号、19 英寸、PCD 5×114.3、拉丝灰，找到 FW-19。
3. 进入 FW-19 详情页，切换 SKU、修改数量，检查核心参数、规格表和底部询价操作。
4. 打开 `/zh/compare?ids=9,10` 对比 FW-19 与 FF-18，再把规格加入 `/zh/rfq/basket`。
5. 在询价篮导出 RFQ PDF（此步骤不会创建询盘）；需要测试提交时先确认邮件收件人是你自己的测试地址。
6. 打开 `/zh/trust-center` 查看证书、视频、FAQ 与下载；打开 `/admin` 查看对应的 Pages、Products、Inquiries、翻译中心和 SEO 中心。

---

<a id="architecture"></a>
## 架构与模块

三层职责清晰分开：**Payload 决定可编辑的数据，Next.js 决定请求如何读取与渲染，Astryx 决定交互如何呈现。**

```mermaid
flowchart LR
  Route["src/app 路由 / API"] --> Server["src/server 数据加载与投影"]
  Route --> UI["src/components 交互与展示"]
  Server --> Domain["src/domain 纯业务规则"]
  UI --> Domain
  Server --> Payload["Payload Collections / Globals / Blocks"]
  Route --> Utilities["src/utilities 纯工具"]
  UI --> Utilities
  Domain --> Utilities
```

| 层 | 目录 | 职责与约束 |
| --- | --- | --- |
| 内容建模 | `src/collections` · `src/globals` · `src/blocks` · `src/heros` | Payload 字段、权限、Blocks、后台组件；字段变化会同时影响后台、API 与生成的类型 |
| 共享规则 | `src/domain` | 不依赖 React、Next、Payload 或 IO；目录查询/分面、对比行、SKU 匹配、矩阵与批量加篮、询价篮 schema、旅程清洗规则 |
| 服务端 | `src/server` | 带 `server-only` 的 loader 与投影：只查询并返回公开字段，不依赖 UI；路由页面不直接调用 `getPayload`（本次梳理的产品、详情、对比、RFQ、home-lab） |
| 交互组件 | `src/components` | 按功能内聚：`catalog`、`product`、`rfq`、`basket`、`mobile`、`buyer`、`search`、`nav`、`footer`、`floating`、`feedback`、`network`、`Media`、`home/lab`、`admin` |
| 路由入口 | `src/app` | 解析语言/路径/查询参数，调用 loader 与组合组件；错误边界提供模块级重试 |
| 工具 | `src/utilities` | 格式化、SEO、媒体地址、`responsiveImage` 等纯工具 |

依赖边界由 [`tests/int/procurement-boundaries.int.spec.ts`](tests/int/procurement-boundaries.int.spec.ts) 自动检查：`domain` 不依赖框架，`server` 不依赖 UI，客户端组件不直接访问 Payload，服务端组件不进入客户端包。完整说明、模块树和新增功能检查单见 [模块化架构说明](docs/modular-architecture.md)。

```text
src/
├─ domain/                # 纯业务规则
├─ server/                # 数据加载、投影与复核
├─ components/            # 功能组件
├─ app/                   # 页面、API、manifest、error 边界
├─ collections/ globals/  # Payload 内容模型
├─ blocks/ heros/         # 页面区块与首屏
└─ utilities/             # 通用纯函数
```

### 路由一览

| 路径 | 说明 |
| --- | --- |
| `/[locale]` | 原生 Payload `Pages` 的 `home` 文档驱动 |
| `/[locale]/home-lab` | 代码版 B2B 首页实验页（分组数据来自 Payload） |
| `/[locale]/[slug]` | 原生 Pages 渲染（about、manufacturing-capability、oem-custom-wheels、trust-center 等） |
| `/[locale]/products` | 产品列表 PLP（代码路由，会遮住同 slug 的 Page） |
| `/[locale]/products/[slug]` | 产品详情 PDP |
| `/[locale]/compare?ids=9,10` | 产品并排对比 |
| `/[locale]/search` | 全站产品搜索 |
| `/[locale]/rfq` · `/[locale]/rfq/basket` | 询价表单与询价篮 |
| `/[locale]/astryx-lab` · `/nav-lab` · `/legal` | Astryx、导航与法律实验页 |
| `/posts`（非本地化） | 模板自带的博客列表/详情，使用 Posts + Categories |
| `/admin` | Payload 后台（Pages、Posts、Products、ProductCategories、PageMeta、Media、Inquiries、MCP API Keys 等） |
| `/api/rfq` · `/api/rfq/pdf` · `/api/catalog-download` · `/api/search` | 询盘提交、PDF、目录下载、搜索 API |
| `/api/mcp` | Payload MCP 插件端点（Bearer API Key 鉴权，无 key 返回 401） |
| `/manifest.webmanifest` · `/icons/*` | PWA 安装清单与图标 |

### 状态放在哪里

| 数据 | 存放位置 |
| --- | --- |
| 企业信息、页头页脚、悬浮工具 | Payload Globals |
| 产品、文章、询盘、活动、翻译审核 | Payload Collections |
| 页面区块顺序、条目、文案 | Pages 的 `layout` / 字段 |
| 弹窗、当前选项、临时输入 | React 客户端状态 |
| 对比 ID、详情页指定 SKU、活动参数 | URL 查询参数（服务端仍会验证） |
| 询价篮 | 浏览器 `localStorage` |
| 询价表单草稿 | 优先 `localStorage`，失败回退 `sessionStorage` |
| 授权选择、旅程、最近浏览 | 浏览器 `sessionStorage`（遵守授权） |
| 最终询价明细与通知结果 | Payload `inquiries` 集合 |

---

<a id="mobile"></a>
## 移动端体验

移动端覆盖两类能力：原有 M01–M12 采购交互（底栏、顶栏显隐、半屏/展开筛选、横滑图库、选型面板、对比差异、规格卡片等），以及 2026-12-28 补齐的性能与细节体验：

| 能力 | 用户可见行为 | 实现入口 |
| --- | --- | --- |
| 弱网提示 | 断网时顶部提示，恢复后短暂提示「网络已恢复」，不阻塞浏览 | [NetworkStatus](src/components/network/NetworkStatus.tsx) |
| 离线草稿 | 询价草稿跨刷新/关闭标签页可恢复；断网提交会保留内容并提示联网后再试 | [draftStorage](src/components/rfq/draftStorage.ts) · [RfqForm](src/components/rfq/RfqForm.tsx) |
| 加载失败重试 | 产品列表、详情、对比、搜索、RFQ 有局部错误边界，可只重新加载失败模块 | [RouteError](src/components/feedback/RouteError.tsx) · [RetryState](src/components/feedback/RetryState.tsx) |
| 图片按需加载 | 非首屏图片懒加载、异步解码；首屏主图与商品主图优先加载 | [ResponsiveImage](src/components/Media/ResponsiveImage.tsx) · [ProgressivePhoto](src/components/feedback/Actions.tsx) |
| 响应式图片 | 使用 Payload 已生成的 300–1920 尺寸输出 `srcset`/`sizes`，排除方形裁剪与 OG 变体 | [responsiveImage.ts](src/utilities/responsiveImage.ts) |
| 视频延迟加载 | 先显示封面与播放按钮，点击后才挂载 `<video>` 并加载 | [VideoFacade](src/components/Media/VideoFacade.tsx) |
| 页面位置恢复 | 产品列表往返详情时保存筛选与滚动位置并恢复 | [ProductCatalog](src/components/catalog/ProductCatalog.tsx) · [resultsStorage](src/components/catalog/resultsStorage.ts) |
| 横竖屏适配 | 手机横屏下详情改为图库+购买双栏，对比表使用更合适的可视高度 | [globals.css](src/app/%28frontend%29/globals.css) |
| 虚拟键盘避让 | 监听 `visualViewport` 写入 `--kb-inset`，底部栏与表单按钮上移，聚焦输入框滚入可视区 | [KeyboardGuard](src/components/mobile/KeyboardGuard.tsx) |
| 触摸反馈 | 粗指针设备取消点击高亮闪烁并统一按压态 | [globals.css](src/app/%28frontend%29/globals.css) |
| 减少动态效果 | 按系统偏好跳过页面淡入/平滑滚动，全局缩短动画与过渡 | [template.tsx](src/app/%28frontend%29/%5Blocale%5D/template.tsx) · [globals.css](src/app/%28frontend%29/globals.css) |
| 添加到主屏幕 | manifest、192/512/maskable 图标、apple-touch-icon、主题色、独立显示与安装入口 | [manifest.ts](src/app/manifest.ts) · [InstallPrompt](src/components/mobile/InstallPrompt.tsx) |

边界说明：不做整站离线缓存和离线自动提交；断网时只保留草稿，恢复网络后由用户确认再次提交，避免重复创建询盘或使用过期的价格/库存。详见 [README 移动端章节（详细版）](docs/handbook.md#2071-移动端性能与细节体验)。

---

<a id="verify"></a>
## 验证

```bash
# 类型检查
node_modules/.bin/tsc --noEmit --pretty false

# 核心业务单测（不发起真实 RFQ，不写业务数据库）
node_modules/.bin/vitest run tests/int/{browse,buyer-tools,catalog-model,feedback,journey,mobile,mobile-details,procurement-boundaries,review,seo,sku-matrix,translations,trust,wheel-sku}.int.spec.ts

# 生产构建（含站点地图生成）
npm run build

# Astryx 项目检查
npx astryx doctor --built .
```

当前基线：类型检查通过；上述 **14 个单测文件 / 60 项测试**通过；生产构建通过；`astryx doctor` 无失败项（仅有仓库既有的样式建议警告）。

`npm run test:int` 还包含会初始化 Payload 的 API 测试，运行前请确认它指向隔离测试数据库；`npm run test:e2e` 保留 Playwright 回归方式，使用前阅读用例，隔离有写入、通知或真实发信风险的路径。浏览器验证优先使用 EgoLite；完整检查清单见 [旧版实验手册](docs/handbook.md#213-egolite-浏览器验证)。

---

<a id="docs"></a>
## 文档索引

| 文档 | 适合谁 / 内容 |
| --- | --- |
| [真实项目落地 Prompt](docs/apply-template-prompt.md) | 想把本样板的核心思想用到真实项目的团队：可直接复制给 AI 编码助手的执行提示词 |
| [模块化架构说明](docs/modular-architecture.md) | 开发者：分层规则、目录职责、依赖方向、新增模块检查单 |
| [实验手册（详细版）](docs/handbook.md) | 想深入理解每一步实验、排错、验收与运营视角的读者（保留历史细节） |
| [Payload 原生最佳实践](docs/payload-native-best-practices.md) | Payload 页面/Blocks/SEO/多语言/MCP 的官方写法调研与项目对照 |
| [B2B 组件地图](docs/b2b-component-map.md) | 外贸 B2B 页面与功能组件清单、来源与已实现情况 |
| [询盘旅程](docs/inquiry-journeys.md) | 从广告/访问到询盘、通知与跟进的业务路径 |
| [翻译审核](docs/translation-review.md) | 四语内容审核流程与后台说明 |
| [实验记录](docs/astryx-payload-experiment.md) | 按时间线整理的各阶段实验日志 |
| [原始 Payload 模板 README](README.payload-template.md) | 官方 Website Template 的原始说明 |

---

<a id="limits"></a>
## 已知边界

- 所有价格、库存、交期、供应商信息和证书均为演示数据；没有在线支付、库存锁定或订单履约。
- 示例数据库 `payload.db` 和 `public/media/` 上传文件不在仓库中；克隆后需自行创建内容或准备已脱敏的演示数据。
- 旧版 `scripts/seed-*` 对应不同实验阶段，可能覆盖字段或清理草稿，不是统一的初始化脚本。
- 邮件通知需要配置 Resend 或 SMTP；未配置时不发信。PDF 需要本机 Chrome/Chromium 或 `RFQ_CHROME_PATH`。本地翻译脚本需要 Python 环境；普通浏览不依赖它。
- MCP 需要在后台创建 API Key，并在客户端设置 `Authorization: Bearer <key>`；key 只显示一次，不要提交到仓库。
- 移动端只提供草稿本地保存与安装入口，不做整站离线缓存、后台同步或离线自动提交。
- 历史文档（尤其 `docs/handbook.md` 与 `docs/astryx-payload-experiment.md`）保留实验当时的过程记录，个别路径或命令可能属于早期阶段，以当前代码和本 README 为准。

---

## 技术栈与致谢

- [Payload CMS 3](https://payloadcms.com/)（SQLite、Lexical、plugin-seo、plugin-mcp、plugin-form-builder 等）
- [Next.js 16](https://nextjs.org/) / React 19 / TypeScript
- [Astryx Design](https://github.com/astryxdesign)（`@astryxdesign/core`、`@astryxdesign/theme-neutral`，版本锁定 `0.7.35`）
- Tailwind CSS 4、Zod、Playwright、Vitest

项目基于 [Payload Website Template](https://github.com/payloadcms/payload/tree/3.x/templates/website) 扩展，采用 MIT License。
