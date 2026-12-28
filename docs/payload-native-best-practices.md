# Payload 原生最佳写法研究（结合 MCP 插件）

> 依据：Payload 官方文档 `MCP Plugin`（payloadcms.com/docs/plugins/mcp）、`SEO Plugin`（payloadcms.com/docs/plugins/seo）与当前项目自带的官方网站模板源码（`src/collections/Pages`、`src/blocks`、`src/utilities/generateMeta.ts` 等）。目的是回答：**Payload + Next.js + Astryx 一起用时，页面内容与 meta 应该怎么写才「原生」、可后台管理。** 外贸 B2B 只是练习场景。

## 1. 一句话结论

- **页面 = Payload 文档**：用 `Pages` 集合的 `title` + `hero` + `layout`（原生 Blocks：`cta / content / mediaBlock / archive / formBlock`）+ `meta`（SEO tab）建模；草稿、自动保存、定时发布、版本、预览都是集合配置带来的。
- **渲染 = Next.js**：`/[locale]/[slug]/page.tsx` 用 Payload Local API 查文档 → `RenderHero` + `RenderBlocks` 渲染；`generateMetadata` 调 `generateMeta({ doc })` 直接读 `doc.meta.title/description/image`。Astryx 只放在 **block 的展示组件**里（Card / Button / Badge…），不替代 Payload 的内容结构。
- **Meta = 官方 plugin-seo 字段**：`@payloadcms/plugin-seo/fields` 提供的 `MetaTitleField` / `MetaDescriptionField` / `MetaImageField` / `OverviewField` / `PreviewField` 放进一个名为 `meta` 的 tab/group，就自动出现在后台，带搜索预览与字数提示；前端 `generateMetadata` 读取即可。
- 代码写死的路由（如数据驱动的 PLP/对比/搜索）**可以有**，但它们的 meta 要额外挂来源（本项目的 `page-meta` 集合是混合方案）；**能用 `Pages` 文档表达的内容页不要另写代码页面**。

## 2. 官方 plugin-seo 的用法（MCP 之外的另一半）

官方文档要点（之前已读）：
- 插件给启用了 SEO 的 Collection / Global **加一个 `meta` 字段组**，默认含 `title`、`description`、`image`；前端用 `meta.title` 等渲染 `<head>`。
- 可配置 `generateTitle` / `generateURL` 函数用于后台「自动生成」按钮；提供实时搜索结果预览、标题/描述字数指示；可扩展字段（如 `og:title`、`json-ld`）。
- 本项目的模板写法（`src/collections/Pages/index.ts`）：

```ts
{
  name: 'meta',
  label: 'SEO',
  fields: [
    OverviewField({ titlePath: 'meta.title', descriptionPath: 'meta.description', imagePath: 'meta.image' }),
    MetaTitleField({ hasGenerateFn: true }),
    MetaImageField({ relationTo: 'media' }),
    MetaDescriptionField({}),
    PreviewField({ hasGenerateFn: true, titlePath: 'meta.title', descriptionPath: 'meta.description' }),
  ],
}
```

- 前端读取（`src/utilities/generateMeta.ts`）：`title = doc.meta.title`、`description = doc.meta.description`、`openGraph.images` 来自 `doc.meta.image`（优先 `sizes.og.url`），并用 `mergeOpenGraph` 补默认值。
- `plugin-seo` 的 `localized`：字段函数支持 `overrides`，可传 `override: { localized: true }`，所以在多语言项目里标题/描述可以按语言存；本项目的 `page-meta` 正是这样做的，Pages 模板默认的 meta tab 目前没有逐字段 localized（若 Pages 需要四语 meta，要给这些字段加 `overrides.localized` 或把整个 Pages 字段设为 localized）。

## 3. 模板里「原生页面」的完整链路（当前项目已有）

| 层 | 文件 | 作用 |
| --- | --- | --- |
| 建模 | `src/collections/Pages/index.ts` | `title`、`hero`（`src/heros/config.ts`）、`layout` blocks、`meta` SEO tab、`slug`、`publishedAt`；`versions.drafts.autosave` + `schedulePublish`；`livePreview` + `preview` 路径；`afterChange/afterDelete` 触发 revalidate |
| Blocks | `src/blocks/{CallToAction,Content,MediaBlock,Archive,Form,Code,...}` | 每个 block 是原生 `Block` 配置，字段用 Payload 原生字段类型（richText、relationship、upload、linkGroup、array 等） |
| 渲染 | `src/app/(frontend)/[locale]/[slug]/page.tsx` | `queryPageBySlug`（React `cache`）、`RenderHero`、`RenderBlocks`、`PayloadRedirects`、`draftMode()` + `LivePreviewListener` |
| Meta | 同文件 `generateMetadata` → `generateMeta({ doc: page })` | 读 `page.meta.*` |
| 预览 | `/next/preview`、`/next/exit-preview` | 后台 Live Preview 与 draft 模式 |

