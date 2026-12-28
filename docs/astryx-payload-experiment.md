# Astryx + Next.js + Payload Website Starter 可行性实验

## 1. 结论

**通过（可行性已验证）**：Payload 管理产品/图片、Next.js App Router 读取内容、Astryx 渲染按钮/卡片/主题这条链路已在本地开发模式和生产构建模式跑通；原有 Payload Website Starter 页面与 `/admin` 保持正常，`/astryx-lab` 在 1280px 与 390px 宽度下无横向溢出、无控制台报错。

---

## 2. 版本矩阵（实际安装版本）

| 组件 | 版本 | 说明 |
| --- | --- | --- |
| Node.js | v26.15.1 | 满足 Astryx CLI `>=22.13.0` |
| npm | 11.21.3 | 项目使用 npm，`.npmrc` 里 `legacy-peer-deps=true` 来自模板 |
| Next.js | 16.4.6 | 模板原有版本，未升级 |
| React | 19.2.9 | 满足 Astryx `>=19.0.0`，无需升级 |
| React DOM | 19.2.9 | 同上 |
| Payload | 3.97.0 | 模板当前最新版 |
| `@payloadcms/next` | 3.97.0 | |
| `@payloadcms/db-sqlite` | 3.97.0 | 本地 SQLite，`DATABASE_URL=file:./payload.db` |
| `@astryxdesign/core` | 0.7.35 | **精确锁定**（package.json 无 `^`/`~`） |
| `@astryxdesign/theme-neutral` | 0.7.35 | **精确锁定**；内置 Figtree 字体，通过 `fonts.css` 本地加载 |
| `@astryxdesign/cli` | 0.7.35 | **精确锁定**（devDependency） |
| `@stylexjs/stylex` | 0.19.2 | **精确锁定**；`@astryxdesign/core` 的 peer dependency |
| Tailwind CSS | 4.3.5 | 模板原有依赖范围 `^4.1.18` |
| `@tailwindcss/postcss` | 4.3.5 | |
| TypeScript | 5.7.3 | |
| `lucide-react` | 0.563.0 | 模板原有固定版本 |

关键版本决策：

- 先检查了模板版本：**React/React DOM 已是 19.2.9，满足 Astryx 的 19+ 要求，未做任何 React/Next 升级**。
- Astryx 全部相关依赖使用 `npm install --save-exact` 精确锁定到 `0.7.35`（StyleX `0.19.2`），并在 `package-lock.json` 中锁定解析结果。
- 使用 Payload 官方 `website` 模板 + 本地 SQLite（`@payloadcms/db-sqlite`），没有使用任何云数据库/需要登录的外部服务。
- 没有替换模板主体；只新增了最小 `Products` collection、种子产品、`/astryx-lab` 路由和 Astryx provider/CSS 接入。
- 种子图片改为读取模板已自带的本地 webp 文件（`src/endpoints/seed/*.webp`），因为原模板通过 GitHub raw 拉取图片在本次环境出现 IPv6 连接超时（10s）；本地读取后 seed 稳定在 2.6s 完成。

---

## 3. 实际执行过的命令

### 3.1 初始化与安装

```bash
cd AstryxPayloadLab

# 官方 website 模板 + SQLite；--no-git 避免初始化/提交 git
npx create-payload-app@latest astryx-payload-lab -t website \
  --db sqlite --db-connection-string "file:./payload.db" \
  --use-npm --no-agent --no-git
# 生成在 ./astryx-payload-lab 后移动到实验根目录

# Astryx：精确版本
npm install --save-exact \
  @astryxdesign/core@0.7.35 \
  @astryxdesign/theme-neutral@0.7.35 \
  @stylexjs/stylex@0.19.2
npm install --save-dev --save-exact @astryxdesign/cli@0.7.35

# Astryx 初始化（生成/更新 AGENTS.md、GEMINI.md 指南）
npx @astryxdesign/cli init

# 生成 Payload types（包含新增的 Product 类型）
npm run generate:types
```

### 3.2 种子数据

`scripts/seed-demo.ts` 负责确保存在一个本地管理员，然后调用模板的 `seed()`。实际执行时先启动 dev server，再通过 Payload 登录接口拿 cookie，调用模板自带的 `/next/seed`：

```bash
npm run dev   # http://localhost:3000

# 本地演示管理员（仅本地实验用）：<LAB_EMAIL> / <LAB_PASSWORD>
curl -s -c /tmp/astryx-cookies.txt \
  -H 'Content-Type: application/json' \
  -d '{"email":"<LAB_EMAIL>","password":"<LAB_PASSWORD>"}' \
  http://localhost:3000/api/users/login

curl -s -b /tmp/astryx-cookies.txt -X POST \
  http://localhost:3000/next/seed
# => {"success":true}
```

种子结果（`GET http://localhost:3000/api/products?depth=1&limit=1` 可验证）：

- 产品名称：`Astryx × Payload Starter Kit`
- 描述：`A demo product seeded in Payload. Its name, description, and image are read by Next.js and rendered inside Astryx cards.`
- 关联图片：Payload media 上传图片，页面实际通过 `next/image` 加载成功
- 其余模板内容：3 篇示例 posts、首页、contact 页面、header/footer globals 等均按模板 seed 成功

### 3.3 开发模式验证

```bash
npm run dev
# 开发验证（Playwright 使用本机 Google Chrome）
SHOT_PREFIX=dev BASE_URL=http://localhost:3000 node scripts/verify-astryx-lab.mjs
```

访问地址：

- 首页：<http://localhost:3000/>
- Payload Admin：<http://localhost:3000/admin>（登录页可访问；本地管理员 `<LAB_EMAIL>` / `<LAB_PASSWORD>`，仅实验用）
- 实验页：<http://localhost:3000/astryx-lab>

### 3.4 生产构建与启动验证

```bash
npm run build       # 包含 next build + postbuild next-sitemap
npm run start       # next start

SHOT_PREFIX=prod BASE_URL=http://localhost:3000 node scripts/verify-astryx-lab.mjs
```

可选检查：

```bash
npx @astryxdesign/cli doctor
# summary: pass: 14, warn: 0, fail: 0
```

---

## 4. Astryx 组件边界（Server / Client Component）

| 文件 | 边界 | 用法与结论 |
| --- | --- | --- |
| `src/app/(frontend)/astryx-lab/page.tsx` | **Server Component**（无 `'use client'`） | 直接 `import { Card } from '@astryxdesign/core/Card'` 和 `import { Button } from '@astryxdesign/core/Button'`。Card 服务端渲染正常；Astryx Button 自身 bundle 带 `'use client'`，从 Server Component 导入并由 Next.js 自动建立客户端边界，带 `href` 的链接按钮通过 `LinkProvider` 渲染为 Next.js `<Link>`（实际渲染为 `<a href="/admin">`、`<a href="/admin/collections/products">`）。 |
| `src/app/(frontend)/astryx-lab/AstryxLabActions.tsx` | **Client Component**（文件顶部 `'use client'`） | 使用 `useState` + Astryx `<Button onClick={...}>` 做交互。点击后 label 从 `Test interaction` 变为 `Clicked 1 time`，并出现 `Reset` 按钮；Playwright 实测通过。 |
| `src/providers/AstryxProviders.tsx` | **Client Component**（`'use client'`） | 提供 Astryx `Theme`（neutral theme）+ `LinkProvider component={NextLink}`。 |
| `src/providers/index.tsx` | Server Component（模板原有 provider 组合处） | 在 Payload `ThemeProvider` / `HeaderThemeProvider` 内包入 `AstryxProviders`，使整个 App Router 树都能使用 Astryx 主题与 Link 上下文。 |

结论：**Astryx 的 Card 可在 Server Component 直接使用；Button 可以直接从 Server Component 导入做链接/静态按钮，需要 `onClick` 等事件状态时放进带 `'use client'` 的组件即可。** 未发现必须为 Card 单独加 `'use client'` 的情况。

---

## 5. CSS / 主题共存

### 5.1 `globals.css` 接入方式

按 Astryx 文档「已有 Tailwind 应用」的方式接入 `src/app/(frontend)/globals.css`：

1. 在文件最顶部、`@import 'tailwindcss'` **之前**声明 cascade layer 顺序：
   ```css
   @layer reset, theme, base, astryx-base, astryx-theme, components, utilities;
   ```
2. 保留模板原有 `@import 'tailwindcss'`、`@import 'tw-animate-css'`、`@config`、`:root`、`[data-theme='dark']`、`@theme inline` 全部不动。
3. 在其后追加 Astryx 预构建 CSS：
   ```css
   @import '@astryxdesign/theme-neutral/fonts.css';
   @import '@astryxdesign/core/reset.css';
   @import '@astryxdesign/core/astryx.css';
   @import '@astryxdesign/theme-neutral/theme.css';
   ```
4. 因为模板已有自己的 `data-theme` 颜色体系，按文档补充 color-scheme 保护：
   ```css
   :where(html:not([data-theme])) { color-scheme: light; }
   [data-theme='dark'] { color-scheme: dark; }
   ```
5. **没有导入** `@astryxdesign/core/tailwind-theme.css`：该 bridge 会重新映射 `rounded-lg`、`shadow-md` 等 Tailwind 工具类到 Astryx token，可能改变模板原有 shadcn/Tailwind 样式；实验目标是共存，因此保持模板 Tailwind token 不变。

### 5.2 发现并解决的 `data-theme` 冲突（重要）

- Payload 模板通过 `<html data-theme="light|dark">` 切换自身主题，并且 `globals.css` 里有一条：
  ```css
  html { opacity: 0; }
  html[data-theme='dark'], html[data-theme='light'] { opacity: initial; }
  ```
- Astryx `Theme` 默认 `mode="system"` 时，根 Theme 的 `useEffect` 会 **移除** `document.documentElement` 的 `data-theme` 属性。两者叠加导致首版实验页和首页整页透明（截图全白）。
- 修复：`AstryxProviders.tsx` 使用 `<Theme mode="light" theme={neutralTheme}>`，让 Astryx 显式写入 `data-theme="light"`；外层 Payload `ThemeProvider` 随后仍可按模板偏好写入最终 `data-theme`。修复后所有页面正常显示，`data-theme` 保持 `light`（或模板切换为 `dark`），`html` 透明度为 `1`。
- 副作用：模板切到 dark 时，模板页面变暗，但 Astryx 组件仍是 light 主题（因为 Theme 被固定为 light）。实验页在 dark 模式下文字仍清晰、无溢出、无报错；若未来要完整暗色 Astryx，需要做主题模式联动。

### 5.3 原页面未被破坏

- 保留模板首页、Header/Footer、shadcn/Tailwind 页面主体与 `/admin`。
- Playwright 在 1280px 与 390px 下检查首页：HTTP 200、header/footer 可见、无横向溢出、`data-theme` 正常、无控制台/页面/资源错误。
- 肉眼核对 `docs/evidence/*-homepage-*.png`：首页 Hero、Core features、Recent posts、CTA、Footer 样式正常。

---

## 6. 实际验证结果

### 6.1 开发模式

