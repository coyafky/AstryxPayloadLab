# 模块化样板：高内聚、低耦合的目录与依赖规则

这份文档说明 AstryxPayloadLab 作为「Payload + Next.js + Astryx」样板时的模块划分。目标不是堆更多抽象，而是让每一类改动只落在该负责的一层：业务规则可单测、数据读取只在服务端、界面组件只管展示与交互、路由文件保持轻薄。

## 1. 依赖方向

```mermaid
flowchart LR
  Route["src/app 路由 / Route Handler"] --> Server["src/server 数据加载与投影"]
  Route --> UI["src/components 交互与展示"]
  Server --> Domain["src/domain 纯业务规则"]
  UI --> Domain
  Server --> Payload["Payload 配置 / Collections / Globals"]
  Route --> Utilities["src/utilities 纯工具"]
  UI --> Utilities
  Domain --> Utilities
```

规则由 [`tests/int/procurement-boundaries.int.spec.ts`](../tests/int/procurement-boundaries.int.spec.ts) 自动检查：

| 层 | 允许依赖 | 禁止依赖 | 原因 |
| --- | --- | --- | --- |
| `src/domain` | 类型、纯函数工具（`utilities/locales`、`productFormat` 等） | React、Next、Payload、Astryx、`components`、`server`、`app`、`collections` | 业务规则可以在 Node 和浏览器里直接运行与测试 |
| `src/server` | `domain`、`utilities`、Payload、`payload-types` | `components`、`app` | 服务端负责查询、权限、投影，不关心 React 结构 |
| `src/components` | `domain`、`utilities`、其他组件、`server`（仅 Server Component） | `payload`、`@payload-config`、`collections`、`app` 运行时代码；`use client` 文件还禁止 `@/server` | 客户端组件不能把数据库或密钥带进浏览器包；数据访问统一走 loader |
| `src/app` 页面 | `server` loaders、`components`、`utilities` | 在页面模块里直接 `getPayload` / `@payload-config`（已梳理的产品、对比、询价、home-lab 路由） | 路由只解析参数、取数据、组合展示 |

> `import type` 不会被运行时打包，边界测试只检查值导入。`block`、`HeRo`、Payload Admin 视图属于 Payload 内容层/管理后台，仍可遵循 Payload 官方写法。

## 2. 目录与职责

```
src/
├─ domain/                         # 纯业务规则，无 IO、无 React
│  ├─ journey.ts                   # UTM、授权旅程的数据模型与清洗
│  └─ procurement/
│     ├─ catalog.ts                # 目录读模型类型
│     ├─ catalogQuery.ts           # 搜索分词、分面合并/计数、筛选、排序、对比上限
│     ├─ compare.ts                # 对比 ID 解析、基础行 + 品类参数并集
│     ├─ productContent.ts         # 变体/规格/定制 JSON 解析、关键词拆分
│     ├─ skuMatrix.ts              # SKU 矩阵行与批量加入询价篮计划
│     ├─ selection.ts              # 规格联动顺序与快捷数量
│     ├─ basket.ts / basketCopy.ts # 询价篮 schema、行身份、合计、四语文案
│     └─ wheelSku.ts               # SKU 字段、匹配、摘要、本地化
├─ server/                         # server-only 数据访问与投影
│  ├─ procurement/
│  │  ├─ loadCatalog.ts            # 读取品类 + 产品 → projectCatalog
│  │  ├─ projectCatalog.ts         # 过滤不可用 SKU、公开字段、分面、搜索文本
│  │  ├─ productPhotos.ts          # 主图 + 图库去重与视频过滤
│  │  ├─ loadProductDetail.ts      # PDP：产品、SKU、品类模板行、相关产品
│  │  ├─ loadCompare.ts            # 对比列投影（不外泄原始文档）
│  │  ├─ loadRfqProduct.ts         # RFQ 产品上下文与请求 SKU
│  │  └─ resolveItems.ts           # 提交/导出共用的权威复核
│  ├─ home/loadHomeLab.ts          # B2B 首页 lab 数据
│  ├─ content/loadInteractionProducts.ts
│  └─ marketing/loadCampaigns.ts
├─ components/                     # 按功能内聚的界面模块
│  ├─ catalog/
│  │  ├─ ProductCatalog.tsx        # 编排：状态 + 组合，不承载查询/卡片细节
│  │  ├─ CatalogHeader.tsx         # 面包屑、搜索、排序、品类 tabs
│  │  ├─ FiltersPanel.tsx          # 分面复选组
│  │  ├─ CatalogCard.tsx           # 商品卡（图、SKU 选择、对比、快速预览、加篮）
│  │  ├─ CompareTray.tsx           # 对比托盘与上限提示
│  │  ├─ CompareTable.tsx          # 对比表展示
│  │  ├─ resultsStorage.ts         # sessionStorage 结果恢复与 schema
│  │  └─ BrowseControls.tsx / browse.ts / catalogCopy.ts
│  ├─ network/                     # 在线/离线监听与四语提示条
│  ├─ feedback/                    # 反馈词、RetryState、RouteError、ProgressivePhoto
│  ├─ Media/                       # ImageMedia、ResponsiveImage、VideoFacade、VideoMedia
│  ├─ product/                     # PDP 展示片段
│  │  ├─ ProductGallery.tsx / ProductPurchasePanel.tsx / SkuMatrix.tsx
│  │  ├─ SupplierCard.tsx / ProductOverview.tsx / KeyAttributes.tsx
│  │  ├─ SpecsTable.tsx / TradeInfo.tsx / RelatedProducts.tsx
│  │  └─ productCopy.ts
│  ├─ rfq/                         # RFQ 表单模块
│  │  ├─ RfqForm.tsx               # 状态、提交、移动端步骤
│  │  ├─ ContactFields.tsx / RequirementsFields.tsx / RfqSuccess.tsx
│  │  ├─ draftStorage.ts           # 草稿读写适配器
│  │  └─ copy.ts
│  ├─ basket/                      # 询价篮（Basket 原子组件 + BasketView 页面）
│  ├─ home/lab/                    # home-lab 展示分区
│  ├─ mobile/（含 KeyboardGuard / InstallPrompt） · buyer/ · search/ · nav/ · footer/ · floating/ · journey/ · admin/
├─ app/                            # 路由与 API 入口
│  ├─ (frontend)/[locale]/products/page.tsx       → loadCatalog + ProductCatalog
│  ├─ (frontend)/[locale]/products/[slug]/page.tsx → loadProductDetail + 产品展示片段
│  ├─ (frontend)/[locale]/compare/page.tsx        → loadCompareColumns + buildCompareRows
│  ├─ (frontend)/[locale]/rfq/page.tsx            → loadRfqProduct + RfqForm
│  ├─ (frontend)/[locale]/rfq/basket/page.tsx     → BasketView
│  ├─ (frontend)/[locale]/home-lab/page.tsx       → loadHomeLab + home/lab 分区
│  ├─ (frontend)/[locale]/*/error.tsx              → RouteError → RetryState（模块级重试）
│  ├─ manifest.ts                                  → /manifest.webmanifest
│  └─ api/rfq/* · api/catalog-download/*          → 校验、复核、导出、邮件
├─ collections/ · globals/ · blocks/ · heros/     # Payload 内容建模与渲染
├─ utilities/                                      # 无框架依赖的格式化、SEO、媒体工具、responsiveImage
└─ public/icons/                                  # PWA 图标（manifest 在 src/app/manifest.ts）
```