当前数据库里已有的示例：`home` 页面（id 2）是原生文档，`hero = highImpact`，`layout = [content, mediaBlock, archive, cta]`，`meta = { title: 'Payload Website Template', description: …, image: 4 }`，可在 `/admin/collections/pages/2` 直接编辑并改 meta。**官方最佳写法就是让首页继续走这份文档**；本实验后加的 `/[locale]` 代码首页绕过了它，属于偏离，需要时应恢复为 `[locale]/page.tsx` → `[locale]/[slug]/page.tsx`（`slug = 'home'`）渲染。

### 在 Payload 原生渲染层接入 Astryx 的正确位置

- `RenderHero` / `RenderBlocks` 的展示组件（如 `src/blocks/CallToAction/Component.tsx`）可以用 Astryx `Button` / `Card` / `Badge` 替换 Tailwind 标记；数据结构、后台字段、meta、版本、预览都不用动。
- 若需要新的页面模块：写一个 **Block 配置**（原生字段）+ Renderer（可含 Astryx），注册到 `Pages.fields.layout.blocks`；而不是新写一个 `app/(frontend)/.../page.tsx` 硬编码页面。
- 自定义 Admin 字段仅当原生字段组合确实无法表达时再用（例如本项目的「品类参数动态字段」`CategoryAttributesField` 属于高级扩展；普通页面/卡片字段应直接用原生 `group/array/blocks/relationship`）。

## 4. MCP 插件（官方文档摘要 + 本项目接入方式）

### 4.1 官方文档要点（payloadcms.com/docs/plugins/mcp）

- 安装：`@payloadcms/plugin-mcp`（版本跟随 Payload，本项目 `3.97.0` 精确锁定）。
- 配置：在 `plugins` 数组里调用 `mcpPlugin({ collections, globals, mcp, overrideApiKeyCollection, ... })`：
  - `collections[slug].enabled`：`find / create / update / delete` 布尔或对象；`globals[slug].enabled`：只有 `find / update`（单例）。
  - `description`、`overrideResponse`、`mcp.tools/prompts/resources`（自定义工具用 Zod schema）、`handlerOptions`（`verboseLogs`、`maxDuration`、`onEvent`）、`serverOptions.serverInfo/instructions`。
  - **自动生成 API Key 集合默认对 Admin/REST/GraphQL 隐藏**，必须用 `overrideApiKeyCollection` 定义访问权限才能在后台看到「MCP → API Keys」。
- 鉴权：所有 MCP 请求带 `Authorization: Bearer <MCP-USER-API-KEY>`；key 绑定到一个用户，Payload 的 access control、hooks、多租户限制继续生效；缺 key 直接 401。
- 端点是 `POST /api/mcp`（GET 固定返回 Method not allowed）；`Accept: application/json, text/event-stream`。
- 两步授权：config 里的 `enabled` 只决定「可用能力」，Admin 里的 API Key 还要逐项勾选 find/create/update/delete；两层都允许才会注册对应 tool。
- 生成 tool 命名：`findPages`、`createPages`、`updatePages`、`findProductCategories`、`findHeader`、`updateFooter` 等（camelCase slug + 操作前缀）。
- 测试：官方推荐 MCP Inspector（`npx @modelcontextprotocol/inspector`）或文档里的 `curl`；客户端接入示例里推荐 `npx mcp-remote <url> --header "Authorization: Bearer …"`，也支持直接 HTTP JSON 配置：
  ```json
  { "mcpServers": { "Payload": { "type": "http", "url": "http://localhost:3000/api/mcp", "headers": { "Authorization": "Bearer <KEY>" } } } }
  ```
- 安全默认：实验性 tools（改 collections/config/jobs/auth）生产默认关闭；`disabled: true` 可禁用但保留 schema。

### 4.2 本项目的 MCP 配置（已落地）

- 依赖：`@payloadcms/plugin-mcp@3.97.0`（`package.json` 精确版本）。
- `src/plugins/index.ts` 末尾加入 `mcpPluginConfig`：
  - collections：`pages`、`posts`、`products`、`product-categories`、`media`、`categories`、`page-meta`（`find/create/update`），`inquiries`（`find/update`）；`delete` 一律不开放。
  - globals：`header`、`footer`（`find/update`）。
  - `overrideApiKeyCollection`：登录用户可 read/create/update/delete MCP API Keys（默认仅能管理自己的 key；这里按用户要求放给登录管理员，便于在后台创建）。
  - `mcp.serverOptions`：name `Meridian Payload MCP` + 使用说明 instructions。