- `npm run dev` 启动成功（Next.js 16.4.6 Turbopack，Ready in 293ms）。
- `/`、`/admin`、`/astryx-lab` 均返回 HTTP 200；`/admin` 显示登录页（Welcome to your dashboard / Email / Password / Login）。
- `GET /api/products?depth=1&limit=1` 返回种子产品 `Astryx × Payload Starter Kit` 及图片对象。
- `/astryx-lab`（1280×900 与 390×844）：
  - 3 张 `.astryx-card`、3 个 `.astryx-button`（2 个链接按钮 + 1 个交互按钮，点击后多一个 Reset）
  - 产品名称、描述、图片全部渲染；图片 `complete=true` 且 `naturalWidth>0`
  - 卡片有边框、圆角、背景；按钮有背景与高度
  - 点击 `Test interaction` 后变为 `Clicked 1 time`，Reset 可见
  - `document.documentElement.scrollWidth == viewport width`（390/1280），无横向溢出
  - console errors = 0，page errors = 0，request failures = 0

### 6.2 生产构建

- `npm run build` **成功**：
  - Turbopack 编译成功（18.2s）
  - TypeScript 检查通过
  - 生成 17 个静态页面
  - 路由表包含 `ƒ /astryx-lab`、`ƒ /admin/[[...segments]]`、`○ /` 等
  - `postbuild` 的 `next-sitemap` 也成功完成

### 6.3 生产启动（`next start`）

- `npm run start` 启动成功，localhost:3000。
- `/`、`/admin`、`/astryx-lab` 均返回 200。
- `verify-astryx-lab.mjs`（`SHOT_PREFIX=prod`）在桌面 1280px 与移动 390px 下 **全部检查通过**：
  - 3 张 Astryx 卡片、3 个 Astryx 按钮正常渲染
  - Payload 真实产品名称/描述/图片正常显示
  - 交互按钮点击状态更新正常
  - 无横向溢出、无 console/page/request 错误
  - 原模板首页 header/footer/主题正常，`/admin` 可访问
- 生产日志仅见非致命警告：Payload 未配置 email adapter；`sharp` 存在重复 libvips dylib 警告（模板依赖引起，不影响运行）。

### 6.4 截图与机器可读证据

所有证据位于 `docs/evidence/`：

| 文件 | 说明 |
| --- | --- |
| `dev-astryx-lab-desktop.png` / `dev-astryx-lab-mobile.png` | dev 模式 `/astryx-lab` 全页截图 |
| `dev-astryx-lab-desktop-after-click.png` / `dev-astryx-lab-mobile-after-click.png` | dev 点击交互后截图 |
| `dev-homepage-desktop.png` / `dev-homepage-mobile.png` | dev 原模板首页截图 |
| `dev-admin-desktop.png` / `dev-admin-mobile.png` | dev `/admin` 登录页截图 |
| `prod-astryx-lab-desktop.png` / `prod-astryx-lab-mobile.png` | 生产 `next start` 的 `/astryx-lab` 截图 |
| `prod-astryx-lab-desktop-after-click.png` / `prod-astryx-lab-mobile-after-click.png` | 生产模式点击交互后截图 |
| `prod-homepage-desktop.png` / `prod-homepage-mobile.png` | 生产模式原模板首页截图 |
| `prod-admin-desktop.png` / `prod-admin-mobile.png` | 生产 `/admin` 截图 |
| `prod-astryx-lab-desktop-dark.png` | 附加：模板 localStorage 切 dark 时的 `/astryx-lab` 截图 |
| `verify-dev.json` / `verify-prod.json` | Playwright 输出的每项检查结果、DOM/样式指标、错误列表 |

`verify-dev.json`、`verify-prod.json` 中 `failed` 均为 `false`；`astryx doctor` 结果为 `pass: 14, warn: 0, fail: 0`。

---

## 7. 改动文件清单

新增：

- `src/collections/Products.ts`：最小 Products collection（`name`、`description`、`image` → media，读公开、写需登录）
- `src/app/(frontend)/astryx-lab/page.tsx`：`/astryx-lab` Server Component，Local API 读取产品并渲染 Astryx Card/Button
- `src/app/(frontend)/astryx-lab/AstryxLabActions.tsx`：`'use client'` 交互按钮组件
- `src/providers/AstryxProviders.tsx`：Astryx Theme + LinkProvider 客户端 Provider
- `scripts/seed-demo.ts`：本地管理员 + 模板 seed 脚本辅助
- `scripts/verify-astryx-lab.mjs`：Playwright/Chrome 验证与截图脚本
- `docs/astryx-payload-experiment.md`：本文档
- `docs/evidence/*`：截图与 JSON 验证报告
- `AGENTS.md`、`GEMINI.md`：`npx @astryxdesign/cli init` 生成的代理指南
- 运行产物：`payload.db`、`public/media/*`（种子图片）

修改：

- `package.json`：新增精确版本 Astryx/StyleX 依赖与 `@astryxdesign/cli` devDependency
- `package-lock.json`：对应锁定
- `src/payload.config.ts`：注册 `Products` collection
- `src/payload-types.ts`：`npm run generate:types` 重新生成
- `src/endpoints/seed/index.ts`：清理时包含 `products`；创建种子产品；种子图片改为读取本地 webp
- `src/app/(frontend)/globals.css`：顶部 cascade layer + Astryx CSS 导入 + color-scheme 保护
- `src/providers/index.tsx`：包裹 `AstryxProviders`

没有 commit、push、deploy；项目目录内未初始化 git。

---

## 8. 残留问题与风险

1. **Astryx 仍是 Beta（0.7.35）**：组件 API、CSS 输出、CLI 行为可能随版本变化；已精确锁版本，升级需按 Astryx `upgrade` 指引回归验证。
2. **`data-theme` 所有权冲突（需要留意）**：Payload 模板用 `<html data-theme>` 控制自身主题及 `html { opacity }`；Astryx 默认 `mode="system"` 会移除该属性导致整页透明（实验初版已实测复现并修复）。当前通过 `mode="light"` 固定 Astryx 为亮色规避；结果是模板切 dark 时 Astryx 卡片仍为亮色，尚未做暗色联动。若未来需要完整暗色风格，应设计统一的主题同步层并回归测试。
3. **Tailwind 共存策略**：未启用 `@astryxdesign/core/tailwind-theme.css` bridge，避免 Astryx token 覆盖模板 Tailwind 的圆角/阴影/颜色工具类；如未来需要 bridge，需要检查模板现有类名冲突并做视觉回归。当前 Astryx CSS 自定义属性与模板 `:root` 变量已共存，但两份主题体系仍独立。
4. **数据库/生产迁移**：当前 SQLite `payload.db` 由 dev schema push + seed 建立，适合本地实验；生产环境应改为 Payload migrations（`payload migrate`）并管理数据库文件/媒体存储，不应依赖 dev push。
5. **种子依赖**：原模板 seed 从 GitHub raw 下载图片，在本机出现 IPv6 超时；已改为读取模板自带 webp 文件。若后续运行原始模板 seed，需注意网络环境。
6. **依赖告警**：安装/审计显示模板依赖链有 13–17 个 npm audit 告警；生产日志有 sharp 重复 libvips dylib 非致命警告；Payload 未配置 email adapter（仅控制台输出邮件）。本实验未处理这些模板既有问题。
7. **演示凭据**：`<LAB_EMAIL> / <LAB_PASSWORD>` 仅用于本地实验，不具备生产安全性；`.env` 中 `PAYLOAD_SECRET` 为模板生成值，不能用于生产。
8. **验证范围**：浏览器验证使用本机 Google Chrome（Playwright channel `chrome`），视口 1280×900 与 390×844；未做真实移动设备、Safari/Firefox、可访问性审计或压力测试。

---

## 9. 待用户决定事项

1. 是否把该实验方案推进为正式项目：若推进，需要确定主题方案（是否做 Payload dark ↔ Astryx dark 联动、是否使用 Astryx 自定义主题/扩展到更多组件如表单）。
2. 是否保留当前新增的 `Products` collection 作为正式产品模型，还是映射到已有的 Posts/Pages 内容模型或替换为真实业务字段。
3. 是否要将种子/演示数据与 `<LAB_EMAIL>` 凭据替换为正式初始化流程，以及是否清理 `docs/evidence` 实验产物。
4. 是否将 `scripts/seed-demo.ts` 和 `scripts/verify-astryx-lab.mjs` 保留在项目中，或整理进正式测试/CI。
5. 是否允许后续由你自行 commit / push / deploy（本次按要求未执行）。

---

## 附加实验：把本地图片上传 Payload Media 并用 Astryx Carousel 渲染

- 来源目录：`./demo-images`（12 个文件，其中 3 个为重复副本，按内容 SHA-256 去重后实际 9 张）。
- 上传脚本：`scripts/upload-carousel-media.ts`（Payload Local API `payload.create({ collection: 'media', data: { alt }, file: ... })`，幂等：按 `alt` 前缀 `Twitter Inbox image NN · ...` 复用已有媒体）。
- 上传结果：9 条 Media 记录（id 5–13），文件写入 `public/media/`，清单在 `docs/evidence/carousel-media.json`；跳过的重复文件：`HXjHKVoaMAAecPk.png`、`HXjIv-YbwAAazzf.png`、`HXjIv8Da4AAk24x (1).png`。
- `/astryx-lab` 新增「Uploaded images」区块：`import { Carousel } from '@astryxdesign/core/Carousel'`（该组件为 `'use client'`，从 Server Component 传入 9 个由 Payload Media 生成的 `<figure>` 子项即可）；读取 `media` 集合中 `alt` 以 `Twitter Inbox image ` 开头的条目，按 `alt` 排序。
- 轮播配置：`gap={1.5}`、`hasButtons`、`hasSnap`、`hasLoop`、`label/aria-label="Twitter Inbox uploaded images"`。
- 验证脚本：`scripts/verify-carousel.mjs`（本机 Chrome / Playwright）：
  - dev（`docs/evidence/verify-carousel-dev.json`）：桌面 1280×900 与移动 390×844 均 9 个 slide、9 张图片 URL 均可访问、可见图片已加载、无横向溢出、检测到 Scroll left / Scroll right 按钮、点击 Scroll right 后 `scrollLeft` 0 → 246、0 控制台/页面/请求错误；截图 `carousel-dev-desktop.png`、`carousel-dev-mobile.png`。
- `npm run build` 在新增轮播后仍通过（exit 0）。

---

## 四语言（en / zh / th / ar）最小 Demo

- Payload `payload.config.ts`：开启 `localization`，locales = `en`（默认）、`zh`、`th`、`ar`（`rtl: true`），`fallback: true`；`Products` 的 `name`、`description` 字段加 `localized: true`（image/SKU 等不翻译）。重新生成 `src/payload-types.ts`。
- 翻译数据脚本：`scripts/seed-product-locales.ts`（通过 Local API 按 locale 写入/读取同一产品 4 种语言；en/zh/th/ar 各一组翻译；`payload.db` 因新增本地化表结构已重置并重新 seed，旧数据备份在 `/tmp/astryx-payload.db.bak`、`/tmp/astryx-media-bak`）。
- 路由迁移：
  - `src/app/(frontend)/[slug]` → `[locale]/[slug]`，`page.tsx` → `[locale]/page.tsx`；`astryx-lab` → `[locale]/astryx-lab`
  - 新增 `src/utilities/locales.ts`（locales/labels/Astryx locale 映射/`dirOf`/normalize）与 `src/middleware.ts`（`/` → `/en`，`/astryx-lab` → `/en/astryx-lab`，转发 `x-locale` 请求头）
  - 根 layout 读取 `x-locale` 设置 `<html lang dir>`，并传 `locale` 给 Providers
  - 旧 `/posts`、`/search` 暂保留在原路径（本轮只本地化实验页与其依赖的页面路由）