## 3. 三个典型数据流

### 产品目录（PLP）

1. `products/page.tsx` 解析 `locale` 与 `category`，调用 `loadCatalog`。
2. `projectCatalog` 把 Payload 产品投影成 `CatalogProduct[]`（只包含公开字段与可用 SKU）。
3. `ProductCatalog` 用 `catalogQuery` 里的纯函数计算分面计数、筛选和排序。
4. `CatalogCard` 只接收单个产品和回调；`CompareTray` 只接收 ID 与回调；`resultsStorage` 隔离浏览器持久化。

### 产品详情（PDP）

1. `products/[slug]/page.tsx` 只取 `locale/slug/sku/from`，调用 `loadProductDetail`。
2. loader 负责查询产品、品类模板、相关产品，解析 JSON 内容，计算选中的 SKU 与规格行。
3. 页面把数据分发给 `ProductGallery`、`ProductPurchasePanel`、`SupplierCard`、`SpecsTable` 等展示片段；展示片段不访问数据库。

### 对比页

1. `compare/page.tsx` 用 `parseCompareIds` 清洗 URL 中的 ID（最多 4 个、去重、正整数）。
2. `loadCompareColumns` 按请求顺序返回最小公开视图。
3. `buildCompareRows` 在 domain 层生成基础行和品类参数并集；`CompareTable` 只负责渲染与差异高亮。

## 4. 新增一个功能模块的检查单

1. **先写 domain**：把计算、校验、解析写成纯函数（例如新的筛选规则或导出格式），补一条 `tests/int/*.spec.ts`。
2. **再写 server loader**：需要数据库时放在 `src/server/<领域>/`，文件头加 `import 'server-only'`，只返回页面需要的字段。
3. **拆 UI**：页面路由只做参数解析和组合；可复用/可单独理解的块拆到 `src/components/<功能>/`；纯浏览器存储放适配器文件。
4. **检查边界**：运行 `npx vitest run tests/int/procurement-boundaries.int.spec.ts`，确保新文件没有反向依赖。
5. **验证**：`node_modules/.bin/tsc --noEmit --pretty false`、相关单测、`npm run build`。

## 5. 移动端细节模块

- **网络与草稿**：`components/network/NetworkStatus` 只在浏览器监听在线状态；`components/rfq/draftStorage` 隔离 localStorage/sessionStorage，页面组件不直接操作存储。
- **失败重试**：`components/feedback/RouteError` + 各路由 `error.tsx` 提供路由级重试；`RetryState` 也用于客户端模块（如近期浏览）。
- **媒体**：`utilities/responsiveImage` 只做纯函数投影；`components/Media/ResponsiveImage` 与 `ProgressivePhoto` 负责渲染；`VideoFacade` 在点击前不挂载 `<video>`。
- **设备适配**：`components/mobile/KeyboardGuard` 只写入 CSS 变量 `--kb-inset`，布局规则集中在 `globals.css`；`InstallPrompt` 仅在浏览器触发安装事件时出现。
- **系统偏好**：减少动态效果由 JS（页面过渡/平滑滚动）和全局 CSS 双保险处理，避免各组件重复判断。

## 6. 有意保留的边界

- `page-meta` 是给代码路由用的混合 SEO 方案；原生 Pages 继续使用官方 `plugin-seo` 字段。
- Payload 的 `blocks`、`heros`、Admin 自定义视图按官方模式直接读取上下文；不强行套入 domain/server 分层。
- 示例数据库、`public/media/`、`.env*`、`docs/evidence/`、`artifacts/` 属于本地数据，不进入 Git；复现步骤见 README 第 2 节。