- 生成集合 `payload-mcp-api-keys`（后台菜单「MCP → API Keys」）：新建时点 **Generate new API key** → 填 Label/Description → 勾选各集合/全局的权限 → Save → 复制 key（只显示一次，Payload 只存加密值与 HMAC 索引）。
- 端点：`POST http://localhost:3000/api/mcp`；未带 key 返回 `401`。
- 验证脚本 `scripts/mcp-smoke-test.ts`（本地临时 key，自行创建并删除，不落盘）：
  - `tools/list` 返回 **27 个 tool**，包含 `findPages/createPages/updatePages`、`findPosts`、`findProducts/createProducts/updateProducts`、`findProductCategories/createProductCategories/updateProductCategories`、`findMedia`、`findCategories`、`findPageMeta/createPageMeta/updatePageMeta`、`findInquiries/updateInquiries`、`findHeader/updateHeader`、`findFooter/updateFooter`；
  - 未开放的 `deletePages`、`createInquiries` 不会出现（最小权限生效）；
  - `tools/call findPages` 返回 3 份文档（含 `home`），能看到原生 `hero`、`layout`、`meta` 字段；
  - `tools/call findProducts`（locale=zh）返回中文产品（FF-18 等）；`findHeader` 返回 `navItems` 结构。
- 用 EgoLite 在后台实测：登录 →「MCP → API Keys」列表可见 → Create New 页面有 **API Key + Generate new API key**、自动带当前用户 Lab Admin、Label/Description、按集合分组的 Find/Create/Update 复选；创建流程与官方文档一致。
- Cindy 宿主接入：调用宿主的 MCP 配置表单（`request_mcp_setup`）保存了 `Payload Lab MCP` → `http://localhost:3000/api/mcp`（transport http，`serverId: custom_payload-lab-mcp`）。**还需在 Cindy 的 MCP 设置里为该 server 补上 Authorization 头**（Bearer + 在 Payload 后台生成的 key），新工具在下一轮对话生效；凭证只在宿主表单里填。

### 4.3 官方最佳实践清单（MCP 视角）

| 做法 | 原因 |
| --- | --- |
| 只把需要的 collection/global 放进 `collections/globals` 配置，且 `delete` 默认不开 | config 与 per-key 双重权限，最小暴露面 |
| 每个 AI 客户端 / 用途单独建 key，只勾必要操作 | 可随时停用、审计、轮换 |
| key 只放 `Authorization: Bearer` 头，不进 URL/代码/仓库 | 避免泄漏；官方端到端示例如此 |
| 自定义工具用 `mcp.tools` + Zod `parameters`；返回统一 `{ content: [{ type: 'text', text }] }` | 类型化、模型友好；后台可按 key 开关 |
| 用 `overrideResponse` 裁剪/规整大响应 | 控制上下文长度，避免把整篇 richText 塞给模型 |
| 生产环境保持实验性 tools（改集合/配置/认证）关闭 | 文档明确默认不启用；仅在开发期评估 |
| 用 `mcp.handlerOptions.onEvent` 记录调用 | 审计与排障（文档提供回调） |
| 先用 MCP Inspector / `curl` 验证 `tools/list` 与只读 tool | 快速定位鉴权/配置问题（本次 smoke test 即此思路） |

## 5. 本项目当前与「官方最佳写法」的差距（待办）

1. ~~`/[locale]` 是代码写的 B2B 首页，绕过了原生 `Pages` 的 `home` 文档~~ → **已恢复（2026-12-26）**：`[locale]/page.tsx` 回归 `PageTemplate`（`[slug]/page.tsx`，`slug='home'`）渲染原生 `home` 文档的 hero/layout；`Pages.meta` 的 plugin-seo 字段改为 `localized: true` 并按四语写入；原代码首页迁到 `[locale]/home-lab` 作为 lab 路由保留。
2. 新建的内容页（如公司介绍、工厂实力、FAQ）应直接用 `Pages` 文档 + Blocks，而不是新增代码路由；只有数据驱动的列表/搜索/详情才用代码路由。
3. 若 pages 需要四语 meta：给 `Pages.meta` 的 `MetaTitleField/MetaDescriptionField/MetaImageField` 加 `overrides: { localized: true }`（或把整组设为 localized），并在前台读取当前 locale 的文档；`page-meta` 集合只保留给代码路由（PLP/搜索/对比等）。
4. 把 `docs/b2b-component-map.md` 中的组件清单映射到 Payload 原生建模方式：能作为 Block 的就做成 Block（配好字段与 Astryx Renderer），能作为 Collection/Global 字段的就做成字段，而不是新增页面代码。
5. 接入 MCP 后再让自动化助手改内容时：用 `findPages/updatePages` 等原生 tool（只读优先、改前 `find` 确认），并遵循 key 最小权限；不要绕过 Payload 直接改 SQLite。


