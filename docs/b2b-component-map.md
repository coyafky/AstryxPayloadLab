# 外贸 B2B 网站组件与内容地图

> 说明：本实验目的是学习/验证 **Payload（原生内容建模、Pages/Blocks、SEO meta 字段）+ Next.js（App Router / Server Components / generateMetadata）+ Astryx 组件库** 如何协同工作；「外贸 B2B 网站」是需求场景与练习素材，不是要交付一个真实外贸站。后续实现应优先走 Payload 原生能力（Pages 集合的 hero/layout blocks、原生字段、plugin-seo 的 `meta` tab、`RenderHero`/`RenderBlocks`、`generateMeta`）。

> 目的：把「外贸 B2B 独立站 / 工厂官网」需要的页面、组件和内容字段系统化，作为 Astryx + Payload 实验后续迭代的清单。
> 状态标记：**✅ 已实现**（实验内可访问）；**🔜 下一批**；**💡 备选**。
> 调研时间：2026-12；样本为公开可见页面（Playwright 实际抓取 + 公开 B2B 平台/工业站点通用模式）。

> 2026-12-26 更新：`/[locale]` 已恢复为 Payload 原生 `Pages` 的 `home` 文档驱动（meta 由 plugin-seo 字段按语言管理）；原代码版 B2B 首页迁至 `/[locale]/home-lab`，下文 C 节 PLP/对比仍为代码路由（数据驱动页）。

## 1. 调研样本与观察

实际抓取页面结构（2026-12）：

| 站点 | 类型 | 抓取到的关键模块 |
| --- | --- | --- |
| Alibaba.com | B2B 平台 | 顶部 **Request for Quotation** 入口、AI 搜索、品类/热搜词、Verified 标识、定制能力（Fast customization） |
| SANY Global | 工程机械出口官网 | 产品矩阵（20+ 品类多级菜单）、解决方案、Cases、Service、News、**Request a Quote**、Feedback、WhatsApp/询盘浮层 |
| LONGi | 光伏出口官网 | 产品技术页、按场景的 Solutions（Utility / C&I / Residential）、Downloads、Certifications、News、FAQ、电话 |
| Yealink | 企业通信出口官网 | Products、Solutions（by industry / by scenario）、Why Yealink、News & Insights、Partners、Video/Brand |
| JinkoSolar | 光伏出口官网 | 产品 Warranty 信息、Downloads、案例 |
| Festo / Bosch Rexroth | 工业制造 | 多级产品目录、行业解决方案、Training、Find Distributor / Contact、技术文章 |

另外尝试抓取 Made-in-China / Global Sources / Thomasnet / IndiaMART / Europages（403/429 反爬未取到），其公开组件模式以行业通用结构纳入清单。

归纳出的外贸 B2B 买家旅程与组件主题：

1. **找产品**：型号/关键词搜索、品类/参数分面筛选、产品对比、产品列表卡片的价格/MOQ/交期。
2. **验实力**：认证证书、工厂数据（面积/年限/产能/出口国）、OEM/ODM 流程、质检、验厂报告、案例。
3. **降门槛**：MOQ、样品政策、交期、贸易条款（EXW/FOB/CIF）、付款方式、定制能力。
4. **拿报价**：RFQ 询盘表单、多产品询盘车、附件（图纸）、响应时效承诺、WhatsApp/在线聊天等即时渠道、移动端吸底 CTA。
5. **防风险**：合规/隐私、法律条款、退换/质保、生产进度可见、证书可核验。
6. **多市场**：多语言 + RTL、本地化单位/货币、hreflang/SEO、结构化数据、页面级 Meta 可后台管理。

## 2. 组件与内容清单（按站点页面）

### A. 全站框架与 SEO / 信任基础设施

