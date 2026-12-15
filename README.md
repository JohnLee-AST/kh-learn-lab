# KH Learn-Lab

A free, nonprofit, self-paced learning site for computer organization, Python and more — no account, no tracking, no build step.

English | [中文](#中文)

## English

KH Learn-Lab is a free, nonprofit, growing learning platform for self-study, built as a small static site. The first courses are Computer Organization and Python Basics, and more courses and lessons will be added over time — the folder layout already leaves room for them. Lessons are plain HTML pages that you can browse one by one and practise with interactive exercises. Everything runs in the browser: there is no sign-up, no database, and no payment. Progress is kept in `localStorage`, and an optional anonymous progress code can back it up to a tiny Cloudflare Worker.

The project is published under the MIT License. Content and code are original, worked out for this site; no textbook exercises or third-party images are copied.

### What's inside

- **Computer Organization** — 7 lessons, 15 exercises: bits and number bases, logic gates, adders and the ALU, the instruction cycle, the memory hierarchy, how instructions become programs, and a capstone mini CPU.
- **Python Basics** — 7 lessons, 14 exercises: a first program, variables and types, conditions and loops, functions, lists and dicts, errors and tests, and modules in a small project.
- Every exercise is checked in the page and gives a short "correct / not quite" response with one hint.
- All pages are bilingual (Chinese and English) and switch instantly without reloading.

### Tech overview

- Plain HTML, CSS and native ES Modules — no framework, no bundler, no build step.
- Python runs in the browser through **Pyodide 0.26.4**, loaded from jsDelivr inside a Web Worker.
- Hosting target is **Cloudflare Pages**; the site works as pure static files.
- An optional **Cloudflare Worker + KV** service (`PROGRESS_KV` binding) stores progress codes.
- Local-first progress in `localStorage`; cloud sync is off by default.
- Optional 12-character anonymous progress code for moving progress between devices.
- ### Project structure

```text
kh-learn-lab/
├── index.html                 Home: course entries, progress panel
├── about.html                 Project notes: local storage, codes, privacy
├── assets/style.css           Shared styles and responsive layout
├── engine/
│   ├── storage.js             localStorage progress: load, setDone, subscribe, merge
│   ├── judge.js               Answer checks and one-line feedback
│   ├── sandbox.js             Main-thread controller for the Python Worker
│   ├── pyodide-worker.js      Loads Pyodide and runs snippets inside a Worker
│   ├── progress-sync.js       Anonymous progress codes and optional cloud sync
│   ├── i18n.js                Language switch and `lang` attribute handling
│   └── visuals.js             Canvas background and scroll reveals
├── courses/
│   ├── co/                    7 lessons plus the course index page
│   └── python/                7 lessons, shared lesson runtime, course index
├── worker/
│   ├── src/index.js           Progress API: GET/POST /progress/:code
│   └── wrangler.toml          Worker name and KV binding
├── LICENSE                    MIT, English original
└── LICENSE.zh-CN.md           Chinese reference translation
```

### How the code works

**Progress.** [`storage.js`](engine/storage.js) reads and writes one `localStorage` key (`kh-learn-lab.progress.v1`) holding only question IDs and completion flags. Changes are broadcast to subscribers, and `mergeProgress()` takes the union of two records, so a restore can add completed exercises but never remove them.

**Checking answers.** [`judge.js`](engine/judge.js) normalises text (line endings, spacing, optional case) and compares it with the expected answer. Choice questions compare a single value. `feedback()` returns a short correct/incorrect message plus one hint — it does not explain the underlying concept.

**Running Python.** [`sandbox.js`](engine/sandbox.js) creates the Worker defined in [`pyodide-worker.js`](engine/pyodide-worker.js), queues one snippet at a time, and terminates the Worker on timeout (10 s for a run, longer for the initial load). Output is clipped at 20,000 characters. If the runtime cannot be fetched, the page says so and the rest of the site keeps working.

**Progress codes.** [`progress-sync.js`](engine/progress-sync.js) generates a random 12-character base62 code, keeps the sync state in a separate key (`kh-learn-lab.sync.v1`), and uploads a debounced snapshot of the progress object. When the Worker is reachable it reads the stored snapshot, merges it locally, and writes back the union. Any network or service failure is ignored: local progress is never modified by an error.

**Language and visuals.** [`i18n.js`](engine/i18n.js) stores the choice under `kh-learn-lab.lang`, updates `<html lang>`, shows either the `.i18n-zh` or `.i18n-en` block, and emits a `kh-learn-lab:langchange` event. [`visuals.js`](engine/visuals.js) draws a low-density canvas background and simple scroll reveals, with a static fallback when `prefers-reduced-motion` is set.

**The Worker.** [`worker/src/index.js`](worker/src/index.js) exposes `GET /progress/:code` and `POST /progress/:code` (plus `OPTIONS` for CORS). A stored value is `{ progress, updatedAt }`, where `progress` contains only course and question IDs. Request bodies are capped at 8192 bytes, the code must be 12 base62 characters, and nothing about the visitor is logged or stored.
### Run locally

```bash
git clone https://github.com/JohnLee-AST/kh-learn-lab.git
cd kh-learn-lab
python3 -m http.server 8080
```

Open `http://localhost:8080/`. ES Modules need an HTTP origin, so opening the HTML files directly will not work. The Python lessons download Pyodide from jsDelivr the first time you run a snippet; without network access those exercises cannot run, but every other page still works.

Cloud sync is optional. Without a Worker URL the site stays fully local. To enable it, deploy the Worker and put its origin in the `kh-learn-lab-api` meta tag in [`index.html`](index.html); the Worker setup is a few `wrangler` commands described in [`worker/wrangler.toml`](worker/wrangler.toml).

### Progress & privacy

Progress is local by default. If you turn on the optional code, the site stores one 12-character string and a snapshot of `{ courseId: { questionId: true } }` in Cloudflare KV. Names, ages, schools, e-mail addresses and phone numbers are never requested, collected or stored, and there are no accounts, cookies or analytics. Clearing browser storage removes local progress; a saved code can restore it.

### Adding a lesson

1. Put the lesson page under `courses/<course>/lessons/` and reuse an existing page as the template, keeping the language blocks and the `[data-lang-toggle]` button.
2. Import from `engine/` as needed: `storage.js` for progress, `judge.js` for checks, and for Python lessons `sandbox.js` plus `courses/python/lesson-runtime.js`.
3. Give each exercise a stable, globally unique ID (for example `co-gates-3` or `py-03-ex2`); progress records and codes are keyed by that ID, so never rename one after release.
4. Add the lesson card to the course index page so it appears in the course map.

### License

[MIT](LICENSE). The English text in `LICENSE` is authoritative; [`LICENSE.zh-CN.md`](LICENSE.zh-CN.md) is a Chinese reference translation, for reference only.

## 中文

KH Learn-Lab 是一个免费、公益、持续更新、内容面较宽的自学平台，本身只是一组静态文件。首批上线的课程是计算机组成原理和 Python 编程入门，之后会继续增加课程与课时，目录结构也已经为扩展预留位置。课时页是纯 HTML，可以按课时阅读并做交互练习。全部内容都在浏览器里运行：没有账号体系、没有数据库、也没有支付。学习进度默认保存在浏览器的 `localStorage` 里，也可以选用一个匿名进度码，把进度备份到一个小小的 Cloudflare Worker。

项目以 MIT 许可证开源。代码与题目均为本项目原创编写，没有复制教材原题或第三方图片。
### 课程内容

- **计算机组成原理**：7 课、15 道练习，从位与进制、逻辑门、加法器与 ALU，到指令周期、存储层次、指令如何变成程序，最后用一个迷你 CPU 做综合练习。
- **Python 编程入门**：7 课、14 道练习，覆盖第一个程序、变量与类型、条件与循环、函数、列表与字典、错误与测试，以及把模块用起来的小项目。
- 每道练习都在页面内判定，只给“对 / 再想想”和一句提示。
- 所有页面都是中英双语，切换语言不需要刷新。

### 技术说明

- 原生 HTML、CSS 和 ES Module，没有框架、没有打包器，也没有构建步骤。
- Python 由 **Pyodide 0.26.4** 在浏览器的 Web Worker 中运行，运行时从 jsDelivr 加载。
- 部署目标是 **Cloudflare Pages**，站点本身只是一组静态文件。
- 可选的 **Cloudflare Worker + KV**（绑定名 `PROGRESS_KV`）用来保存进度码。
- 进度以本地 `localStorage` 为主，云同步默认关闭。
- 需要跨设备时可以生成 12 位匿名进度码。

### 目录结构

```text
kh-learn-lab/
├── index.html                 首页：课程入口、进度面板
├── about.html                 项目说明：本地存储、进度码、隐私边界
├── assets/style.css           全站样式与响应式布局
├── engine/
│   ├── storage.js             本地进度：读取、完成标记、订阅、合并
│   ├── judge.js               答案判定与一句反馈
│   ├── sandbox.js             主线程侧 Python Worker 调度
│   ├── pyodide-worker.js      Worker 内加载 Pyodide 并执行代码片段
│   ├── progress-sync.js       匿名进度码与可选的云同步
│   ├── i18n.js                语言切换与 lang 属性
│   └── visuals.js             Canvas 背景与滚动入场
├── courses/
│   ├── co/                    7 个课时页与课程首页
│   └── python/                7 个课时页、课时共用脚本、课程首页
├── worker/
│   ├── src/index.js           进度接口：GET/POST /progress/:code
│   └── wrangler.toml          Worker 名称与 KV 绑定
├── LICENSE                    MIT 英文原文
└── LICENSE.zh-CN.md           中文参考译文
```
### 代码是怎么组织的

**进度。** [`storage.js`](engine/storage.js) 只用 `localStorage` 的一个键（`kh-learn-lab.progress.v1`），内容是题目 ID 与完成状态。变更会通知订阅者，`mergeProgress()` 取两份记录的并集，所以恢复进度只会补上做完的题，不会把已完成的题改回未完成。

**判定。** [`judge.js`](engine/judge.js) 先规整文本（换行、空白、可选大小写），再与预期答案比较；选择题直接比较取值。`feedback()` 只返回“对 / 不对”加一句提示，不展开讲解。

**运行 Python。** [`sandbox.js`](engine/sandbox.js) 创建 [`pyodide-worker.js`](engine/pyodide-worker.js) 里的 Worker，一次只跑一段代码，超时（单次运行 10 秒，首次加载更久）就终止 Worker。输出超过 20000 字符会被截断。运行时下载失败时页面会提示，站点其它部分不受影响。

**进度码。** [`progress-sync.js`](engine/progress-sync.js) 随机生成 12 位 base62 进度码，同步状态单独存在 `kh-learn-lab.sync.v1` 里，并把进度对象防抖上传。能连上 Worker 时先读取云端快照、在本地合并、再写回并集。任何网络或服务异常都被忽略，出错不会改动本地进度。

**语言与视觉。** [`i18n.js`](engine/i18n.js) 把选择记在 `kh-learn-lab.lang`，同步 `<html lang>`，按语言显示 `.i18n-zh` 或 `.i18n-en` 区块，并派发 `kh-learn-lab:langchange` 事件。[`visuals.js`](engine/visuals.js) 负责低密度 Canvas 背景和简单的滚动入场，系统开启“减少动态效果”时退化为静态。

**Worker。** [`worker/src/index.js`](worker/src/index.js) 提供 `GET /progress/:code` 与 `POST /progress/:code`（外加 CORS 用的 `OPTIONS`）。存入的值是 `{ progress, updatedAt }`，其中 `progress` 只有课程与题目 ID；请求体上限 8192 字节，进度码固定为 12 位 base62，不记录访问者任何信息。

### 本地运行

```bash
git clone https://github.com/JohnLee-AST/kh-learn-lab.git
cd kh-learn-lab
python3 -m http.server 8080
```

打开 `http://localhost:8080/`。ES Module 需要 HTTP 源，直接双击打开 HTML 文件不行。Python 课时第一次运行代码时会从 jsDelivr 下载 Pyodide；没有网络时这些练习跑不起来，其它页面照常可用。

云同步是可选的。没有配置 Worker 地址时，站点完全只在本机工作。要用的话，先部署 Worker，再把它的地址填进 [`index.html`](index.html) 的 `kh-learn-lab-api` meta 标签；Worker 的创建与部署命令写在 [`worker/wrangler.toml`](worker/wrangler.toml) 的注释里。

### 进度与隐私

进度默认只在本机。开启可选进度码后，站点会保存一个 12 位字符串，以及 `{ 课程 ID: { 题目 ID: true } }` 形式的进度快照，存在 Cloudflare KV 中。姓名、年龄、学校、邮箱、手机号不会被要求填写，也不会被收集或保存；没有账号、没有 Cookie、没有统计脚本。清空浏览器存储会清掉本地进度，用保存的进度码可以恢复。

### 新增一节课

1. 页面放在 `courses/<课程>/lessons/` 下，沿用现有页面的结构，保留中英区块和 `[data-lang-toggle]` 按钮。
2. 按需从 `engine/` 引入：进度用 `storage.js`，判定用 `judge.js`，Python 课时再引入 `sandbox.js` 和 `courses/python/lesson-runtime.js`。
3. 每道题给一个稳定且全局唯一的 ID（例如 `co-gates-3`、`py-03-ex2`）；进度和进度码都按这个 ID 记录，发布后不要改名。
4. 在课程首页加上这节课的入口，让它在课程地图里出现。

### 许可证

[MIT](LICENSE)。以 `LICENSE` 的英文原文为准，[`LICENSE.zh-CN.md`](LICENSE.zh-CN.md) 是中文参考译文，仅供参考。
