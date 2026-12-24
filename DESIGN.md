# fufu223（漆黑烈焰使）个人主页 · 开发与设计说明（DESIGN & DEV SPEC）

## 0. 业务不可破坏基线

新建内容型单页，锁定方案 B。首屏采用本地头像和快照，手动同步成功才整体替换资料和仓库列表，保留 npm 包、已编写的中文说明和分类。快照仅用于首次加载；同步失败必须保留当前已展示的数据。分类、Fork、同步、检索、详情和复制反馈使用内存状态，不写本地存储。章节锚点为 `#featured` 和 `#index`。

七类交互详见第 3 节：导航、空态、同步加载、分类索引、精选与详情数据、检索与抽屉、复制及操作反馈。采用原生 React 组件、Tailwind CSS、Lucide 与 CSS 动效；章节标题 24px、项目名 18–20px、正文 14–16px、元信息 12–14px。字距为 0，微反馈 150ms，浮层 220ms，减少动态效果时关闭动画。

验收：`npm ci`、`npm run build`、`npx tsc --noEmit`、`npm test`。快照类型和完整数据以 `src/data/githubSnapshot.ts` 为准。

## 1. 项目概述与工程落位

- **项目目录**：`D:\project\github\fufu223.github.io`
  （说明：`D:\project\github` 下已有 `agent-governance`、`fufu-atelier` 等独立仓库，新建子目录 `fufu223.github.io` 既避免冲突，又可直接发布为 GitHub User Pages `https://fufu223.github.io/`）
- **产品定位**：个人开源主页，聚焦展示 `fufu223` 的核心 npm Package 与 GitHub 公开仓库。
- **推荐技术栈**：`React + Vite + TypeScript + Tailwind CSS + lucide-react`
- **工作流与质检参考**：遵循 `fufu-atelier` 规范——先落盘项目根目录 `DESIGN.md`，再按契约 1:1 开发，最后完成 `1440px / 390px` 双端渲染与交互验收。

---

## 2. 视觉设计契约（方案 B · 瑞士画廊暖纸风 / Swiss Calm Editorial）

### 2.1 色彩 Token（全站严禁使用表外硬编码色值）
| 角色 | CSS 变量 | 色值 | 用途 |
|---|---|---|---|
| 主画布 | `--bg-canvas` | `#F7F5F0` | 页面底层暖纸白 |
| 次级表面 | `--bg-surface` | `#ECEAE2` | 抽屉元信息块、命令框、Hover 浅底 |
| 主文字 | `--text-primary` | `#141413` | 标题、正文主色、主按钮背景 |
| 次要文字 | `--text-secondary` | `#5C5B57` | 描述正文、导航次级项、标签 |
| 弱化文字 | `--text-muted` | `#71717A` | 序号、年月时间戳 |
| 细分割线 | `--border-default` | `rgba(20, 20, 19, 0.14)` | 顶栏底线、目录行分隔、区块细线 |
| 强分割线 | `--border-strong` | `#141413` | 章节顶线、按钮边框、头像框线 |
| 唯一强调色 | `--accent-primary` | `#D94625` | 章节编号（`01`/`02`）、Hover 标题/按钮反色、选中下划线 |
| 强调反色 | `--accent-foreground` | `#F7F5F0` | 深色/强调色按钮上的文字 |
| 语义成功 | `--status-success` | `#16A34A` | 同步成功进度条、复制 Toast 图标 |
| 语义警告 | `--status-warning` | `#D97706` | GitHub API 403 限流降级进度条 |

### 2.2 排版与尺度规则
- **字族上限 2 种**：
  - 正文/标题：`-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif`
  - 等宽元信息：`ui-monospace, SFMono-Regular, "JetBrains Mono", "Cascadia Code", Consolas, monospace`（用于序号、语言、日期、导航、标签、命令）