| 组件 / 内容 | 关键内容与字段 | 价值 | 状态 |
| --- | --- | --- | --- |
| 顶部导航 Mega Menu + 移动抽屉 | 产品分类/工厂实力/资源中心分组、每组描述与图标、Featured 卡片、RFQ CTA | 展示产品矩阵与工厂深度 | ✅ `SiteTopNav` |
| 语言切换 | 旗帜 + native name、当前项 ✓、整页切换保证 `<html lang/dir>` | 多市场询盘 | ✅（en/zh/th/ar） |
| 全站搜索 | 型号/关键词/应用场景、Typeahead 建议、⌘K 面板、结构化筛选 | 工业买家按型号找货 | ✅ `/search` |
| 页脚 | 左侧品牌+认证+联系方式（图标化）、中间分类链接、右侧外部渠道、CTA 带、法律行 | 第二次转化机会、可信度 | ✅ `SiteFooter` |
| 面包屑 | 首页 / 产品中心 / 当前页（PDP、列表、对比） | 层级导航 + SEO | ✅ |
| 页面 Meta（可后台管理） | 每路由一条 `route` + 四语 `meta.title/description/image`；缺省回退代码默认值 | SEO 运营不改代码 | ✅ `page-meta` + `buildPageMetadata` |
| 结构化数据 JSON-LD | Organization / Product / BreadcrumbList / FAQPage | 搜索结果富片 | 💡 |
| 多语言 SEO（hreflang / canonical / 本地化 sitemap） | 每语言 alternate、sitemap 包含四语路由 | 海外自然流量 | 💡 |
| Cookie 同意与偏好 | 分类开关（必要/统计/营销）+ 记录 | 欧盟合规 | 💡（现仅 legal#cookies 说明） |
| 悬浮联系 / 移动端吸底条 | WhatsApp / WeChat / 邮件 / 立即询价，随滚动出现 | 移动端转化 | 🔜 下一批 |
| 法律与合规页 | 隐私 / 条款 / Cookie 说明，四语 + RTL | 信任与合规 | ✅ `/legal`（占位文案） |

### B. 首页（`/[locale]`）

| 模块 | 组件内容 | 数据来源 | 状态 |
| --- | --- | --- | --- |
| Hero 首屏 | Eyebrow、H1 价值主张、副文案、双 CTA（获取报价/浏览产品）、信任徽章（ISO/CE/RoHS/SGS）+ 回复时效、主视觉图 + 浮动「精选产品」卡（型号/价格/起订量/交期） | 文案本地化；精选产品来自 Payload Products | ✅ |
| 工厂实力数据条 | 4 个数字：年限、厂房面积、出口国家、起订量 | 本地化文案（后续可进 Global） | ✅ |
| 产品品类入口 | 品类名/描述/参数数量，链接 `→ /products?category=slug` | Payload `product-categories` | ✅ |
| 精选产品 | 最多 6 个产品卡：主图、型号/品类徽章、核心参数 3 项、价格区间、MOQ、交期、详情链接 | Payload `products`（优先有品类模板的产品） | ✅ |
| 为什么选择我们 | 4 个优势卡（OEM/ODM 工程、出货检验、稳定交期、贸易条款） | 本地化文案 | ✅ |
| OEM / ODM 流程 | 4 步时间线（需求 → 报价打样 → 确认生产 → 出货单证） | 本地化文案 | ✅ |
| 应用行业 | 6 个行业标签 | 本地化文案 | ✅ |
| 认证与合规墙 | 6 个认证（ISO/CE/RoHS/SGS/DOT 等）+ 说明 | 本地化文案 | ✅ |
| 买家 FAQ | 5 问手风琴（Astryx Collapsible，首项默认展开） | 本地化文案 | ✅ |
| 底部 CTA 带 | 标题 + 说明 + RFQ / 产品目录双按钮 | 本地化文案 | ✅ |

### C. 产品中心 PLP（`/[locale]/products`）

| 组件 | 内容与行为 | 状态 |
| --- | --- | --- |
| 品类 tabs | 全部 + 各品类（数量），选中态 | ✅ |
| 型号/名称/关键词搜索 | 客户端即时筛选，含型号 FW-19 | ✅ |
| 分面筛选 | 由品类模板 `filterable=true` 参数自动生成：select 显示本地化选项、text/number 去重显示（直径、J 值、PCD、中心孔、重量、偏置、载荷、表面处理、材质、工艺）；选项带当前范围计数；多选 OR / 跨组 AND | ✅ |
| 排序 | 推荐 / 价格升降 / MOQ 升序 | ✅ |
| 产品卡 | 主图、型号+品类徽章、核心参数 3 项、价格区间、MOQ、交期、查看详情、加入对比 | ✅ |
| 空状态 | 无匹配提示 + 清除筛选按钮 | ✅ |
| 产品对比 | 最多 4 款；选中托盘（计数/清空/对比按钮）；`/[locale]/compare?ids=` 并排对比表：基础行（型号/品类/价格/MOQ/交期）+ 品类型号参数并集；差异行高亮；每列 RFQ 按钮；移动端横向滚动 | ✅ |
| 移动端筛选 | `lg` 以下折叠为 Astryx Collapsible（默认收起，显示已选数量） | ✅ |
| 分页 / 加载更多 | 产品数量大时 | 💡 |
| 列表/网格视图切换、分类介绍文案 + 分类 FAQ（SEO） | | 💡 |
| 多产品询盘车（批量 RFQ） | 从列表/PDP 收集多个 SKU 一次提交 | 🔜 下一批（对比已就绪） |