- Astryx locale provider：`src/providers/AstryxProviders.tsx` 包 `InternationalizationProvider`：
  - import `@astryxdesign/core/locales/zh-CN.generated.js` 与 `ar-SA.generated.js`，通过 `messages` 传入
  - `th-TH` 无官方内置目录，用 `overrides` 补 Carousel 的 4 个内置文案（label/scrollLeft/scrollRight/slideLabel）
  - `dir` 与 `<html dir>` 保持同步（`ar` → rtl）
- `/astryx-lab` 页面：读取 `params.locale`，Payload 查询传 `locale`；有 4 语言切换链接；页面内主要文案四语化（产品名/描述来自 Payload）。
- 验证脚本：`scripts/verify-i18n.mjs`，结果 `docs/evidence/verify-i18n.json`；截图 `docs/evidence/i18n-{en,zh,th,ar}-desktop.png`、`i18n-{zh,ar}-mobile.png`：
  - Payload API：`/api/products?locale=en|zh|th|ar` 分别返回对应语言的名称
  - 页面 `html lang/dir`：en/zh/th = ltr，ar = rtl；四语言均渲染对应产品名、9 张轮播
  - Astryx 内置文案：zh「第 1 张幻灯片，共 9 张」/「向左滚动」；th「สไลด์ที่ 1 จาก 9」/「เลื่อนไปทางซ้าย」；ar「الشريحة ١ من ٩」/「التمرير إلى اليمين」
  - 轮播点击：ltr 语言 scrollLeft 0 → +918（桌面）/ +246（移动）；ar RTL 0 → -918 / -246（正常反向滚动）
  - 桌面/移动全部无横向溢出、0 console/page error；`npm run build` 通过

---

## 附加实验：RFQ / 询盘表单 + 产品上下文 + Payload 入库

- 新 collection：`src/collections/Inquiries.ts`（slug `inquiries`，admin 默认列 name/company/email/product/locale/status/createdAt；字段：name*, company, email*, phone, country, quantity, message*, product→products, locale(en/zh/th/ar)*, sourcePath, status(new/replied/closed, 默认 new)；access 全部要求已认证用户；已注册进 `payload.config.ts` 并重新生成 `src/payload-types.ts`）。
- 页面：`src/app/(frontend)/[locale]/rfq/page.tsx`（force-dynamic；读取 `searchParams.product` 作为数字 id 查询 Payload Products，传入当前 `locale` 获取翻译后的名称/描述/图片；无 product 时显示通用询盘入口；四语言切换保留 `?product=`；RTL 随 locale）。
- 表单客户端组件：`src/app/(frontend)/[locale]/rfq/RfqForm.tsx`，完全使用 Astryx `TextInput` / `TextArea` / `NumberInput` / `Button` / `Card`：
  - 字段：姓名*、公司、工作邮箱*、电话/WhatsApp、国家/地区、预计数量（`NumberInput hasClear`）、需求描述*（TextArea），另有隐藏 honeypot `website`；必填/邮箱格式/描述长度前端校验并显示错误 Banner。
  - 提交 POST `/api/rfq`；成功后显示成功卡片与 `RFQ-xxxx` 编号，可再次提交；表单文案在 `rfq/copy.ts` 四语化（en/zh/th/ar）。
- API：`src/app/api/rfq/route.ts`（Server Route，位于 `(payload)/api/[...slug]` 之外，静态路径优先）：
  - honeypot 命中直接返回 `{ ok: true, reference: 'RFQ-0000' }` 不入库
  - 服务端校验 name/email/message(>=10 chars)/locale/quantity/productId（productId 必须存在）
  - `payload.create({ collection: 'inquiries', data: {...} })`；返回 `{ ok, id, reference: RFQ-${id.padStart(4,'0')} }`，201
  - 当前无邮件通知（Payload 未配置 email adapter）、无附件上传、无频控（仅 honeypot），留待正式项目补充。
- `/astryx-lab` 每个产品卡新增主按钮「Request a quote / 获取报价 / ขอใบเสนอราคา / طلب عرض سعر」，链接到 `/{locale}/rfq?product={id}`。
- 工具与重置：
  - 新增 `scripts/ensure-admin.ts`（无 admin 时创建本地 `<LAB_EMAIL>` / `<LAB_PASSWORD>`）。
  - 因新增 collection 触发 drizzle push `index ... already exists`，已再次删除 `payload.db` 以全新 schema 启动，并用 `/next/seed`（登录 cookie）重新 seed 模板内容，再执行 `upload-carousel-media.ts` 与 `seed-product-locales.ts`；旧库备份在 `/tmp/astryx-payload-i18n.db.bak`。
- 验证脚本：`scripts/verify-rfq.mjs`（Playwright 本机 Chrome + APIRequestContext 登录 admin API），结果 `docs/evidence/verify-rfq.json` 全部 PASS：
  - API 校验：空字段 400 `validation_failed`；honeypot 200 `RFQ-0000`
  - `zh-desktop` 1280×900：从 `/zh/astryx-lab` 点击产品 CTA → `/zh/rfq?product=1` → 产品上下文显示「Astryx × Payload 入门套装」→ 填表提交 → 显示 `RFQ-0001`；Payload 记录字段（name/company/email/phone/country/quantity=500/message/locale=zh/status=new/product=1/sourcePath）全部匹配
  - `ar-mobile` 390×844：RTL（`html dir=rtl lang=ar`）、阿拉伯语产品上下文「Astryx × حزمة بداية Payload」、填表提交成功 `RFQ-0002`；Payload 记录匹配、桌面/移动前后无横向溢出、0 console/page/request error
  - `en-general`：`/en/rfq` 无 product 时显示 General inquiry + 空表单
  - 截图：`docs/evidence/rfq-{zh-desktop,ar-mobile}-{form,success}.png`、`rfq-en-general.png`
  - 本地 DB 保留两条演示询盘 `RFQ-0001`（zh）与 `RFQ-0002`（ar），可在 `/admin/collections/inquiries` 查看。
- `npm run build` 通过；构建路由包含 `ƒ /[locale]/rfq`、`ƒ /api/rfq`。

---

## 附加实验：B2B 顶部导航（Mega Menu + 移动端抽屉导航）

- 新页面：`/[locale]/nav-lab`（四语言均可访问），品牌为虚构演示站 **Meridian**；作为顶部导航实验展示页，包含「产品分类 / 工厂实力 / 资源中心」三组示例条目和各自锚点区块。
- 新组件：
  - `src/components/nav/SiteTopNav.tsx`（`'use client'`）：基于 Astryx `TopNav` + `TopNavHeading` + `TopNavMegaMenu` + `TopNavMegaMenuItem` + `TopNavMegaMenuFeaturedCard` 构建桌面端三组全宽 Mega Menu（每组 4 个带图标/描述的链接 + 右侧推荐卡片）；`endContent` 放语言 `DropdownMenu`（`DropdownMenuItem` 链接到对应 locale 的当前页面）与桌面端「获取报价」CTA 按钮。
  - `src/components/nav/SiteShell.tsx`：使用 Astryx `AppShell`（`variant="section"`、`height="auto"`、`contentPadding={0}`、`mobileNav={{ breakpoint: 'md' }}`）包裹页面；`topNav` 传入 `SiteTopNav`；768px 以下 `AppShell` + `TopNav` 自动渲染移动端汉堡按钮与 `MobileNav` 抽屉，并把 TopNav 的 `startContent` 菜单项收进抽屉内变成可展开的手风琴；附简单演示页脚。
  - `src/components/nav/navData.ts`：四语言导航数据（品牌、三组菜单 label、每组 4 个条目 + featured 卡片、页面提示文案）；`src/components/nav/NavIcon.tsx`：内联 SVG 图标。
  - 说明：Astryx 0.7.35 的 `NavMenu` 子路径仅导出 `NavHeadingMenu`（侧栏/标题菜单），顶部 Mega Menu 实际组件为 `TopNavMegaMenu`；移动端抽屉导航由 `MobileNav`（`AppShell` 内部渲染）实现；`Drawer` 是详情检查器型侧滑面板，不适合替代导航抽屉，本轮未使用。
- Shell 接入与模板隔离：
  - `src/middleware.ts` 对 `/{locale}/(astryx-lab|rfq|nav-lab)` 设置 `x-astryx-shell: 1`；`src/app/(frontend)/layout.tsx` 读到后跳过 Payload 模板自带 `Header`/`Footer`，改由页面内 `SiteShell` 提供 Astryx 顶栏与页脚。模板首页 `/en` 等其他页面保持原 Header/Footer 不变。
  - `/[locale]/astryx-lab` 与 `/[locale]/rfq` 改为包在 `SiteShell` 内（移除原本的 `<main>`，由 AppShell 提供 main landmark）；语言切换胶囊改为原生 `<a>`。
  - 修复语言切换后根 `<html lang/dir>` 不更新的问题：顶部语言下拉使用 `DropdownMenuItem` 的 `href` + `onClick`（普通左键点击 `preventDefault` 后 `window.location.assign(href)` 强制整页加载，保留中键/新标签语义）；页面内语言胶囊也改为原生 `<a>`，这样根 layout 与 Astryx Providers 会按新 locale 重新初始化。
- 验证脚本：`scripts/verify-nav.mjs`（Playwright 本机 Chrome），结果 `docs/evidence/verify-nav.json` 六个流程全部 PASS：
  - `zh-desktop` 1280×900：三组菜单标签「产品分类 / 工厂实力 / 资源中心」；hover 打开产品 Mega Menu、点击打开资源 Mega Menu；面板在视口内、4 条链接 + featured 卡片完整；featured 链接跳转 `/zh/rfq` 与 `/zh/astryx-lab`；RFQ CTA href `/zh/rfq`；无模板 Header；无横向溢出、0 错误。
  - `ar-desktop` 1280×900：RTL 正常；阿拉伯语三组菜单与产品面板内容正确且面板不溢出；语言 `DropdownMenu` 显示 4 个链接，点击 English 后整页跳转到 `/en/nav-lab`，`html lang=en dir=ltr` 与 wrapper 同步（marker 验证为整页重载），无溢出/0 错误。
  - `th-desktop` 1280×900：泰语三组菜单与 Mega Menu 正常，无溢出/0 错误。
  - `zh-mobile` 390×844：汉堡按钮可见，三组 Mega 触发项不在顶栏显示；打开抽屉（320px 靠右，LTR inline-end）含三组菜单；默认全部折叠，点击产品分类展开显示 4 项与 featured 卡片；Escape 关闭；重开点击 featured 链接跳转 `/zh/astryx-lab` 并收起抽屉；无溢出/0 错误。
  - `ar-mobile` 390×844：RTL 顶栏汉堡按钮位于起始边（左侧）；抽屉 320px 靠左（RTL inline-end），三组菜单阿拉伯语；展开资源中心点击 RFQ 链接跳转 `/ar/rfq`，页面方向/标题正常；关闭按钮可关闭抽屉；无溢出/0 错误。
  - `shell-scoping`：模板首页 `/en` 仍使用 Payload Header（无 Astryx TopNav、保留 Posts 链接）；`/en/astryx-lab` 与 `/en/rfq` 使用 Astryx TopNav；页面均 200。
  - 截图：`docs/evidence/nav-{zh,ar,th}-desktop-mega*.png`、`nav-ar-language-menu.png`、`nav-{zh,ar}-mobile-bar.png`、`nav-{zh,ar}-mobile-drawer*.png`。