- **主栏宽度**：`max-w-[1020px]` 居中，左右留白桌面 `28px` / 移动 `16px`。
- **顶栏高度**：单层 `60px`（桌面非内容区极度克制，禁止双顶栏）。
- **纵向节奏**：Hero 上下 `64px / 56px`，章节顶部间距 `56px`。

### 2.3 绝对设计禁令（反噪点红线）
1. **绝对直角**：全站所有容器、按钮、头像、抽屉、命令面板统一 `border-radius: 0px`（`rounded-none`）。
2. **零投影、零渐变**：严禁 `box-shadow`（除极轻浮层隔离外）和 `linear-gradient` / `bg-gradient-*`。
3. **零 emoji 图标**：所有图标统一使用 `lucide-react` 线性矢量图标。
4. **拒绝后台仪表盘噪点**：禁止添加 4 格统计砖块、禁止彩虹语言占比条、禁止黑底跑马灯（Marquee）、禁止在首页卡片里内嵌命令行框（命令行统一收进点击后的详情抽屉）。
5. **禁止重复搜索与双徽章**：全页仅顶栏保留一处 `⌘K` / `Ctrl+K` 检索入口，工具栏不另加 `<input>` 搜索框；每个目录项最多展示 1 个语言标注，不堆砌「置顶 + 分类」双徽章。

---

## 3. 页面骨架与 7 类组件交互规范

### 3.1 页面结构（单一垂直浏览动线）
1. **单层顶栏（`60px`）**
   - 左：`FUFU223`（等宽大写加粗）
   - 右：`01 精选`、`02 目录`、`检索`按钮（唤起 `⌘K` 面板）、`同步`黑底直角按钮（触发灵动岛同步）
2. **沉静双栏 Hero**
   - 左栏：朱砂橙眉标 `PORTFOLIO · GITHUB.COM/FUFU223` + 主标题 `漆黑烈焰使`（`48px`、`font-extrabold`）+ 简介 + 两个直角按钮（黑底主按钮 `NPM 核心包 ↗`、描边次按钮 `GITHUB`）
   - 右栏（宽 `220px`，移动端自动下移左对齐）：`84×84` 方正头像（`1px solid #141413`，`object-cover`）+ 等宽三行档案（`@FUFU223` / `12 PUBLIC REPOS` / `1 NPM PACKAGE`）
3. **`01 精选交付 / FEATURED`**
   - 顶部 `1px solid #141413` 强细线，内部 2 列等宽无框画廊（中间 1 条竖向细线分隔，移动端降为单列上下分隔）。
   - 展示 2 项核心作品：`@fufu223/agent-governance-framework`（`01.1 · NPM PACKAGE`）与 `fufu-atelier`（`01.2 · REPOSITORY`）。
   - Hover 时标题变为 `#D94625`，点击打开右侧详情抽屉。
4. **`02 开源目录 / INDEX`**
   - 标题右侧放轻量 `含 FORK` 直角开关按钮（默认关闭，开启后反白黑底）。
   - 下方一行等宽下划线分类 Tab：`全部` / `AI` / `工具` / `前端与桌面`（激活态底部 `2px solid #D94625`）。
   - **去重规则**：「全部」视图下自动隐藏上方精选区已展示的 2 项（默认展示其余 9 个原创仓库，开 Fork 后 11 个）；切换到具体分类 Tab 时展示该分类全部命中项目。
   - **细线单列目录**：`5 列对齐`（`36px 序号` / `240px 项目名` / `1fr 单行省略简介` / `92px 大写语言` / `76px 年月`），移动端折叠简介与日期，仅保留序号 + 项目名 + 语言，绝不横向溢出。

### 3.2 核心微交互（必须真实可用）
1. **灵动岛悬浮同步胶囊（非阻塞，严禁全屏遮罩弹窗）**
   - 点击「同步」后，页面顶部居中平滑滑出直角黑底胶囊（`#141413`），内置 `32×32` 头像（`#D94625` 边框）+ 阶段文案 + 底部 `2px` 进度条 + 关闭按钮。
   - 运行时真实请求 GitHub REST API（`/users/fufu223` 与 `/users/fufu223/repos?per_page=100&sort=updated`）：
     - 成功：更新列表状态并显示「已同步最新数据」（绿色进度条）；
   - 遇到 403 速率限制或断网：保留当前已展示数据，显示限流或离线提示（琥珀色进度条），绝不覆盖已成功同步的数据、白屏或报错死锁。