## 6. Payload 多语言的两套机制：i18n（后台界面）vs Localization（内容）

官方文档：
- 后台界面 i18n：https://payloadcms.com/docs/configuration/i18n
- 内容本地化 Localization：https://payloadcms.com/docs/configuration/localization

| 维度 | **Localization（内容多语言）** | **I18n（后台界面翻译）** |
| --- | --- | --- |
| 解决什么 | 同一文档/字段按语言存多份值，前台按 `locale` 取 | 后台操作界面/API 报错文案的语言与方向 |
| 配置键 | `localization` | `i18n` |
| 关键配置 | `locales`（字符串或 `{ code, label, rtl, fallbackLocale }`）、`defaultLocale`、`fallback: true`（默认）、`filterAvailableLocales` 按租户过滤可选语言 | `fallbackLanguage`（默认 `'en'`）、`supportedLanguages`（从 `@payloadcms/translations/languages/<code>` 引入）、`translations`（覆盖/自定义文案） |
| 粒度 | **字段级**：只有标了 `localized: true` 的字段才会按语言存；支持所有带 `name` 的字段（text、textarea、richText、upload、group、array、blocks…）；对带嵌套字段的类型开启后自动生成整组 localized 副本，也可以只标内部某几个字段 | 整个后台界面；自动根据请求语言检测，不支持时回退 `fallbackLanguage`；只引入需要的语言包以减小打包体积 |
| RTL | `locales[].rtl: true` 使该语言编辑时输入框默认右对齐等 | 后台界面方向由后台界面语言决定（ar/fa/he 自动 RTL），**与正在编辑的内容 locale 无关** |
| 读取方式 | `payload.find({ locale, fallbackLocale })`；REST `?locale=es&fallback-locale=none`；GraphQL `locale` / `fallbackLocale`；`locale='all'` 或 `'*'` 可一次取回所有语言的完整对象 | 请求语言（Cookie/header/账户偏好）自动决定；`i18n.translations` 注入自定义文案 |
| 回退 | `fallback: true` 时该语言缺值的字段自动回退到 `defaultLocale`；`fallbackLocale`（locale 对象）可指定单语言/多语言回退；请求可用 `fallbackLocale: false/'none'` 关闭 | 语言包不存在/检测语言不支持 → 回退到 `fallbackLanguage` |
| 状态/发布 | 可选实验特性 `experimental.localizeStatus: true` + 集合 `versions.drafts.localizeStatus: true`，每个语言独立 draft/published | 不涉及 |
| 注意事项 | 把已有字段改为/取消 `localized: true` 会改变数据结构、旧值会丢失（官方提示要先设计迁移）；`useAsTitle` 字段建议本地化以便后台按语言显示标题 | 后台界面语言 ≠ 内容 locale，两者可独立（例如管理员用中文后台界面编辑英文内容） |

### 本项目的现状（对照）

- 已配 `localization: { locales: [en, zh, th, ar(rtl:true)], defaultLocale: 'en', fallback: true }`；Products / ProductCategories / PageMeta 等字段标了 `localized: true`；REST/Local API 都按 locale 取（如 `GET /api/products?locale=zh`）。
- 之前 `Pages.meta` 没有 `localized: true`，所以首页多语言 meta 无法分别存；现已给 `MetaTitleField / MetaDescriptionField / MetaImageField` 加 `overrides: { localized: true }` 并在后台按语言写入四语标题/描述/OG 图（EgoLite 在 `?locale=zh` 下确认显示中文 meta 值）。
- `i18n`（后台界面）目前**未配置**，走 Payload 默认英文界面（管理员看到的 `Locale: 简体中文` 是内容 locale 选择器，不是后台界面语言）。若需要中文后台界面，在 `payload.config.ts` 加：
  ```ts
  import { en } from '@payloadcms/translations/languages/en'
  import { zh } from '@payloadcms/translations/languages/zh'
  import { ar } from '@payloadcms/translations/languages/ar'
  i18n: { supportedLanguages: { en, zh, ar } }
  ```
  其中 `ar` 会自动让后台界面在阿拉伯语时变为 RTL。
- 前台 `[locale]` 路由 + `normalizeLocale` + `generateStaticParams` 是 Next.js 侧对 Localization 的消费方式；`Pages` 的首页 `hero/layout` 字段本身暂未本地化（模板内容四语共用英文），需要时可按字段加 `localized: true` 或按 block 内部字段本地化（不要整块盲目本地化）。