### D. 产品详情 PDP（`/[locale]/products/[slug]`）

| 组件 | 状态 |
| --- | --- |
| 面包屑 / 标题 / 型号与品类徽章 / 供应商卡片（验厂徽章、指标、链接） | ✅ |
| 图库 + 视频 tab + Lightbox + 收藏/分享/对比按钮 | ✅ |
| 购买面板：价格区间、MOQ、已售、库存/交期、变体（按钮/色块 swatch）、数量、定制选项折叠、RFQ 预填 CTA | ✅（变体未联动价格） |
| 交易信息行（支付、物流、样品等） | ✅（本地化文案） |
| 核心参数 Key attributes 卡片 | ✅ |
| 品类模板动态分组规格表 | ✅ |
| 关键词 / 应用场景标签 | ✅ |
| 相关产品 | ✅ |
| 文档下载（规格书/目录 PDF）、PDP FAQ | 💡 |
| 移动端吸底询盘条 | 🔜 下一批 |

### E. 询盘 / RFQ（`/[locale]/rfq` + `/api/rfq`）

| 组件 | 状态 |
| --- | --- |
| 产品上下文自动带入（product、quantity 预填）+ 表单校验 + 成功态 + Payload `Inquiries` 入库 | ✅ |
| 多语言表单与错误提示 | ✅ |
| 批量询盘 / 附件上传（图纸）/ 自动确认邮件 / 防刷频控 / 询盘进度查询 | 🔜 / 💡 |

### F. 公司 / 工厂 About（页面）

| 组件 / 内容 | 状态 |
| --- | --- |
| 公司简介、发展历程时间线 | 🔜 |
| 工厂实拍/视频、车间/设备清单、产能数据 | 🔜 |
| 质量体系、认证证书墙（可下载）、验厂/检测报告 | 🔜 |
| 研发能力、OEM/ODM 服务说明、团队/展会/合作品牌 | 🔜 |

### G. 解决方案 / 案例

| 组件 / 内容 | 状态 |
| --- | --- |
| 行业/场景解决方案页（痛点 + 推荐产品 + 案例 + FAQ + CTA） | 🔜 |
| 客户案例（挑战 → 方案 → 结果，配图/数据） | 🔜 |
| 客户评价 / 合作品牌 Logo 墙 | 💡 |

### H. 资源与支持

| 组件 / 内容 | 状态 |
| --- | --- |
| FAQ 中心（按主题：下单、付款、物流、质保） | 🔜 |
| 下载中心（产品目录 PDF、规格书、安装说明） | 🔜 |
| 新闻 / 展会动态 /  buying guide（模板已有 Posts，但未本地化） | 💡 |
| 购买与贸易指南（EXW/FOB/CIF、付款方式、物流时效） | 🔜 |
| 样品申请入口 | 🔜 |

### I. 联系我们（页面）

| 组件 / 内容 | 状态 |
| --- | --- |
| 联系页：邮箱/电话/WhatsApp/WeChat、办公地址与时区、营业时间、地图占位、留言表单 | 🔜（页脚与 FAQ 已有联系信息） |
| 询盘后流程说明 + 响应时效承诺 | 部分 ✅（Hero/Footer/CTA） |
| 多时区工作时间 | 💡 |

### J. 后台 / 运营（Payload）

| 能力 | 状态 |
| --- | --- |
| 产品 / 品类模板 / 动态参数字段 + 必填校验 | ✅ |
| 媒体库、四语本地化 | ✅ |
| 询盘列表 + 状态（new/replied/closed） | ✅ |
| 页面 Meta 统一管理（`page-meta`，每路由一条，四语标题/描述/OG 图，SEO 预览） | ✅ |
| 产品/品类自身 SEO 字段（PDP 的 meta 跟随产品） | 💡（当前 PDP 尚无独立 meta 字段） |
| 询盘通知/邮件模板、角色权限、操作日志 | 💡 |