2. **`⌘K` / `Ctrl+K` 全局命令检索面板**
   - 支持快捷键和顶栏按钮唤起；按名称、简介、语言、Topics 实时模糊搜索全量项目（含精选与 Fork）；支持键盘 `↑` / `↓` / `Enter` 直接打开项目详情抽屉，`ESC` 关闭并归还焦点。检索面板打开时再次按 `Ctrl+K` / `⌘K` 关闭并归还焦点。
3. **右侧滑出项目详情抽屉（Slide-over Drawer）**
   - 宽度 `min(440px, 100vw)`，暖纸底 `#F7F5F0` + 左侧 `1px` 细边，点击遮罩或 `ESC` 关闭并归还焦点。
   - 展示：类型眉标、完整项目名、完整中文描述、2×2 元信息格（主要语言、最近更新、版本号/类型、仓库状态）、**快速命令框 + 一键复制按钮**（复制后底部弹出轻量 Toast 回执）、Topics 标签、底部「前往 GitHub ↗」与「复制链接」按钮。
   - 已部署 GitHub Pages 的项目增加通栏主按钮「访问在线页面」，在新标签页打开；第二行是等宽的「前往 GitHub」与「复制链接」描边按钮，复制的仍是 GitHub 地址。未部署项目保留原单行双按钮，不留占位。首页不增加入口。
   - 同步只使用仓库列表已有字段。仅当 `has_pages === true` 时，依次选择有效且不指向 GitHub 仓库的 HTTP(S) `homepage`、快照 `pageUrl`、标准用户或项目 Pages 地址。
4. **单区引导空态**
   - 当筛选无命中时，在目录区展示清晰单区提示文案 + 「显示全部」一键重置按钮。
5. **无障碍与动效降级**
   - 所有交互元素具备清晰 `:focus-visible`（`2px solid #D94625`），全面尊重 `@media (prefers-reduced-motion: reduce)`。

### 3.3 页脚

页面末尾使用细分割线收口；等宽小字标示 `FUFU223` 与 GitHub 主页地址，移动端上下排列。

---

## 4. 真实数据快照（直接写入 `src/data/githubSnapshot.ts`）

> 头像请下载至 `public/avatar.jpg`（源地址：`https://avatars.githubusercontent.com/u/76558554?v=4&s=400`），避免离线或网络波动破图。
>
> 快照共 13 项（1 个 npm Package + 12 个公开仓库），其中 5 项写入实时可达的 `pageUrl`：`fufu-atelier`、`fufu223.github.io`、`ai-orchestrator`、`knowledge-base`、`dark-flame-master`。`vue3-fu-component` 虽在 API 中 `has_pages=true`，但实测 Pages 地址返回 404，因此不写入快照并单独提醒；只在运行时同步仍会按现有 `resolvePageUrl` 规则生成其地址。