- 回归验证：
  - `scripts/verify-i18n.mjs` 全部 PASS（8 个 locale×viewport 组合），四语言 `html lang/dir`、轮播、翻译、无溢出保持不变；截图已更新为带 Astryx 顶栏版本。
  - `scripts/verify-rfq.mjs` 全部 PASS（zh 桌面 / ar 移动 / en 通用），本地 DB 重跑后仍保留演示询盘 `RFQ-0001`/`RFQ-0002`；`scripts/verify-carousel.mjs` 全部 PASS。
  - `npm run build` 通过；构建路由包含 `ƒ /[locale]/nav-lab`。
- 多语言切换纠正（对照市面常见格式）：右上角语言触发器改为「旗帜 + 当前语言短标签 + chevron」（EN / 中文 / ไทย / العربية），下拉每项为「旗帜 + 语言原生名」，当前语言带 ✓ 和 `aria-current="true"`。旗帜 SVG 取自 theSVG 仓库（`github.com/glincker/thesvg`，MIT）的 `public/icons/flag-{gb,cn,th,sa}/default.svg`，保存于 `public/flags/{gb,cn,th,sa}.svg`（附 `public/flags/thesvg-LICENSE.txt`）；旗帜为装饰性 `alt="" aria-hidden="true"`，可访问名称始终来自文字标签。`verify-nav.mjs` 已增加 trigger/menu 旗帜加载、`alt`/`aria-hidden`、四语言 src 顺序与 active 标记检查并全部 PASS。
- 当前限制（演示性质）：导航内大部分产品/工厂/资源条目指向 `#products`、`#factory`、`#resources` 页内锚点（只有目录与 RFQ 链接到现有页面），没有为每个分类/能力创建真实落地页；导航数据是硬编码四语 JSON，尚未接入 Payload `Navigation` global；更多 Astryx 组件（如 `Drawer`、`NavHeadingMenu`）未覆盖。

---

## 附加实验：B2B Footer（左中右三栏 + 外链渠道）

### 调研参考
- **NN/G《Web Page Footers 101: Design Patterns and When to Use Each》**：页脚是「第二次说服机会」与「难找内容的兜底」；联系方式应始终出现在页脚；将页脚当作 doormat/sitemap 导航（适合长页面）；可信度标识/认证徽章可用于建立权威，但不宜堆砌；社交主页适合放链接而非不活跃的嵌入动态；页脚应保持一致、可预期。
- **真实 B2B / 工业站点页脚结构抽样**（Playwright 读取 2026-12 页面 footer）：
  - **Festo**：Online Shop / Contact / Quick Links / Industry Segments 四组链接 + 底部法律与采购条款。
  - **TE Connectivity**：Support / Partner / FAQ / Terms 分组 + 四个社媒图标链接（Facebook、LinkedIn、YouTube、Instagram）+ Terms/Privacy/Cookie/Accessibility/Site Map 法律行。
  - **KSB**：Industries、Supplier Portal（标注 opens in a new tab）等外链 + 法律/合规/产品安全行。
  - **WAGO / Bosch Rexroth**：产品与服务、Trade Partners、Where to Buy + Imprint / Privacy / GTC / Cookie Settings 等法律链接。
  - **Global Sources**：Buyer Tools / Supplier Tools / Trade Shows / About / Social 下载 + Help/RFQ/Intellectual Property 等。
  - 共同模式：按用户旅程分成产品/行业/资源/支持/公司多列；把联系与 RFQ 放在显眼位置；法律与合规单独成行；外链（社媒、店铺、供应商门户）与站内导航区分，并明确新标签页语义。
- **本地其他项目**：TwitterInbox 的 `BaseLayout.astro` 为极简 footer（品牌、说明、少量外链）；Payload 模板 Footer 为黑底 + CMS 动态导航 + 主题切换。本轮沿用 Astryx 中性浅色视觉体系，把两者升级为完整 B2B 页脚。

### 实现（按「左中右三栏」反馈调整）
- 新增 `src/components/footer/`：
  - `SiteFooter.tsx`（Server Component）替换 `SiteShell` 里原来的极简页脚，所有使用 SiteShell 的页面（`/[locale]/nav-lab`、`/astryx-lab`、`/rfq`、`/legal`）统一显示。
  - 顶部 **RFQ 转化带**：eyebrow + 标题 + 说明 + 回复时长提示 + Astryx `Button`（主 CTA「提交询盘」→ `/{locale}/rfq`，次 CTA「浏览产品目录」→ `/{locale}/astryx-lab`）。
  - **核心三栏布局**（`lg:grid-cols-[1.05fr_1.65fr_1.05fr]`，按反馈从左到右）：
    - **左栏（品牌 + 销售信息）**：`BrandMark` 图标 logo + Meridian 字标 + 简介；Astryx `Badge` 认证（ISO 9001 / CE / RoHS）；联系销售 `dl`：邮箱 `mailto:sales@meridian-demo.example`、电话 `tel:+86...`、工厂地址、工作时间。
    - **中栏（分类栏目）**：3 个链接组（产品分类 / 工厂实力 / 资源与支持），每组 5 个站内链接；桌面端 3 列并排，移动端由 `FooterLinkGroups.tsx`（`'use client'`）切换为 Astryx `Collapsible` 手风琴（默认折叠，`aria-expanded/aria-controls` 由组件管理）。SSR 默认桌面列，挂载后按 `<768px` 切换，避免 hydration mismatch。
    - **右栏（外部渠道）**：5 个分平台外链卡片（LinkedIn / YouTube / Facebook / Instagram / Alibaba），每个包含平台图标 + 名称 + 简述 + ↗ 指示；`target="_blank"`、`rel="noopener noreferrer"`；`aria-label` 含平台、说明与本地化「在新标签页打开」。图标取自 theSVG 仓库（`github.com/glincker/thesvg`，MIT）：`public/social/{linkedin,youtube,facebook,instagram,alibaba}.svg` + `thesvg-LICENSE.txt`；`alt="" aria-hidden="true"`，仅为装饰。
  - **联系信息图标化**：邮箱 / 电话 / 地址 / 工作时间四项均改为「16px 线性图标 + 标签 + 具体内容」结构（`ContactIcon.tsx`：mail/phone/pin/clock，图标 `aria-hidden`，文字标签保留），`verify-footer.mjs` 增加 4 项联系图标与标签/数值检查。
  - **页脚 Logo**：按反馈放大为 40px 地球经线图标 + `Meridian` 字标（`BrandMark size="lg"`），并包成指向 `/{locale}/nav-lab` 的可点击品牌链接；`verify-footer.mjs` 增加 logo 链接与尺寸检查。
  - **底部法律行**：版权 + 虚构演示声明；法律链接（隐私政策 / 使用条款 / Cookie 设置 → 新增 `/[locale]/legal#privacy|terms|cookies` 页面，四语 + RTL；网站地图 → `/sitemap.xml`）；语言/地区指示（旗帜 + 语言名，复用 `LocaleFlag`）。新增 `src/components/LocaleFlag.tsx` 并让 `SiteTopNav` 复用，原顶部旗帜功能不变。
  - 新增 `src/components/BrandMark.tsx`（地球经线 SVG 图标 logo），顶部导航与页脚共用。
- 四语言（en / zh / th / ar）内容在 `footerData.ts` 中本地化；RTL 下三栏自动镜像（品牌在右、外链在左）。

### 验证
- 新增 `scripts/verify-footer.mjs`（Playwright 本机 Chrome），`docs/evidence/verify-footer.json` 六个流程全部 PASS：
  - `zh-desktop` 1280×1000：三栏 x 坐标依次为品牌 < 分类 < 外部渠道且顶部对齐；左栏品牌/认证/四项销售信息与 `mailto:`/`tel:` 正确；中栏 3 组 15 链接且无 Collapsible；CTA 带与按钮 href 正确；点击 RFQ CTA/法律隐私链接/分类里的产品目录均跳转正确并保留页脚；右栏 5 个外链 `target=_blank`、`rel` 含 noopener/noreferrer、https、图标加载、`alt=""`、`aria-hidden`、本地化 aria-label 全部通过；法律链接、语言指示旗帜与版权声明正确；无溢出/0 错误。
  - `ar-desktop` 1280×1000：RTL 下三栏镜像（品牌 x > 分类 x > 外链 x）且对齐；阿拉伯语内容与 5 个外链 aria-label/描述正确；无溢出/0 错误。
  - `th-desktop` 1280×1000：泰语内容、三栏布局与 5 个外链正常。
  - `zh-mobile` 390×844：三栏纵向堆叠，3 个 Astryx Collapsible 默认折叠；点击产品分类展开出现链接；外链 5 项全部可见；CTA 可见；折叠/展开均无横向溢出。
  - `ar-mobile` 390×844：阿拉伯语三组手风琴默认折叠，展开工厂实力可见链接，外链 5 项正常，无溢出/0 错误。
  - `legal-and-shell`：四语言 `/[locale]/legal` 均 200 且含 3 个 section；nav-lab / astryx-lab / rfq 均有页脚。
- 回归：`verify-nav.mjs`、`verify-i18n.mjs`、`verify-rfq.mjs`、`verify-carousel.mjs` 全部 PASS；`npm run build` 通过（新增路由 `ƒ /[locale]/legal`）。
- 截图：`docs/evidence/footer-{zh,ar,th}-desktop.png`、`footer-{zh,ar}-mobile.png`、`footer-zh-mobile-expanded.png`。

### 当前限制（演示性质）
- 联系方式、地址、认证徽章为虚构演示内容；5 个外部渠道均指向平台主页作为占位外链，正式项目应替换为真实公司主页/店铺 URL，并按需增加 LinkedIn 等平台的公司页链接。
- `/[locale]/legal` 为演示法律文本占位，不构成正式法律文件；未实现真实 Cookie 同意管理（仅链接到说明）。
- 页脚未加订阅表单（避免无后端支撑的死表单），以 RFQ 作为主要转化入口；未做「回到顶部」按钮与站点级搜索/地区切换（顶部导航已有语言切换）。

---

## 附加实验：全站搜索（型号 / 关键词 / 应用场景 + 搜索建议）

### 数据模型与内容
- `src/collections/Products.ts` 新增字段：`model`（text，非本地化，作为型号/料号索引）、`keywords`（textarea，本地化，逗号分隔关键词）、`applications`（textarea，本地化，逗号分隔应用场景）；admin 默认列增加 `model`；重新生成 `src/payload-types.ts`。
- 新增 `scripts/seed-search-catalog.ts`：幂等创建/更新 6 个演示工业产品（`PX-200` 离心泵、`VF-150` 卫生级球阀、`IE4-75` 电机、`OEM-KIT` 定制套件、`PT-500` 压力变送器、`AU-80` 自动化控制柜），每个都有 en/zh/th/ar 四语的名称、描述、关键词与应用场景，并从现有 Media 中分配图片；原 `LAB-01` 演示产品补充型号与关键词/应用场景。
- 因新增字段触发 SQLite schema 重建，已再次重置 `payload.db` 并重新按序执行：`ensure-admin.ts` → HTTP `/next/seed` → `upload-carousel-media.ts` → `seed-product-locales.ts` → `seed-search-catalog.ts`；原有演示询盘重新生成 `RFQ-0001` / `RFQ-0002`。
- `astryx-lab` 首页产品展示改为优先查询 `model=LAB-01`（回退最早创建产品），避免新目录产品抢占原演示位；`verify-i18n.mjs` 的 API 校验也改为按 `LAB-01` 过滤。