## 3. 与现状对照：已实现（实验内）

- 导航 Mega Menu + 移动抽屉 + 语言切换；Footer；法律页；四语（en/zh/th/ar，ar RTL）。
- 全站搜索 / Command Palette / 搜索建议 / 结构化筛选。
- PDP 完整交互；RFQ 入库；产品品类参数模板 + 后台动态字段；轮毂示例。
- **本轮新增**：B2B 首页 10 个转化模块（Hero、数据条、品类、精选产品、优势、流程、应用、认证、FAQ、CTA）；产品中心 PLP（搜索、品类、模板参数分面筛选、排序、空状态、对比托盘）；产品对比页；**可后台管理的页面 Meta（`page-meta` 集合 + `buildPageMetadata`，覆盖 8 个代码路由）**。

## 4. 建议的下一批（按投入产出排序）

1. **公司与工厂页**（About/Factory）：把首页的信任内容展开为完整页（历程、设备、产能、证书下载、验厂报告、工厂图库/视频），并接入 Payload Globals/集合。
2. **资源与支持**：FAQ 中心 + 下载中心（PDF 目录 → Payload Media）+ 购买指南；复用 FAQ 手风琴和资源列表组件。
3. **联系页 + 悬浮/吸底联系条**（WhatsApp / 邮件 / 立即询价）：PDP 与移动端吸底 CTA 联动。
4. **多产品询盘车 + RFQ 附件上传**：与对比页共享「已选产品」；Inquiries 增加 items/附件。
5. **解决方案与案例**：用 Payload Pages/Posts + 自定义 blocks 或专门集合承载。
6. **SEO 基础设施**：JSON-LD（Organization/Product/Breadcrumb/FAQ）、hreflang、PDP 产品级 meta、sitemap 四语化。
7. **运营补齐**：询盘邮件通知、频控、Cookie 同意管理、暗色联动。

## 5. 本轮实现的页面 Meta 设计（代码路由如何继续在 Payload 后台管 meta）

- 新增集合 `page-meta`（后台「页面 Meta Page meta」，`/admin/collections/page-meta`）：
  - `route`（唯一，route key：`home / products / compare / search / rfq / legal / nav-lab / astryx-lab`）
  - `label`（后台识别用）、`path`（路径示例，仅说明）
  - `meta` 组（**本地化**）：复用 `@payloadcms/plugin-seo/fields` 的 `MetaTitleField` / `MetaDescriptionField` / `MetaImageField` / `OverviewField`（SEO 概览与通过率提示）/ `PreviewField`（搜索结果预览）。
- 共享工具 `src/utilities/pageMeta.ts`：
  - `findPageMeta(route, locale)` 读取记录；
  - `buildPageMetadata({ route, locale, fallbackTitle, fallbackDescription, path })` 按当前语言取 `meta.title/description/image`，没有记录或字段为空时**回退到代码默认值**，并复用 `mergeOpenGraph` 输出 `openGraph`。
- 所有代码路由（首页、产品中心、对比、搜索、RFQ、法律、nav-lab、astryx-lab）的 `generateMetadata` 统一走 `buildPageMetadata`。
- 模板原有的 `Pages` / `Posts` 集合保留 Payload SEO 字段与 `generateMeta`（品牌后缀改为 Meridian）；内容页仍走 CMS。
- 种子脚本 `scripts/seed-page-meta.ts` 为 8 个路由建立记录，其中 home/products/compare 写入四语标题与描述示例；其余留空演示回退。

**回答「代码建 Page 就不能在后台管 meta 吗？」**：不是。代码路由负责版式与数据组件，Payload 负责内容与 meta，两者通过 `generateMetadata` 接起来即可：每个代码路由用稳定 `route` key 在 `page-meta` 里对应一条记录（或给数据集合加 `meta` 字段，如产品跟随产品文档）。真正放弃的是「整页内容由后台 blocks 拼装」；如果要完全 CMS 拼页，继续用模板的 `Pages` 集合 + blocks 即可，两者可以并存（营销页用 CMS Page，数据驱动页用代码路由 + `page-meta`）。