```ts
export interface ProjectItem {
  id: string;
  name: string;
  shortName: string;
  type: "npm Package" | "Repository" | "Fork";
  group: "AI" | "TOOL" | "UI";
  language: string;
  version?: string;
  featured: boolean;
  fork: boolean;
  archived?: boolean;
  updatedAt: string;
  url: string;
  pageUrl?: string;
  cmd: string;
  description: string;
  topics: string[];
}

export const PROFILE_SNAPSHOT = {
  login: "fufu223",
  name: "漆黑烈焰使",
  bio: "被暗炎魔主的烈焰吞噬吧！吾乃漆黑烈焰使。聚焦多智能体工程治理框架、跨客户端 AI 设计工作流与轻量工具开发。",
  avatarUrl: "/avatar.jpg",
  githubUrl: "https://github.com/fufu223",
  packageUrl: "https://github.com/fufu223/agent-governance/pkgs/npm/agent-governance-framework",
  publicRepos: 12,
  packagesCount: 1,
};

export const PROJECTS_SNAPSHOT: ProjectItem[] = [
  {
    id: "agent-governance-framework",
    name: "@fufu223/agent-governance-framework",
    shortName: "agent-governance-framework",
    type: "npm Package",
    group: "AI",
    language: "TypeScript",
    version: "1.4.0",
    featured: true,
    fork: false,
    updatedAt: "2026-12",
    url: "https://github.com/fufu223/agent-governance/pkgs/npm/agent-governance-framework",
    cmd: "npm i @fufu223/agent-governance-framework",
    description: "Agent 工程治理框架（v1.4.0 · GitHub Packages）：提供项目初始化 CLI、分层规则校验、技能分发、SQL 静态检查与 Git 提交检查。",
    topics: ["agent", "governance", "cli", "git-hooks", "skills", "github-packages"],
  },
  {
    id: "fufu-atelier",
    name: "fufu-atelier",
    shortName: "fufu-atelier",
    type: "Repository",
    group: "AI",
    language: "TypeScript",
    featured: true,
    fork: false,
    updatedAt: "2026-12",
    url: "https://github.com/fufu223/fufu-atelier",
    pageUrl: "https://fufu223.github.io/fufu-atelier/",
    cmd: "git clone https://github.com/fufu223/fufu-atelier.git",
    description: "跨客户端 AI 前端设计工作流（Skill + MCP 适配器 + 1440px/390px CDP 质检），兼容 Antigravity、Codex、DSH 与 Claude Code。",
    topics: ["skill", "mcp", "frontend-workflow", "cdp-qa"],
  },
  {
    id: "fufu223.github.io",
    name: "fufu223.github.io",
    shortName: "fufu223.github.io",
    type: "Repository",
    group: "UI",
    language: "TypeScript",
    featured: false,
    fork: false,
    updatedAt: "2026-12",
    url: "https://github.com/fufu223/fufu223.github.io",
    pageUrl: "https://fufu223.github.io/",
    cmd: "git clone https://github.com/fufu223/fufu223.github.io.git",
    description: "漆黑烈焰使 (fufu223) 个人开源主页 — 瑞士画廊暖纸风",
    topics: [],
  },
  {
    id: "agent-governance",
    name: "agent-governance",
    shortName: "agent-governance",
    type: "Repository",
    group: "AI",
    language: "HTML",
    featured: false,
    fork: false,
    updatedAt: "2026-12",
    url: "https://github.com/fufu223/agent-governance",
    cmd: "git clone https://github.com/fufu223/agent-governance.git",
    description: "Agent 工程治理框架：项目初始化、规则校验、技能分发与 Git 提交检查",
    topics: [],
  },
  {
    id: "ai-orchestrator",
    name: "ai-orchestrator",
    shortName: "ai-orchestrator",
    type: "Repository",
    group: "AI",
    language: "JavaScript",
    featured: false,
    fork: false,
    updatedAt: "2026-12",
    url: "https://github.com/fufu223/ai-orchestrator",
    pageUrl: "https://fufu223.github.io/ai-orchestrator/",
    cmd: "git clone https://github.com/fufu223/ai-orchestrator.git",
    description: "本机 Codex 多模型任务编排、项目角色分工和跨会话恢复工具。",
    topics: ["codex", "multi-model", "orchestration"],
  },
  {
    id: "routelab",
    name: "routelab",
    shortName: "routelab",
    type: "Repository",
    group: "TOOL",
    language: "JavaScript",
    featured: false,
    fork: false,
    updatedAt: "2026-12",
    url: "https://github.com/fufu223/routelab",
    cmd: "git clone https://github.com/fufu223/routelab.git",
    description: "RouteLab 模型测速台：对比本机直连与 Clash / Mihomo 代理节点的模型输出速度和首段耗时。",
    topics: ["benchmark", "mihomo", "clash", "llm-speed"],
  },
  {
    id: "sakura-gallery",
    name: "sakura-gallery",
    shortName: "sakura-gallery",
    type: "Repository",
    group: "UI",
    language: "C#",
    featured: false,
    fork: false,
    updatedAt: "2026-11",
    url: "https://github.com/fufu223/sakura-gallery",
    cmd: "git clone https://github.com/fufu223/sakura-gallery.git",
    description: "映集 · Windows 本地私人藏馆：只读浏览图片、番剧、EPUB 与音频，画集艺术室含四路由策展、壁纸详情页与晴空/星夜双外观（WPF · .NET 8）。",
    topics: ["desktop-app", "csharp", "anime", "dotnet", "wpf", "image-gallery", "wallpaper-gallery", "windows-desktop"],
  },
  {
    id: "fs-data-compare",
    name: "fs-data-compare",
    shortName: "fs-data-compare",
    type: "Repository",
    group: "TOOL",
    language: "Multi",
    featured: false,
    fork: false,
    updatedAt: "2026-06",
    url: "https://github.com/fufu223/fs-data-compare",
    cmd: "git clone https://github.com/fufu223/fs-data-compare.git",
    description: "结构化数据对比与差异检视工具。",
    topics: ["data-compare", "diff-tool"],
  },
  {
    id: "knowledge-base",
    name: "knowledge-base",
    shortName: "knowledge-base",
    type: "Repository",
    group: "UI",
    language: "CSS",
    featured: false,
    fork: false,
    updatedAt: "2026-06",
    url: "https://github.com/fufu223/knowledge-base",
    pageUrl: "https://fufu223.github.io/knowledge-base/",
    cmd: "git clone https://github.com/fufu223/knowledge-base.git",
    description: "个人技术知识库与样式体系沉淀。",
    topics: ["knowledge-base", "css", "notes"],
  },
  {
    id: "vue3-fu-component",
    name: "vue3-fu-component",
    shortName: "vue3-fu-component",
    type: "Repository",
    group: "UI",
    language: "Vue",
    featured: false,
    fork: false,
    updatedAt: "2024-07",
    url: "https://github.com/fufu223/vue3-fu-component",
    cmd: "git clone https://github.com/fufu223/vue3-fu-component.git",
    description: "基于 Vue 3 的自定义组件封装与常见 UI 二次封装合集。",
    topics: ["vue3", "components", "ui-library"],
  },
  {
    id: "dark-flame-master",
    name: "dark-flame-master",
    shortName: "dark-flame-master",
    type: "Repository",
    group: "UI",
    language: "HTML",
    featured: false,
    fork: false,
    updatedAt: "2024-07",
    url: "https://github.com/fufu223/dark-flame-master",
    pageUrl: "https://fufu223.github.io/dark-flame-master/",
    cmd: "git clone https://github.com/fufu223/dark-flame-master.git",
    description: "一起寻找不可视境界线吧。",
    topics: ["html", "creative"],
  },
  {
    id: "antdv-pro",
    name: "antdv-pro",
    shortName: "antdv-pro",
    type: "Fork",
    group: "UI",
    language: "TypeScript",
    featured: false,
    fork: true,
    updatedAt: "2024-12",
    url: "https://github.com/fufu223/antdv-pro",
    cmd: "git clone https://github.com/fufu223/antdv-pro.git",
    description: "基于 Ant Design Vue 的中后台管理系统模板（Fork 参考）。",
    topics: ["fork", "typescript", "admin"],
  },
  {
    id: "hello-algo",
    name: "hello-algo",
    shortName: "hello-algo",
    type: "Fork",
    group: "TOOL",
    language: "Java",
    featured: false,
    fork: true,
    updatedAt: "2024-07",
    url: "https://github.com/fufu223/hello-algo",
    cmd: "git clone https://github.com/fufu223/hello-algo.git",
    description: "《Hello 算法》动画图解与多语言数据结构算法教程（Fork 收藏）。",
    topics: ["fork", "algorithms", "java"],
  },
];
```