### 搜索能力
- **共享工具 `src/utilities/productSearch.ts`**：`splitTerms`、`scoreProduct`（型号精确匹配权重最高，其次型号包含/名称/关键词/应用场景/描述；支持多 token 全部命中）、`matchesActiveFilter`、`filterProducts`。
- **搜索 API `GET /api/search`**（`src/app/api/search/route.ts`）：
  - 参数 `locale`、`q`、`limit`（1–20，默认 8）；读取 Payload Products 当前语言数据，按分数排序返回 `{ id, productId, model, name, description, keywords, applications, href }`；空 `q` 返回前 `limit` 个产品作为 bootstrap 建议。
  - 支持型号（`PX-200`）、关键词（`pump` / `离心泵`）、应用场景（`水处理` / `معالجة` / `อาหาร`）查询，当前语言数据匹配 + 型号跨语言通用。
- **搜索页 `/[locale]/search`**（`src/app/(frontend)/[locale]/search/page.tsx` + `src/components/search/SearchExperience.tsx`）：
  - Astryx **`Typeahead`**：基于当前语言产品目录的本地静态搜索源（`createStaticSource`），输入型号/关键词/应用场景给出带描述的搜索建议；选中建议或点击「搜索」按钮过滤结果；清空/示例/重置时通过 remount 同步清空 Typeahead 内部输入，避免残留文字。
  - Astryx **`PowerSearch`**：结构化 token 筛选，字段为「型号 / 关键词 / 应用场景」；型号与关键词使用 `contains` 字符串操作符，应用场景使用取自目录的 `enum` 选项 + 匹配操作；`onChange` 驱动客户端过滤并展示 token 标签；移动端保留自适应呈现。
  - 结果：Astryx `Card` 网格展示 7 个演示产品，含图片、型号 `Badge`、名称、描述、关键词/应用场景标签与「获取报价」按钮（保留 `/?product=ID` RFQ 上下文）；显示结果计数、示例查询按钮（PX-200 / 离心泵 / 食品加工）、清除搜索按钮与空状态；`?q=` 与 URL 同步；四语言 + RTL。
- **全局命令面板 `GlobalSearchCommand`**（`src/components/search/GlobalSearchCommand.tsx`）：
  - 顶部导航右侧新增搜索图标按钮（`data-testid="global-search-trigger"`），支持 `⌘K / Ctrl K` 快捷键打开 Astryx **`CommandPalette`**；移动端顶栏同样可见。
  - 自定义异步 `SearchSource` 调用 `/api/search`，并合并本地化页面快捷入口（全站搜索、产品分类、工厂实力、资源与支持、提交询盘、Astryx 实验页），按 `Products` / `Pages` / `Search` 分组；输入任意内容时追加「查看全部结果」动作项；ArrowDown+Enter 或点击选择后 `router.push` 到目标链接，Esc/关闭后取消在途请求。
  - 自定义 CommandPaletteInput 占位/无障碍标签与本地化页脚快捷键提示；空查询展示产品与页面建议。
- **路由与壳层**：`src/middleware.ts` 将旧 `/search` 302 到 `/{defaultLocale}/search`（保留 query），并把 `search`、`legal` 加入 `x-astryx-shell` 列表，使搜索页/法律页使用 Astryx TopNav + Footer（无模板 Header）。

### 验证
- 新增 `scripts/verify-search.mjs`，`docs/evidence/verify-search.json` 全部 PASS：
  - API 8 项：zh 型号 PX-200 精确 1 条；en 关键词 pump（PX-200 + IE4-75）、food（PX-200 + VF-150）；zh 应用场景 水处理 4 条（PX-200/VF-150/PT-500/AU-80）；ar معالجة 4 条；th อาหาร 2 条；无匹配 0 条；空 q limit=4 返回 4 条；所有 href 与 locale/product 对应。
  - `zh-desktop`：CommandPalette 从导航按钮打开、输入框自动聚焦、bootstrap 显示「产品/页面」分组；输入 `PX` 显示产品与「查看“PX”的全部结果」；ArrowDown+Enter 跳转 `/zh/search?q=PX-200` 并收起弹层；`Meta+K` 打开、Esc 关闭；搜索页默认 7 卡 + 「找到 7 个产品」；Typeahead 输入「泵」建议 PX-200 与 IE4-75，选中后 1 卡且 URL 带 q=PX-200；示例「食品加工」返回 VF-150；关键词「水处理」返回 4 卡；PowerSearch 字段列表含型号/关键词/应用场景；型号筛选 `PX-200` 返回 1 卡并生成 token；应用场景筛选 `水处理` 返回 4 卡（PX-200/VF-150/PT-500/AU-80）；空状态与清除恢复正常；无横向溢出/0 错误。
  - `ar-desktop`：RTL 默认 7 卡与阿拉伯语计数/标题；Typeahead 输入 `مضخة` 建议并选中 PX-200；结果 1 卡；CommandPalette 输入 PX 显示阿拉伯语产品与搜索动作；无溢出/0 错误。
  - `th-mobile` 390×844：默认 7 卡、顶栏与搜索/筛选框可见；Typeahead 输入 `ปั๊ม` 选择 PX-200 后 1 卡；CommandPalette 可打开；无横向溢出/0 错误。
  - `legacy-redirect`：`/search?q=pump` 重定向到 `/en/search?q=pump`，返回 en 搜索页 ≥2 卡并带 TopNav/Footer。
  - 截图：`docs/evidence/search-{zh-desktop,zh-typeahead,zh-powersearch,zh-powersearch-application,zh-palette,zh-palette-query,ar-desktop,ar-palette,th-mobile}.png`。
- 回归：`verify-nav.mjs`、`verify-footer.mjs`、`verify-carousel.mjs`、`verify-rfq.mjs`、`verify-i18n.mjs` 全部重新 PASS；`npm run build` 通过（新增 `ƒ /[locale]/search`、`ƒ /api/search`）。

### 当前限制（演示性质）
- 搜索为本地小型目录上的子串匹配 + 简单加权，不含拼写纠错、同义词词典、分词器/全文索引、跨语言互搜（例如中文站搜英文关键词除非型号）与搜索分析；正式站建议 Postgres 全文索引或 Meilisearch/Typesense 等。
- `keywords` / `applications` 以逗号分隔 textarea 存储，不是独立关联表；如果做分面计数与多选筛选，建议改为 array/hasMany 字段或独立 `applications` collection。
- CommandPalette 的 `/api/search` 结果未做本地缓存与最近搜索；输入防抖依赖 CommandPalette/SearchSource 内部节流；快捷入口目前只覆盖本地化主要页面。
- 搜索结果卡提供「获取报价」「查看详情」，CommandPalette 产品项直接跳转产品详情页；URL 只同步 `?q=`，PowerSearch 的筛选条件未写入 URL。


---

## 附加实验：B2B 产品详情页（PDP）

### 数据模型扩展
- `src/collections/Products.ts` 新增字段（admin 默认列改为 `name / model / slug / updatedAt`）：
  - 标识/列表：`slug`（text，indexed，sidebar，非本地化）、`gallery`（upload → media，hasMany，非本地化）
  - 价格与交易：`priceMin`、`priceMax`（number，min 0）、`moq`（number，min 1）、`soldCount`（number，min 0，默认 0）、`leadTime`（text，本地化）
  - 结构化内容（四语 textarea 存 JSON，便于演示与后续替换为 array/relationship 字段）：`variants`（`[{ key, label, display: "buttons"|"swatches", options: [{ label, swatch?, priceAdjustment? }] }]`）、`specs`（`[{ label, value }]`）、`customizations`（`[{ label, price, note }]`）
- 重新执行 `npm run generate:types`，`src/payload-types.ts` 已同步。
- `scripts/seed-search-catalog.ts` 扩展：
  - 为 `LAB-01` + 6 个目录产品分别设置 `slug`、`priceMin/Max`、`moq`、`soldCount`、四语 `leadTime / variants / specs / customizations`；`gallery` 与主图从 Payload 抽象工业图（`image-*` 文件）中分配，避免混入 Twitter 素材图；`LAB-01` gallery 排除主图重复项。
  - 产品数据值示例：PX-200 `$120–$430 / MOQ 4 / 7–15 天 / 6 行规格 / 流量·材质·表面处理三组变体（表面处理为色块 swatches）`；`OEM-KIT` 交期 `20–35 天`、`AU-80` 交期 `15–25 天`。
  - 为重新 seed，再次重置 `payload.db` 并执行完整流程（ensure-admin → HTTP `/next/seed` → upload-carousel-media → seed-product-locales → seed-search-catalog）；演示询盘重新生成 `RFQ-0001/0002`。

### 页面与组件
- 路由：`src/app/(frontend)/[locale]/products/[slug]/page.tsx`（`force-dynamic`）；`src/middleware.ts` 将 `products` 加入 `x-astryx-shell` 列表，PDP 与站点 TopNav / Footer 壳层一致（无模板 Header/Footer）。
- 展示结构（四语言 `src/components/product/productCopy.ts`）：
  - Astryx `Breadcrumbs` / `BreadcrumbItem`：首页 `/nav-lab` → 产品分类 `/search` → 当前产品。
  - 顶部两栏：左侧 `ProductGallery`，右侧产品信息（型号 `Badge` + 供应商 + `h1` + 描述）与 `xl` 两列购买面板 + 供应商档案卡。
  - 购买面板 `ProductPurchasePanel.tsx`（`'use client'`）：
    - Astryx `Badge variant="success"` 认证供应商、已售件数、暂无评价；价格区间 `$min – $max / 件`；MOQ 与交期；`NumberInput` 数量（最小值 = MOQ、整数、支持 `initialQuantity` 预填）。
    - 变体选择：每组按钮 `aria-pressed`，swatches 显示色块圆点；已选摘要（`已选：…`）；数据支持 `priceAdjustment`（当前演示 seed 未使用价格加减）。
    - Astryx `Collapsible`（`defaultIsOpen`）承载「定制选项」三项（Logo/铭牌、包装、贴牌资料）的加价与起订备注。
    - 主 CTA「获取报价」→ `/{locale}/rfq?product={id}&quantity={qty}`；次 CTA「联系供应商」→ `mailto:`；回复时长提示。
  - 画廊 `ProductGallery.tsx`（`'use client'`）：
    - Astryx `TabList` / `Tab`（`role="tablist"`）切换「图片 / 视频」；视频为工厂参观占位面板并链接 RFQ。
    - 主图 + 左侧/移动端下方缩略图（`aria-pressed` 选中态）；上一张/下一张循环；计数 `1 / 4`。
    - **Lightbox**：Astryx `useLightbox`，点击主图打开原生 `dialog.astryx-lightbox`（含缩放），Escape 关闭。
    - 收藏（心形切换 `aria-pressed` + 标签切换）、分享（复制链接，2 秒内「链接已复制」）、Compare（`加入对比`/`已加入对比` `aria-pressed`）。
    - 图片 alt 按 locale 本地化生成（`{产品名} — 第 N 张图`），缩略图装饰性 `alt="" aria-hidden`。
  - 供应商档案卡：工厂图标、公司名、中国旗帜 + 经营年限/类型（演示）、4 项指标（线上营收/响应时间/准时发货率/评分）、审核状态与「查看工厂档案 →」(`/{locale}/nav-lab#factory`)。
  - 下方内容：产品概览（描述 + 关键词/应用场景标签）、规格参数表格（6 行，`<th scope="row">` 语义化）、贸易与交付（交期/包装/贸易条款/付款）、相关产品 3 张卡片（图片、型号、名称、价格区间、「查看详情」）。