---

## 5. 推荐项目目录结构

```text
D:\project\github\fufu223.github.io\
├── .github/workflows/deploy.yml   # GitHub Pages 自动构建部署
├── public/avatar.jpg              # 本地化真实头像
├── scripts/cdp-screenshot.ps1     # 1440px / 390px 双端验收脚本
├── src/
│   ├── data/githubSnapshot.ts     # 静态兜底快照与类型定义
│   ├── services/githubSync.ts     # GitHub API 拉取 + 403 限流/离线自动降级
│   ├── components/
│   │   ├── Header.tsx             # 单层 60px 顶栏
│   │   ├── Hero.tsx               # 沉静双栏 Hero
│   │   ├── FeaturedSection.tsx    # 01 精选交付（2 列无框画廊）
│   │   ├── RepoIndex.tsx          # 02 开源目录（Tab + 含 Fork + 细线列表 + 空态）
│   │   ├── ProjectDrawer.tsx      # 右侧滑出详情抽屉（含命令复制）
│   │   ├── CommandPalette.tsx     # Ctrl+K / ⌘K 全局检索面板
│   │   ├── SyncIsland.tsx         # 灵动岛悬浮同步胶囊
│   │   └── Toast.tsx              # 轻量复制提示
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css                  # CSS Token 变量定义与全局基线
├── DESIGN.md                      # 锁定的设计契约
├── index.html
├── package.json
└── vite.config.ts                 # base: '/'（用户主页仓库）
```

---

## 6. GitHub 推送与 GitHub Pages 部署配置

1. **仓库命名建议**：在 GitHub 创建公开仓库 `fufu223/fufu223.github.io`，对应 `vite.config.ts` 中 `base: '/'`（若使用其他仓库名如 `portfolio`，须将 `base` 设为 `'/portfolio/'` 并将头像路径改为 `import.meta.env.BASE_URL + 'avatar.jpg'`）。
2. **添加 `.github/workflows/deploy.yml`**：
   - 触发条件：`push` 到 `main` 分支及手动 `workflow_dispatch`；
   - 步骤：`actions/checkout@v4` → `actions/setup-node@v4`（Node 20）→ `npm ci` → `npm run build` → `actions/configure-pages@v5` → `actions/upload-pages-artifact@v3`（`path: dist`）→ `actions/deploy-pages@v4`。
3. **本机推送前提示**：
   - 实测本机目前 `gh auth status` 未登录且未配置 GitHub SSH Key；推送前需先执行 `gh auth login`（或配置 HTTPS PAT / SSH Key），再执行 `git init && git add . && git commit && git push -u origin main`，并在仓库 `Settings → Pages` 将 Source 设为 **GitHub Actions**。

---

## 7. 交付前验收标准（QA 红线）

1. **构建与类型**：`npm run build` 与 `tsc --noEmit` 零错误、浏览器控制台零报错。
2. **业务与交互完整**：
   - 分类筛选、含 Fork 开关、精选与全部列表去重逻辑正确；
   - `Ctrl+K` / `⌘K` 打开、搜索、键盘上下选择、回车打开抽屉、ESC 关闭与焦点归还均正常；
   - 灵动岛同步胶囊支持真实 API 拉取与 403/离线自动降级；
   - 详情抽屉内一键复制命令生效并触发 Toast。
3. **双端真实渲染质检（`1440×900` 桌面 + `390×844` 移动）**：
   - 两端均满足 `scrollWidth <= clientWidth`（零横向溢出）；
   - 所有图片 `naturalWidth > 0` 且保持原始 1:1 比例；
   - 全站严格保持 `0px` 直角、暖纸底 `#F7F5F0` + 朱砂橙 `#D94625` 唯一强调色、无阴影无渐变无 emoji 图标。