- 搜索与入口联动：
  - `SearchableProduct` 增加 `slug?`；`/api/search` 返回 `slug`，`href` 优先指向 `/{locale}/products/{slug}`；CommandPalette 选中产品直接打开 PDP（「查看“X”的全部结果」仍进搜索页）。
  - 搜索页结果卡保留「获取报价」并新增「查看详情」→ PDP；`src/components/search/searchCopy.ts` 四语新增 `detailCta`。
  - `/[locale]/astryx-lab` 产品卡新增「查看详情」按钮 → `LAB-01` PDP。
  - RFQ 页 `/rfq` 支持 `quantity` 参数并传递给 `RfqForm` 初始数量（`initialQuantity`）；PDP 主 CTA 带产品与数量进入询盘页，语言切换链接保留参数；`resetForm` 重置回预填数量。
- 演示图片策略：seed 只使用 `filename` 以 `image-` 开头的 4 张抽象工业图（Prefix 分层），为每个产品分配主图 + 其余 3 张 gallery；避免把其他 Twitter 图标素材当成工业产品图。

### 验证
- 新增 `scripts/verify-pdp.mjs`，`docs/evidence/verify-pdp.json` 四个流程全部 PASS：
  - `zh-desktop` 1280×1000：PDP 200 / TopNav+Footer 单页脚无模板 Header；面包屑 2 链接 + 当前项；4 张缩略图、计数、缩略图/上下张切换、主图加载与本地化 alt；收藏/对比/分享状态切换；截图 `pdp-zh-desktop.png`；Lightbox 打开 + Esc 关闭（`pdp-zh-lightbox.png`）；视频 Tab 切换与恢复；价格/MOQ/交期/已售/评价；变体组 3 组、选中态、swatches 颜色、已选摘要；数量改 10 后 CTA href 为 `/zh/rfq?product=2&quantity=10`；定制选项 3 项与文案；供应商卡 4 指标与档案链接；规格表 6 行；概览关键词/应用；相关产品 3 张并实际跳转到另一 PDP；返回 PDP 带数量 10 点击 CTA 进入 RFQ，产品上下文正确且表单数量预填 10；无横向溢出 / 0 console/page/request error。
  - `ar-desktop-rtl` 1280×1000：`html lang=ar dir=rtl`、阿拉伯语标题/价格/MOQ/规格/供应商/变体/面包屑、RFQ href `/ar/rfq?product=2&quantity=4`；RTL 下画廊位于购买面板右侧（镜像）；变体点击生效；无溢出/0 错误；截图 `pdp-ar-desktop.png`。
  - `th-mobile` 390×844：泰语、画廊/面板堆叠、供应商在面板之后、无横向溢出、缩略图在视口内、变体交互；截图 `pdp-th-mobile.png`。
  - `en-api-search-lab`：`/api/search` 返回 slug 与 PDP href；Products REST `locale=ar` 返回本地化 leadTime/variants/specs 及价格/MOQ/已售字段；`OEM-KIT` 英文 PDP（`20–35 days`）；搜索页「查看详情」→ PX-200 PDP；Astryx Lab「查看详情」→ LAB-01 PDP（`$39–$59`、Starter 变体）。
- 回归：`verify-carousel`、`verify-i18n`、`verify-rfq`、`verify-nav`、`verify-footer`、`verify-search`（已更新 CommandPalette 选中产品走 PDP、搜索 API href 校验与详情链接校验）全部重新 PASS；`npm run build` 通过（新增 `ƒ /[locale]/products/[slug]`）。

### 当前限制（演示性质）
- 价格/变体加价/库存/运费仍为演示数据：覆盖了基础 `priceRange` + 变体选择摘要，但变体价格调整与实时报价未实现；下单/购物车不在 B2B RFQ 范围内。
- 收藏、Compare、分享目前为客户端本地状态（无账号收藏夹、对比页、真实分享通道）；对比按钮尚未接入对比表。
- 供应商档案与指标为虚构演示；工厂视频为占位内容（无真实视频资源）。
- 规格/定制/变体以 JSON textarea 存储，方便四语 seed 与演示；正式内容生产建议升级为 Payload array/blocks 或独立 collections，并在 admin 中获得结构化表单校验。
- PDP 未做 JSON-LD Product schema、Open Graph 图、canonical/hreflang 元数据、相关产品按应用/分类的智能推荐与评价系统。


### Payload 产品后台建模优化与 `./demo-images/` 示例产品
- `src/collections/Products.ts` 后台表单按 Tab 重组为中英文字段标签 + 中文说明：`基础信息`（名称/描述/关键词/应用场景）、`图片与图库`（`image` 主图（封面）单张上传 + `gallery` 图库/分镜图多张上传，说明顺序即 PDP 缩略图顺序、前端画廊 = 主图 + gallery 自动去重、建议 gallery 3 张凑 4 圖）、`价格与交易`（价格区间/MOQ/已售/交期，双列 row）、`规格、变体与定制`（JSON 字段及示例说明）；型号与 slug 留在 sidebar。字段名和数据结构未变，不触发表结构迁移；`npm run build` 通过。
- 新增 `scripts/seed-product-example.ts`：从 `./demo-images/` 的媒体上传清单（`docs/evidence/carousel-media.json`）取图，在 Payload `products` 中创建/更新示例产品 **ART-01**（id 8）：
  - 主图 `image` = `HXjHKVoaMAAecPk (1).png`（Media 5）；`gallery` = `HXjIv-WaUAAXYuz.png`（Media 6）、`HXjIv-YbwAAazzf (1).png`（Media 7）、`HXjIv8Da4AAk24x`（Media 8）→ 前端 4 图画廊。
  - 四语内容：`定制二次元角色插画套装` / `Custom Anime Character Illustration Pack` / `ชุดภาพประกอบตัวละครอนิเมะแบบกำหนดเอง` / `حزمة رسوم توضيحية لشخصيات أنمي مخصصة`；价格 `$180–$680`、MOQ 1、已售 24（演示）、交期 7–15 天；3 组变体（画风/商用授权/交付格式）、6 行规格、3 项定制（追加角色 +$120、分层源文件 +$40、加急交付 +$80）。
  - 后台：`/admin/collections/products/8`；PDP：`/{locale}/products/custom-anime-character-illustration-pack`（以 `/zh/...` 验证）。
- 验证：`verify-pdp.mjs` 新增 `example-art-product` 流程（API 校验主图/gallery 与 `image` 目录文件名对应、PDP 4 张唯一图、缩略图切换、$180–$680、MOQ 1、已售 24、3 组变体、6 行规格、3 项定制）全 PASS；`verify-search.mjs` 默认产品数由 7 更新为 8 后全 PASS；其余 5 个回归脚本与 `npm run build` 全部通过。
- 截图：`docs/evidence/payload-product-example-{basic,images,pricing,specs}.png`、`pdp-zh-example-art.png`；原 PX-200 后台标签重组截图 `payload-product-admin-{basic,images,pricing}.png`。


---

## 附加实验：产品品类参数模板与轮毂示例（Payload 自定义字段）

### 数据建模
- 新增 collection `ProductCategories`（`src/collections/ProductCategories.ts`，slug `product-categories`，后台归入「产品 Product」分组）：
  - 字段：本地化 `name`、唯一 `slug`、本地化 `description`、`attributes` 数组模板。
  - 每个参数定义：`key`、`type`（`text | number | select | boolean`）、本地化 `label`、`unit`、本地化 `group`、`highlight`（核心参数）、`required`、`filterable`、`options`（`value` + 本地化 `label`，仅 `select` 显示）、本地化 `helpText`。
  - 参数行使用自定义 `ProductAttributeRowLabel`，后台默认折叠（`initCollapsed: true`），避免模板页过长。
- `Products` 新增字段与逻辑（`src/collections/Products.ts`）：
  - 新 Tab「品类参数」：`category`（relationship → `product-categories`）+ `attributeValues`（`json`，由自定义 Admin 字段渲染，无需手写 JSON）。
  - `beforeValidate` 钩子 `validateProductAttributes.ts`：按所选品类模板校验必填、数字类型、select 选项范围；校验失败阻止保存（缺必填会返回 `attributeValues` 字段错误）。
  - 原有 `specs` JSON 保留为旧数据兼容/附加规格；当产品有品类参数时 PDP 优先展示品类参数。
- 前端 `src/utilities/productAttributes.ts`：按模板把 `attributeValues` 格式化为行（select 显示本地化选项标签、拼接单位，如 `19"`、`73.1 mm`、`8.6 kg`），并按 `group` 分组；PDP 优先渲染动态分组规格表，并新增参考阿里巴巴轮毂 PDP 的「核心参数 Key attributes」卡片（只展示 `highlight=true` 的参数）。

### 自定义 Admin 动态字段
- `src/components/admin/CategoryAttributesField.tsx`（`'use client'`）：
  - 通过 `useField` 监听所选 `category`，请求 `/api/product-categories/:id?locale=当前 Admin 语言` 获取模板；`useLocale` 切换语言时自动重新获取本地化标签。
  - 按 `group` 渲染分组卡片与对应输入控件（文本框、数字框带单位后缀、下拉选项、布尔勾选），标出必填 `*`、key、核心参数/可筛选标记和 helpText；数据写回 `attributeValues`（`{ [key]: value }`）。
  - 已注册进 `importMap`；Admin 语言切到简体中文时模板标签与分组自动显示中文。已实际验证后台修改 `weight 8.6 → 8.8` 保存后 API 生效（随后恢复 8.6）。

### 轮毂示例（两个品类 + 两个产品）
- 品类 `forged-wheels`（锻造轮毂 / Forged Wheels）与 `flow-formed-wheels`（旋压轮毂 / Flow-Formed Wheels），四语名称与描述；参数模板各 12 项：
  - 共用参数：`diameter`（尺寸直径，17"–22"，单位 `"`）、`widthJ`（J 值 7.5J–10J）、`pcd`（孔距）、`centerBore`（中心孔 mm）、`centerCap`（中心盖）、`weight`（重量 kg）、`offset`（偏距 ET mm）、`loadRating`（载荷 kg）、`finish`（表面处理 5 色）、`origin`（产地）、`material`（材质）。
  - 锻造专属：`material` 选项 `6061-t6` / `7075-t6` + `forgingProcess`（单片/双片/三片锻造）。
  - 旋压专属：`material` 选项 `a356` + `flowFormingProcess`（轻量化/强化旋压）。
- 示例产品（脚本 `scripts/seed-wheel-example.ts`，幂等）：
  - `FW-19`（锻造轮毂，id 9）：`19" × 8.5J`、PCD `5×114.3`、中心孔 `73.1 mm`、中心盖 `67.1 mm OEM cap`、重量 `8.6 kg`、ET `35 mm`、载荷 `850 kg`、`6061-T6`、单片锻造、拉丝灰；价格 `$120–$425`、MOQ 4、已售 18、交期 12–20 天（参考图的价格/MOQ 与参数结构）；变体：孔数(5/4/6)、直径(19"–22")、颜色(5 色 swatch)。
  - `FF-18`（旋压轮毂，id 10）：`18" × 8J`、PCD `5×112`、中心孔 `66.6 mm`、中心盖 `66.6 mm OEM cap`、重量 `9.4 kg`、ET `42 mm`、载荷 `780 kg`、`A356`、轻量化旋压、哑光黑；价格 `$95–$320`、MOQ 4、已售 31、交期 10–18 天；变体孔数/直径(18"–20")/颜色。
  - 图片仍使用 Payload 现有 4 张抽象工业图占位（未提供真实轮毂图；后续可直接在后台「主图 / 图库」替换）。
- 路由：后台 `/admin/collections/product-categories/1|2`、`/admin/collections/products/9|10`；PDP `/zh/products/fw-19-forged-wheel`、`/zh/products/ff-18-flow-formed-wheel`（en/th/ar 同 slug 换 locale）。

### 验证
- 新增 `scripts/verify-wheels.mjs`，结果 `docs/evidence/verify-wheels.json` 全部 PASS：
  - `api-categories`：两品类存在、四语名称、模板 key 集合与显隐/必填/单位/选项、锻造与旋压专属字段差异、材质选项本地化；产品 `category` 关系与 `attributeValues`、价格/MOQ/图片、本地化变体。
  - `zh-desktop-pdp`：FW-19 分类徽章、价格、MOQ、交期、已售、核心参数 9 项与数值、12 行动态规格（含分组标题）、变体组/色块/选中摘要交互、定制选项；FF-18 使用另一套模板（含旋压工艺、无锻造工艺）；截图 `pdp-zh-wheel-forged.png`、`pdp-zh-wheel-flow-formed.png`。
  - `ar-desktop-rtl`：阿语模板标签/选项值（`القطر`、`العرض (J)`、`نمط الثقوب PCD`、`ألمنيوم 6061-T6`、`قطعة واحدة Monoblock` 等）+ RTL 无溢出；截图 `pdp-ar-wheel-forged.png`。
  - `th-mobile` 390×844：泰语模板标签/选项（`อะลูมิเนียม A356`、`ขึ้นรูปแบบเบา` 等）、核心参数卡、无溢出；截图 `pdp-th-wheel-mobile.png`。
  - `admin-dynamic-field`：后台 `/admin/collections/products/9?locale=zh` 选中「品类参数」后自动渲染 5 个分组、12 个参数字段与当前值，分组/标签中文化；`/admin/collections/products/10` 自动变为旋压模板（旋压工艺、无锻造工艺字段）；截图 `payload-wheel-product-admin.png`、`payload-wheel-category-admin.png`。
- 回归：`verify-search.mjs` 默认产品总数更新为 10 后 PASS；`verify-pdp`、`verify-carousel`、`verify-i18n`、`verify-rfq`、`verify-nav`、`verify-footer` 全部重新 PASS；`npm run build` 通过。

### 当前限制
- `attributeValues` 的值目前不本地化（如 `origin: Zhejiang, China` 在四语页面一致）；标签、分组、下拉选项已四语本地化。若需值也本地化，可以把值升级为按 locale 存储的对象或把文本值改为 localized 子字段。
- `filterable` 已标记但尚未实现按参数（尺寸/PCD/材质等）分面筛选与对比页；当前只用于模板元数据和 PDP 展示。
- 轮毂产品图片为占位图；变体选择尚未联动价格/参数（例如选不同颜色/尺寸不改变价格与 attributeValues）。
- 品类模板行级 `key` 重命名会影响旧产品参数映射；正式使用建议加唯一性校验/迁移策略。

---

## 附加实验：外贸 B2B 首页组件集 + 产品中心筛选/对比 + 页面 Meta 后台管理

### 调研与组件地图
- 抓取/参考样本：Alibaba.com、SANY Global、LONGi、Yealink、JinkoSolar、Festo、Bosch Rexroth（Made-in-China / Global Sources / Thomasnet 等被反爬拦截，按行业通用模式纳入）。
- 产出 `docs/b2b-component-map.md`：按 A 全站框架 / B 首页 / C 产品中心 / D PDP / E 询盘 / F 公司工厂 / G 解决方案案例 / H 资源支持 / I 联系我们 / J 后台运营 整理组件与内容字段清单，标注已实现 / 下一批 / 备选，并列出下一批建议顺序。

### 首页（`/[locale]`，替换原模板首页；`/` 仍重定向到 `/en`）
- 新增 `src/components/home/homeData.ts`（四语 en/zh/th/ar 文案）与 `src/app/(frontend)/[locale]/page.tsx`，middleware 将 `/[locale]` 纳入 Astryx shell（SiteShell：TopNav + Footer）。
- 10 个模块（`data-testid="home-*"`）：Hero（Eyebrow/H1/副文案/双 CTA/信任徽章/回复时效/主视觉图 + 浮动精选产品卡）、工厂实力数据条（4 项）、品类入口（Payload `product-categories`，链接 `→ /products?category=<slug>`）、精选产品（Payload `products`，优先有品类模板的产品，卡片含主图/徽章/核心参数/价格区间/MOQ/交期）、优势 4 卡、OEM/ODM 四步流程、应用行业 6 标签、认证墙 6 项、买家 FAQ 5 项（Astryx Collapsible，首项默认展开）、底部 CTA 带。
- 示例产品图（抽象工业图）充当 Hero 视觉；首页文案中的数据条/优势/流程/认证/FAQ 目前为代码内四语文案，尚未接入 Payload Global。

### 产品中心 PLP（`/[locale]/products`）与产品对比（`/[locale]/compare`）
- 新增 `src/components/catalog/{catalogCopy.ts,types.ts,ProductCatalog.tsx}` 与 `src/app/(frontend)/[locale]/products/page.tsx`、`[locale]/compare/page.tsx`；middleware shell 列表加入 `products` 与 `compare`。
- PLP：品类 tabs（全部/各品类，带数量）、型号/名称/关键词即时搜索、排序（推荐/价格升降/MOQ 升序）、**按品类模板 `filterable` 属性自动生成分面筛选**（select 用本地化选项标签、text/number 用去重值；直径/J 值/PCD/中心孔/重量/偏置/载荷/表面处理/材质/工艺；选项计数随当前品类+关键词范围更新；跨组 AND）、空状态与清除筛选、产品卡（主图、型号+品类徽章、核心参数 3 项、价格区间、MOQ、交期、详情、加入对比）、对比托盘（最多 4 款，超限提示，清空/打开对比）、移动端筛选折叠为 Collapsible（默认收起，显示已选数量）。
- 对比页：`/compare?ids=9,10` 并排对比表，基础行（型号/品类/价格/MOQ/交期）+ 品类型号参数并集（按品类模板本地化标签与值）；差异行高亮（`data-differs`）并标注「有差异」；每列含产品信息与 RFQ 按钮（`/rfq?product=id`）；空/非法 ids 优雅空状态；移动端表格容器横向滚动不撑破页面；RTL 继承页面方向。
- 产品卡默认排序（推荐）把带品类模板的产品置前（FW-19、FF-18 最前）。

### 页面 Meta 后台化（代码路由 + Payload 管理）
- 新增集合 `PageMeta`（`src/collections/PageMeta.ts`，slug `page-meta`，后台「页面 Meta Page meta」）：`route`（唯一 route key）、`label`、`path` 说明 + 本地化 `meta` 组（复用 `@payloadcms/plugin-seo/fields`：`OverviewField`、`MetaTitleField`、`MetaDescriptionField`、`MetaImageField`、`PreviewField`；Title/Description 通过 `overrides.localized` 本地化；概述阈值调为标题 2–60、描述 10–160）。
- 新增 `src/utilities/pageMeta.ts`：`findPageMeta(route, locale)` + `buildPageMetadata({ route, locale, fallbackTitle, fallbackDescription, path })`，按语言读取 Payload 的 `meta.title/description/image`，缺失时回退代码默认值，并复用 `mergeOpenGraph`（站点默认品牌改为 Meridian）；`generateMeta` 的品牌后缀同步改为 Meridian。
- 8 个代码路由（`home / products / compare / search / rfq / legal / nav-lab / astryx-lab`）的 `generateMetadata` 统一调用 `buildPageMetadata`。种子脚本 `scripts/seed-page-meta.ts` 建立 8 条记录，home/products/compare 写入四语标题+描述，其余留空用于验证回退；用 `NODE_ENV=production node --env-file=.env --import tsx scripts/seed-page-meta.ts` 运行（避免与 dev server 的 sqlite push 争用）。
- 自动化检查调整：`verify-nav.mjs` 的 shell scoping 改为「首页用 SiteTopNav + `home-hero`，`/posts` 保留模板 Header」；`verify-astryx-lab.mjs` 的首页 chrome 检查兼容 SiteShell 的 TopNav（移动端无 `<header>` 元素），并把卡片数断言由 `=== 3` 放宽为 `>= 3`（carousel 实验后页面已有 4 个 Astryx Card）。

### 验证
- 新增 `scripts/verify-b2b-home.mjs`（`docs/evidence/verify-b2b-home.json`）4 流程全 PASS：
  - `zh-desktop`：10 个模块数量与文案、Payload 品类/精选产品/价格 MOQ、Hero 卡与图、FAQ 折叠交互（首项展开）、CTA href、品类深链 `→ /zh/products?category=forged-wheels` 过滤为 FW-19、精选产品进 PDP、无溢出/无错误；截图 `home-zh-desktop.png`。
  - `ar-desktop`：`lang=ar dir=rtl`、阿拉伯语文案、RTL 镜像（标题区 x > 视觉图 x）；`home-ar-desktop.png`。
  - `th-mobile`（390×844）：泰语模块、单列堆叠、统计两列、Hero 浮卡不超出视口、FAQ 展开、无溢出；`home-th-mobile.png`。
  - `en-desktop`：英文文案、Footer/TopNav shell、无溢出；`home-en-desktop.png`。
- 新增 `scripts/verify-catalog.mjs`（`verify-catalog.json`）4 流程全 PASS：
  - `zh-desktop`：10 卡/搜索结果 1 卡/品类过滤 1 卡/模板 facet 数（全部 11 组、锻造 10 组且无 flowFormingProcess）/选直径 19" 得 FW-19/清除恢复/排序（价格升 VF-150、价格降 AU-80、MOQ 升为 1 件）/空状态与清除/对比上限 4 第 5 个提示/托盘计数与链接 `/zh/compare?ids=9,10`/对比表 18 行 16 差异行、moq 与 origin 不差异、每列 RFQ 链接；截图 `catalog-zh-desktop.png`、`catalog-zh-filtered.png`、`catalog-zh-compare-tray.png`、`compare-zh-desktop.png`。
  - `ar-desktop`：RTL、阿拉伯语标题/品类/模板 facet 标签（`القطر`）/对比行值本地化/无溢出；`catalog-ar-desktop.png`、`compare-ar-desktop.png`。
  - `th-mobile`：10 卡、筛选默认折叠→展开→选 18" 得 FF-18、对比表容器可横向滚动且页面不溢出；`catalog-th-mobile.png`、`catalog-th-mobile-filtered.png`、`compare-th-mobile.png`。
  - `edge-cases`：无 ids / 非法 ids 对比页优雅空态、`?category=flow-formed-wheels` 深链选中并过滤为 FF-18。
- 新增 `scripts/verify-page-meta.mjs`（`verify-page-meta.json`）4 流程全 PASS：
  - `api`：8 条 route 记录、四语 meta 各不相同、home/products/compare 已写入示例、search 等留空走回退。
  - `rendered`：`/zh`、`/ar/products`、`/zh/compare` 的 `<title>`/description/og 与 Payload meta 一致；`/zh/search`、`/zh/legal`、`/zh/rfq` 回退默认值。
  - `admin-roundtrip`：登录后 PATCH `page-meta` 的 zh title/description → `/zh/products` title/description/og 即时更新，en/ar 不受影响；恢复后回到原值。
  - `admin-ui`：后台 `/admin/collections/page-meta/{id}?locale=zh` 渲染 Meta 标题/描述/OG 图字段与已保存值、列表显示各路由；截图 `payload-page-meta-admin.png`、`payload-page-meta-list.png`。
- 回归：`verify-astryx-lab`、`verify-carousel`、`verify-footer`、`verify-i18n`、`verify-nav`、`verify-pdp`、`verify-rfq`、`verify-search`、`verify-wheels` 全部重新 PASS；`npm run build` 通过（新增路由 `/[locale]/products`、`/[locale]/compare`，首页改为动态渲染）。
- 页面 Meta 回答与设计说明见 `docs/b2b-component-map.md` 第 5 节。

### 当前限制
- 首页的数据条/优势/流程/应用/认证/FAQ 与底部 CTA 为代码内四语文案，尚未 CMS 化（可后续进 Payload Global 或新 collection）。
- 产品对比选择保存在 PLP 的客户端状态（不跨页面持久化；每页最多 4 个）；未做对比分享链接生成按钮（链接可直接复制）。
- PLP 无分页/加载更多、无列表视图切换、无分类介绍与 FAQ 区；搜索为客户端子串匹配（非全文引擎）；分面仅来自品类模板的 `filterable` 属性（非品类产品只能按关键词/品类筛）。
- PDP 的 meta 尚未加产品级 `meta` 字段；目前 PDP 仍用产品名动态生成 metadata。
- `page-meta` 的 OG 图示例未上传；页面代码默认描述仍为演示文案；未做 hreflang/canonical/JSON-LD。
- 观察到的 Astryx 规范（AGENTS 中「不直接使用 div」）与当前仓库大量 Tailwind 布局混用的情况一致，本轮延续仓库现有写法。


---

## 方向说明（2026-12-26 用户纠偏）

- 本实验的目标是**学习/验证 Payload 原生内容与组件 + Next.js + Astryx 组件库的协作方式**，不是交付真实外贸 B2B 网站；外贸 B2B 只是需求场景/练习素材。
- 本轮新增的 B2B 首页、产品中心、对比页属于「自写页面组件」的练习；后续应回到 Payload 原生主线：用 `Pages` 集合的 `hero` + `layout` blocks（CallToAction / Content / MediaBlock / Archive / FormBlock）+ plugin-seo 的 `meta` tab 建模页面，`[locale]/[slug]/page.tsx` 用 `RenderHero`/`RenderBlocks` 渲染（在 block 渲染层使用 Astryx 组件），`generateMeta` 直接读 `doc.meta`；`page-meta` 集合是给代码路由用的混合方案，不是原生首选。
- 浏览器测试改用 EgoLite（`ego-browser` / ego lite），不再以 Playwright 脚本作为主要测试方式。

---

## 附加实验：接入 Payload 官方 MCP 插件（@payloadcms/plugin-mcp）

- 依据官方文档 https://payloadcms.com/docs/plugins/mcp ；研究结论写入 `docs/payload-native-best-practices.md`。
- 安装 `@payloadcms/plugin-mcp@3.97.0`（精确锁定）；`src/plugins/index.ts` 注册 `mcpPlugin`：
  - collections：`pages/posts/products/product-categories/media/categories/page-meta`（find/create/update）、`inquiries`（find/update）；均不开放 delete；globals：`header`、`footer`（find/update）。
  - `overrideApiKeyCollection`：登录用户可 read/create/update/delete MCP API Keys，使后台「MCP → API Keys」可见可建。
  - `mcp.serverOptions.serverInfo = { name: 'Meridian Payload MCP', version: '1.0.0' }` + instructions。
- 自动新增集合 `payload-mcp-api-keys`（`src/payload-types.ts` 已重新生成）；端点 `POST /api/mcp`（未带 Bearer key 返回 401）。
- 新增 `scripts/mcp-smoke-test.ts`（`NODE_ENV=production node --env-file=.env --import tsx scripts/mcp-smoke-test.ts`）：本地创建临时 key → 调 MCP → 结束时删除 key（key 不落盘、不打印）：
  - `tools/list` 返回 27 个 tool：`findPages/createPages/updatePages`、`findPosts/createPosts/updatePosts`、`findProducts/createProducts/updateProducts`、`findProductCategories/create/update`、`findMedia/create/update`、`findCategories/create/update`、`findPageMeta/create/update`、`findInquiries/updateInquiries`、`findHeader/updateHeader`、`findFooter/updateFooter`；未开放操作（`deletePages`、`createInquiries`）不会被注册。
  - `tools/call findPages` 返回含 `home` 的原生 Page（可见 hero/layout/meta）；`findProducts`（zh）返回中文产品；`findHeader` 返回 navItems。
- 用 EgoLite 实测后台：登录 →「MCP → API Keys」列表可见 → Create New 显示「API Key / Generate new API key」、当前用户（Lab Admin）、Label/Description、按集合分组的 Find/Create/Update 勾选；与官方文档流程一致。
- Cindy 宿主：`request_mcp_setup({ name: 'Payload Lab MCP', url: 'http://localhost:3000/api/mcp', transport: 'http' })` 返回 `status: saved, serverId: custom_payload-lab-mcp`；凭证（Bearer key）需由用户在宿主 MCP 设置表单中填入（key 在 Payload 后台 MCP → API Keys 创建并复制）。
- 研究文档 `docs/payload-native-best-practices.md` 总结了官方写法：页面用 Pages 文档（hero + 原生 layout blocks + plugin-seo meta tab）→ Next.js `RenderHero`/`RenderBlocks` + `generateMeta` 读取 `doc.meta`；Astryx 放在 block 展示层；代码路由只用于数据驱动页并另挂 meta；以及 MCP 的权限、key、Bearer、onEvent、overrideResponse 等最佳实践与项目差距清单。


---

## 附加实验：恢复原生 Pages 首页 + Pages meta 四语化 + 多语言机制研究

### 恢复原生 Pages 首页
- `src/app/(frontend)/[locale]/page.tsx` 恢复为模板导出（`PageTemplate` + `generateMetadata` + `generateStaticParams`，即 `[locale]/[slug]/page.tsx`、`slug='home'`），首页由 Payload `Pages` 的 `home` 文档（id 2：`highImpact` hero + `content/mediaBlock/archive/cta` 四个原生 block）渲染；后台 `/admin/collections/pages/2` 可编辑。
- 之前代码写的 B2B 首页迁到 `src/app/(frontend)/[locale]/home-lab/page.tsx`（`homeData` 等组件不变，作为 lab 路由保留）；middleware shell 列表把 `home-lab` 纳入、根 `/[locale]` 不再设 shell；`generateMetadata` 走 `page-meta` 的 `home-lab` 空缺回退（页面标题/描述仍是原 B2B 文案）。
- `scripts/seed-page-meta.ts` 移除 `home` 条目、新增 `home-lab` 条目并清理旧的 `home` 记录；`scripts/verify-b2b-home.mjs` 访问路径改为 `/{locale}/home-lab`；`scripts/verify-nav.mjs` 的 shell-scoping 恢复为「`/en` 使用模板 Header（无 SiteTopNav，含 Posts 链接）」。

### Pages meta 用官方 plugin-seo 字段并在后台按语言管理
- `src/collections/Pages/index.ts` 的 SEO tab：`MetaTitleField`、`MetaDescriptionField`、`MetaImageField` 增加 `overrides: { localized: true }`（`OverviewField`/`PreviewField` 路径仍为 `meta.title/description/image`）。**注意**：官方文档说明把已有字段改为 localized 会改变数据结构、旧值丢失；本实验旧值仅有模板默认文案，已改用种子脚本写入。
- 新增 `scripts/seed-pages-meta.ts`：用 Local API 按四语写入 `home` 文档的 `meta.title/description/image`（en `Factory-direct wheels and industrial components`、zh `工厂直供轮毂与工业部件定制`、th、ar），调用时带 `context: { disableRevalidate: true }` 以规避在 Next 请求外触发 `revalidatePath` 报错。
- 重启 dev 时 SQLite schema push 报 `index payload_locked_documents_rels_order_idx already exists`（本地 push 与旧 schema 的已知冲突）：`sqlite3 payload.db "DROP INDEX payload_locked_documents_rels_order_idx;"` 后重启即通过 push（已先备份 `payload.db*` 到 `/tmp/payload-db-backup/`）。
- 验证：`/zh` `<title>工厂直供轮毂与工业部件定制 | Meridian</title>` + 中文 description + OG；`/en /th /ar` 各返回对应语言标题；`/zh/home-lab` 仍回退原 B2B 文案；`verify-page-meta.mjs` 更新为校验 Pages 四语 meta 与 page-meta 路由（不含 home）。EgoLite 实测后台 `/admin/collections/pages/2?locale=zh` 的 SEO tab：`meta.title=工厂直供轮毂与工业部件定制`、`meta.description=…` 本地化字段值与预览（截图 `docs/evidence/payload-page-home-seo.png`）。
- 回归：12 个 verify 脚本全部 PASS（含 `verify-page-meta`、`verify-b2b-home`、`verify-nav`、`verify-astryx-lab`、`verify-catalog`、`verify-wheels` 等）；`npm run build` 通过。

### 多语言：官方 i18n 与 Localization 文档研究
- 结论写入 `docs/payload-native-best-practices.md` 第 6 节（对照表 + 本项目现状），要点：
  - **Localization（内容）**：`localization.locales`（对象可带 `label/rtl/fallbackLocale`）、`defaultLocale`、`fallback`（默认 true）、`filterAvailableLocales`；字段级 `localized: true`（所有带 name 的字段，含 group/array/blocks；嵌套字段可选整组或内部单字段）；读取用 REST `?locale=`/`?fallback-locale=`、GraphQL `locale`/`fallbackLocale`、Local API `locale`/`fallbackLocale`，`locale=all|*` 返回全部语言对象；改 localized 会丢旧值需迁移；实验性 `localizeStatus` 支持按语言发布状态。
  - **I18n（后台界面）**：`i18n.fallbackLanguage`（默认 en）+ `supportedLanguages`（`@payloadcms/translations/languages/<code>`）+ `translations` 覆盖；后台界面语言按请求自动检测，ar/fa/he 自动 RTL，且与内容 locale 相互独立；只装需要的语言包减小体积。
  - 本项目已配四语 content localization（ar `rtl: true`、fallback true），Pages meta 现已本地化；`i18n` 后台界面未配置（默认英文界面）；如需中文后台按文档在 config 加 supportedLanguages。
