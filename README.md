# KH Learn-Lab

[中文](#中文) · [English](#english)

免费、无账号、纯静态的计算机基础练习工具。A free, account-free, static practice tool for computer systems and Python basics.

---

## 中文

### 1. 项目定位

KH Learn-Lab 是一个放在浏览器里的计算机基础练习工具，包含两个方向：

- **计算机组成原理**：位与进制、逻辑门、加法器与 ALU、CPU 指令周期、存储器层次、程序性能、迷你 CPU。
- **Python 编程入门**：在浏览器内编辑并运行 Python，完成“写代码 → 运行 → 判定 → 记录进度”的闭环。

纯静态页面（HTML + CSS + 原生 JavaScript ES Module），无框架、无构建步骤、无账号体系、无业务数据库、无支付。可选的进度码服务由一个轻量 Cloudflare Worker + Workers KV 提供，默认关闭；不配置时页面完全按本地模式工作。

- 站点托管：可部署到 Cloudflare Pages，本仓库不声称“已部署”。
- 进度码服务：`worker/` 目录，独立部署。
- 许可：MIT。

### 2. 公益声明

本项目为个人无偿维护的公益学习工具，完全免费：

- 不提供培训、辅导类服务，不售卖课程、资料、证书或会员；
- 不含广告、不接第三方统计、不做用户画像；
- 不与任何学校、机构、考试挂钩，也不替代课堂学习与系统教材。

### 3. 隐私说明

- **进度默认只保存在本地浏览器**：localStorage 键名 `kh-learn-lab.progress.v1`，内容只有课程标识、题目 ID 与完成状态。
- **可选的匿名进度码**：用户主动开启后生成 12 位 base62 随机码，云端只保存同一份进度 JSON，键为进度码本身。
- **不收集身份信息**：没有注册与登录，不采集姓名、年龄、学校、班级、邮箱、手机号，不写入跨站追踪标识，不记录访问者身份。
- 云端服务不写入 Cookie，前端请求使用 `credentials: 'omit'`，不携带任何凭据。
- 本地还会保存 `kh-learn-lab.sync.v1`（云备份开关、进度码、最近状态）与 `kh-learn-lab.lang`（语言偏好）；这两项都不含身份信息。
- **旧数据迁移**：首次读取时会把旧 `learn-lab.progress.v1`、`learn-lab.sync.v1`、`learn-lab.lang` 一次性迁移到新 key；旧 key 保留作回退，但不再写入，迁移后以新 key 为准。
- **进度码区分大小写**。`Ab3dE9gH1jK2` 与 `ab3de9gh1jk2` 是两条不同记录，手输时容易输错，建议直接复制粘贴。
- **删除与保留**：关闭云备份只停止后续自动上传，不会删除云端记录；重新生成进度码也不会自动删除旧码对应的记录。当前接口没有删除操作，也没有设置自动过期。如需删除，请在 Cloudflare 控制台的 KV 中删除对应 key，或删除整个命名空间。部署者也可以自行在 KV 层配置保留策略。
- **第三方网络请求**：Python 练习首次运行会从 jsDelivr 加载固定版本的 Pyodide（`0.26.4`）。该请求会让 CDN 看到常规的 IP、User-Agent 等请求信息，但不会上传你写的代码。计算机组成原理页面不依赖这个 CDN。

### 4. 免责声明

本工具及内容按“现状”提供，不对正确性、完整性、可用性作任何明示或默示担保。题目、示例代码与说明可能存在错误或过时之处，请以权威资料和本机实际运行结果为准。因使用或无法使用本工具产生的任何后果由使用者自行承担；可选的进度码服务依赖第三方基础设施，可能出现中断、延迟或数据丢失，重要记录请自行留底。

### 5. 功能与两门课程地图

- 18 个 HTML 页面全部提供中英双语切换；语言偏好保存在 `kh-learn-lab.lang`，默认中文。
- 每课都有操作区与简短判定反馈（只给“对/错 + 一句方向性提示”）。
- 本地进度自动保存；可选进度码用于换设备恢复。
- 移动端断点 720px；按钮和输入的可点击高度不小于 44px；代码输入框字号不小于 16px。
- 支持 `prefers-reduced-motion`：减少动效时页面直接呈现静态内容。

#### 计算机组成原理（`co`）

| 课 | 主题 | 练什么 | 文件 |
| --- | --- | --- | --- |
| 1 | 位、进制与位宽 / Bits, Bases, and Width | 二/十/十六进制换算，判断位宽是否够用 | `courses/co/lessons/01-binary-hex.html` |
| 2 | 逻辑门与组合电路 / Logic Gates and Combinational Circuits | 与/或/非/异或，真值表验证 | `courses/co/lessons/02-logic-gates.html` |
| 3 | 加法器与 ALU / Adders and the ALU | 4 位加法、进位与溢出边界 | `courses/co/lessons/03-adder-alu.html` |
| 4 | CPU 指令周期 / The CPU Instruction Cycle | 取指、译码、执行，PC 与 IR | `courses/co/lessons/04-cpu-cycle.html` |
| 5 | 存储器层次 / The Memory Hierarchy | 命中率与平均访问代价 | `courses/co/lessons/05-memory-hierarchy.html` |
| 6 | 从指令到程序与性能 / From Instructions to Programs and Performance | 指令序列与执行时间估算 | `courses/co/lessons/06-program-performance.html` |
| 7 | 综合练习：迷你 CPU / Capstone: A Mini CPU | 单步执行一段玩具指令程序 | `courses/co/lessons/07-mini-cpu.html` |

#### Python 编程入门（`python`）

| 课 | 主题 | 练什么 | 文件 |
| --- | --- | --- | --- |
| 1 | 第一段程序 / Your first program | `print`、精确输出、变量小计算 | `courses/python/lessons/01-first-program.html` |
| 2 | 变量与类型 / Variables and types | 命名、文本与数字、类型转换 | `courses/python/lessons/02-variables-types.html` |
| 3 | 条件与循环 / Conditions and loops | 分支判断、循环累加 | `courses/python/lessons/03-conditions-loops.html` |
| 4 | 函数与分解 / Functions and decomposition | 参数、返回值、拆分逻辑 | `courses/python/lessons/04-functions.html` |
| 5 | 列表与字典 / Lists and dictionaries | 汇总数字、词频统计 | `courses/python/lessons/05-lists-dicts.html` |
| 6 | 错误处理与测试 / Errors and tests | 安全转换、用测试定位问题 | `courses/python/lessons/06-errors-tests.html` |
| 7 | 模块与项目结构（综合）/ Modules and a small project | 拆函数、写测试、完成词频小工具 | `courses/python/lessons/07-modules-project.html` |

题目 ID 由课程模块定义，保持稳定、全局唯一；换设备恢复时只认题目 ID 与完成状态，不认显示文案。

### 6. 目录结构与每个文件作用

```text
kh-learn-lab/
├── index.html                        首页：两门课入口、公益声明、进度码面板
├── about.html                        项目说明：本地存储、匿名进度码、隐私边界、免责声明
├── README.md                         本文件（中文 + English）
├── LICENSE                           MIT 官方英文原文（以此为准）
├── LICENSE.zh-CN.md                  中文参考译文（仅供参考，以 LICENSE 为准）
├── .gitignore                        忽略依赖、Wrangler 状态、密钥、日志、zip 与验证产物
├── assets/
│   └── style.css                     全站样式：设计变量、组件、720px 响应式、动效降级
├── engine/
│   ├── storage.js                    本地进度：localStorage 结构、setDone、订阅、并集合并
│   ├── progress-sync.js              进度码：生成/校验/复制/恢复/开关/防抖上传
│   ├── i18n.js                       中英切换：kh-learn-lab.lang、html.lang、按钮与事件
│   ├── visuals.js                    Canvas 粒子、指针视差、IntersectionObserver 入场
│   ├── judge.js                      文本/选项判定与“对/错 + 一句提示”反馈
│   ├── sandbox.js                    主线程 Python 沙箱：Worker 创建、超时、输出裁剪
│   └── pyodide-worker.js             Worker 内 Pyodide 加载与执行，固定 0.26.4
├── courses/
│   ├── co/
│   │   ├── index.html                计算机组成原理课程首页与课程地图
│   │   └── lessons/
│   │       ├── 01-binary-hex.html    第 1 课：位、进制与位宽
│   │       ├── 02-logic-gates.html   第 2 课：逻辑门与组合电路
│   │       ├── 03-adder-alu.html     第 3 课：加法器与 ALU
│   │       ├── 04-cpu-cycle.html     第 4 课：CPU 指令周期
│   │       ├── 05-memory-hierarchy.html 第 5 课：存储器层次
│   │       ├── 06-program-performance.html 第 6 课：从指令到程序与性能
│   │       └── 07-mini-cpu.html      第 7 课：综合练习：迷你 CPU
│   └── python/
│       ├── index.html                Python 课程首页与课程地图
│       ├── lesson-runtime.js         Python 课时共用逻辑：运行、判定、进度、i18n
│       └── lessons/
│           ├── 01-first-program.html 第 1 课：第一段程序
│           ├── 02-variables-types.html 第 2 课：变量与类型
│           ├── 03-conditions-loops.html 第 3 课：条件与循环
│           ├── 04-functions.html     第 4 课：函数与分解
│           ├── 05-lists-dicts.html   第 5 课：列表与字典
│           ├── 06-errors-tests.html  第 6 课：错误处理与测试
│           └── 07-modules-project.html 第 7 课：模块与项目结构（综合）
└── worker/
    ├── src/index.js                  进度码服务：GET/POST /progress/:code、CORS、校验、KV
    └── wrangler.toml                 Worker 配置：name/main/compatibility_date/KV 绑定占位
```

`courses/` 下的课程页面、`engine/judge.js`、`engine/sandbox.js`、`engine/pyodide-worker.js` 与 `courses/python/lesson-runtime.js` 由课程模块维护；本仓库的首页按约定路径链接它们。

### 7. 本地启动

页面使用 ES Module，**不能直接双击打开 HTML**（浏览器会拦截 `file://` 下的模块加载）。任选一种静态服务器：

```bash
# 方式一：Python
python3 -m http.server 8080

# 方式二：Node
npx serve .
```

然后访问：

- `http://127.0.0.1:8080/index.html`
- `http://127.0.0.1:8080/about.html`
- `http://127.0.0.1:8080/courses/co/index.html`
- `http://127.0.0.1:8080/courses/python/index.html`

默认状态下 `index.html` 中的 `kh-learn-lab-api` 为空，页面处于**纯本地模式**：进度码面板会提示“云备份未配置”，开关禁用，进度只写入浏览器 localStorage，不影响做题。

> Python 练习首次运行需要联网加载 Pyodide；加载成功后浏览器可能缓存资源，后续能否离线取决于浏览器缓存策略。

### 8. 进度、进度码与合并策略

#### 本地数据结构

```json
{
  "version": 1,
  "courses": {
    "co": { "co-binary-1": true },
    "python": { "py-01-ex1": true }
  }
}
```

- 只保存题目 ID 与完成状态，不保存任何身份字段；读取时会丢弃非 `true` 值、空课程与多余字段。
- `engine/storage.js` 提供：`loadProgress`、`saveProgress`、`isDone`、`setDone`、`onProgressChange`、`mergeProgress`，并对损坏 JSON、隐私模式、写入失败做静默兜底。

#### 进度码

- 12 位 base62（`[0-9A-Za-z]`，约 `62^12` 组合）。
- 现代浏览器使用 `crypto.getRandomValues` 配合拒绝采样生成，避免取模偏差；极旧环境可能降级到弱随机，不建议在旧环境依赖云备份。
- **区分大小写**：请按原样保存和输入，建议复制粘贴。
- 进度码等价于这份记录的钥匙：任何拿到码的人都能读写对应记录，请不要公开分享。

#### 合并策略

本机与云端按**完成状态并集**合并，`true` 优先，任何一方已完成的题目都不会被回退：

1. 开启云备份：先 GET 云端，与本地并集合并写回本地，再把合并结果 POST 回去。
2. 输入进度码恢复：同样先取云端、并集合并、写回本地，再回推，避免另一端丢失本机进度。
3. 之后每次本地进度变化，都会在约 900ms 防抖后自动上传；网络失败只记录状态，不改动本地数据。
4. 关闭云备份只停止后续自动上传，本地进度与进度码都保留；已在途的请求可能仍会完成一次写入。

#### 配置云端地址

两种方式，任选其一：

1. `index.html` 的 meta（推荐，便于分环境）：

```html
<meta name="kh-learn-lab-api" content="https://kh-learn-lab-progress.<your-subdomain>.workers.dev" />
```

2. `engine/progress-sync.js` 顶部的常量：

```js
export const DEFAULT_API_URL = '';
```

两处都为空时自动退化为纯本地模式，不报错、不阻塞页面。

### 9. 本地验证

#### 1. 静态页面

```bash
python3 -m http.server 8080
# 另开终端
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:8080/index.html
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:8080/about.html
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:8080/engine/storage.js
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:8080/courses/co/index.html
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:8080/courses/python/index.html
```

浏览器打开首页，确认：两门课入口、进度面板、语言切换、移动端（≤720px）无横向滚动、按钮高度不小于 44px、控制台没有报错。

#### 2. 本地进度

在浏览器控制台执行：

```js
const s = await import('/engine/storage.js');
s.setDone('co', 'co-binary-1', true);
s.loadProgress();
location.reload();          // 刷新后记录仍在
```

#### 3. 进度码（不接后端）

在控制台执行：

```js
const p = await import('/engine/progress-sync.js');
p.isValidProgressCode('Ab3dE9gH1jK2');   // true
p.generateProgressCode();                 // 12 位 base62
p.getSyncState();                         // { enabled:false, code:'', configured:false, ... }
```

未配置云端地址时 `enableSync()` 返回 `{ ok:false, reason:'not_configured' }`，本地进度不变。

#### 4. Worker（本地 KV）

```bash
cd worker
npx wrangler dev            # 默认 http://127.0.0.1:8787，使用本地模拟 KV
```

```bash
curl -i -X OPTIONS http://127.0.0.1:8787/progress/Ab3dE9gH1jK2
curl -i http://127.0.0.1:8787/progress/Ab3dE9gH1jK2            # 404 not_found
curl -i -X POST http://127.0.0.1:8787/progress/Ab3dE9gH1jK2 \
  -H 'Content-Type: application/json' \
  -d '{"progress":{"version":1,"courses":{"co":{"co-binary-1":true}}}}'
curl -i http://127.0.0.1:8787/progress/Ab3dE9gH1jK2            # 200，读回同一份进度
```

#### 5. 端到端（可选）

把 `index.html` 的 `kh-learn-lab-api` 指向本地 Worker，刷新首页 → 点击“开启云备份” → 得到 12 位进度码 → 换一个浏览器配置或无痕窗口，输入进度码 → 记录恢复并与本机进度取并集。

### 10. Cloudflare Pages 部署

两种方式，任选其一。**不需要构建命令，站点根目录就是仓库根目录。**

#### 方式一：连接 Git 仓库（推荐）

1. 将仓库推送到 GitHub（公开仓库，MIT）。
2. Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**，选择该仓库。
3. 构建设置：
   - Framework preset：`None`
   - Build command：留空
   - Build output directory：`.`（或留空；不要写 `dist`）
4. 保存并部署。之后每次推送会自动重新发布。
5. 部署完成后检查：
   - `https://<project>.pages.dev/index.html` 与 `/about.html` 可访问；
   - 两门课入口跳转到 `courses/co/index.html`、`courses/python/index.html`；
   - 语言切换、进度面板、移动端布局正常，浏览器控制台无报错。

#### 方式二：直接上传构建产物

```bash
# 上传前确认没有 .wrangler/、node_modules/、测试脚本、截图或 zip
npx wrangler pages deploy . --project-name kh-learn-lab
```

根目录即站点根目录，不要上传 `node_modules/`、`.wrangler/`、任何本地测试脚本、截图或压缩包。

#### 自定义域（可选）

Pages 项目 → **Custom domains** → 添加域名并按其提示配置 DNS。

### 11. Workers + KV 部署（进度码服务）

以下命令在 `worker/` 目录执行。

#### 1. 登录与创建 KV

```bash
cd worker
npx wrangler login
npx wrangler kv namespace create PROGRESS_KV
```

命令会输出命名空间信息，包含 `id`（可能还有 `preview_id`）。生产绑定使用 `id`。

#### 2. 填写绑定

把 `id` 填入 `worker/wrangler.toml`，`binding` 必须保持 `PROGRESS_KV`：

```toml
[[kv_namespaces]]
binding = "PROGRESS_KV"
id = "你的命名空间 id"
```

`wrangler.toml` 中现有 `00000000000000000000000000000000` 只是占位值，仅够本地 `wrangler dev` 使用，部署前必须替换。

#### 3. 部署

```bash
npx wrangler deploy
```

输出会给出 Worker 地址，例如 `https://kh-learn-lab-progress.<subdomain>.workers.dev`。

#### 4. 前端接入

把该地址写入 `index.html`：

```html
<meta name="kh-learn-lab-api" content="https://kh-learn-lab-progress.<subdomain>.workers.dev" />
```

提交并等待 Pages 重新发布后，首页的“开启云备份”才会生效；未填写时保持纯本地模式。

#### 5. 线上自检

```bash
BASE=https://kh-learn-lab-progress.<subdomain>.workers.dev
CODE=Ab3dE9gH1jK2

curl -i -X OPTIONS "$BASE/progress/$CODE"          # 204 + CORS
curl -i "$BASE/progress/$CODE"                     # 404 {"error":"not_found"}
curl -i -X POST "$BASE/progress/$CODE" \
  -H 'Content-Type: application/json' \
  -d '{"progress":{"version":1,"courses":{"co":{"co-binary-1":true}}}}'
curl -i "$BASE/progress/$CODE"                     # 200，progress/code/updatedAt
```

> 本项目不写入任何密钥或 token；`wrangler.toml` 不含账号信息。部署与绑定步骤需要在你的 Cloudflare 账号中执行。

### 12. API 说明

#### `GET /progress/:code`

- 200：

```json
{
  "code": "Ab3dE9gH1jK2",
  "progress": { "version": 1, "courses": { "co": { "co-binary-1": true } } },
  "updatedAt": 1700000000000
}
```

- 404：`{"error":"not_found"}`

#### `POST /progress/:code`

请求：

```json
{ "progress": { "version": 1, "courses": { "co": { "co-binary-1": true } } } }
```

- 200：`{"ok":true,"updatedAt":1700000000000}`

#### `OPTIONS /progress/:code`

- 204，无响应体，带 CORS 头。

#### CORS

所有响应都带：

```text
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, POST, OPTIONS
Access-Control-Allow-Headers: Content-Type
Access-Control-Max-Age: 86400
```

接口不使用 Cookie 或凭据，前端请求使用 `credentials: 'omit'`。

#### 错误与约束

| 状态 | error | 说明 |
| --- | --- | --- |
| 400 | `invalid_code` | 进度码不是 12 位 base62 |
| 400 | `invalid_json` | 请求体不是合法 JSON |
| 400 | `empty_body` | 请求体为空 |
| 400 | `invalid_body` | 请求体读取失败 |
| 400 | `invalid_progress` | 不是 `{progress:{version:1,courses:{...}}}`，或题目状态非布尔值 |
| 404 | `not_found` | 没有记录，或路径不匹配 |
| 405 | `method_not_allowed` | 只支持 GET / POST / OPTIONS |
| 413 | `payload_too_large` | 请求体超过 8192 字节 |
| 500 | `kv_not_configured` | 没有绑定 `PROGRESS_KV` |
| 500 | `storage_error` | KV 读取或写入失败 |
| 500 | `internal_error` | 未预期的服务端异常（统一 JSON + CORS） |

- 请求体上限 8192 字节，服务端按流累计，超过即停止读取并返回 413。
- 服务端另限制最多 24 门课程、1200 条题目记录，课程/题目 key 长度 ≤ 64。
- 写入前会丢弃进度之外的字段（例如请求里夹带的姓名、邮箱不会入库），并剪掉空课程对象。
- KV 绑定名固定为 `PROGRESS_KV`，key 直接使用进度码。
- 接口不做身份校验；不打印、不返回任何身份信息。

### 13. 安全、隐私与限制

- **进度码即凭据**：12 位 base62 难以枚举（约 3.2×10²¹），但拿到码即可读写，请按密码对待。
- **无账号、无鉴权**：这是刻意的设计取舍，用于公益匿名场景；不要用它保存任何敏感信息。
- **KV 最终一致**：并发写入以最后一次为准；本机与云端靠并集合并避免进度回退，但不保证同时编辑的时序。
- **进度码可能出现在日志中**：Worker 接口把 code 放在 URL path；Cloudflare 访问日志可能记录完整路径。请不要开启记录完整 URL 的 Logpush，或把 code 当作敏感信息处理。
- **无速率限制**：如需防滥用，建议在 Cloudflare 侧为 Worker 路由配置 Rate limiting / WAF 规则；Worker 代码本身不做限流与验证码。
- **依赖第三方基础设施**：Cloudflare 侧的可用性与日志策略以其公开条款为准；Python 运行环境依赖 jsDelivr；本项目自身不记录访问者身份。
- **本地数据易失**：清缓存、换浏览器或无痕模式会丢失本机进度；没有进度码就无法找回。
- **不保证内容正确**：见上方免责声明。

### 14. 第三方组件与许可

- **Pyodide 0.26.4**：浏览器内 Python 运行时，从 jsDelivr 加载；其许可为 MPL-2.0（以 Pyodide 官方仓库的 LICENSE 为准）。
- **jsDelivr**：CDN 分发服务，按其自身条款提供；页面只请求 Pyodide 静态资源，不上传用户代码。
- **本项目代码与内容**：除上述第三方运行时外，页面代码、样式、题目、示例与图形均为原创或使用明确可商用素材；不引用未授权图片、字体或教材原题。
- **字体与图片**：只使用系统字体栈；不加载外部字体；首页、about 与 Python 课程页使用内联 SVG favicon；CO 课程页暂未单独设置 favicon（浏览器可能请求默认 `/favicon.ico`，不影响功能）；背景纹理与光斑由 CSS 渐变生成。

### 15. 视觉参考说明

视觉方向参考了 **KH-Work**（也写作 KH Work）的界面语言：暗色底、漂移光斑、宽字距等宽小标签、极细大标题、玻璃面板与径向蒙版。

KH-Work 仅作风格参考：本项目**没有复制其任何代码、图片、字体或品牌资源**，而是用本项目自己的 CSS 变量与原生 Canvas 重新实现。仓库内的题目、示例、图形与文案均为原创或使用明确可商用素材；若后续需要直接使用任何第三方资产，应先取得授权并在本文件补充来源与许可。

### 16. 合规自查清单

- [x] 无账号注册、无支付、无广告、无第三方统计。
- [x] 不收集姓名、年龄、学校、邮箱、手机号等身份信息；进度数据仅含题目 ID 与完成状态。
- [x] 不含 K12 学科内容，文案避开“提分、辅导、精讲、替代老师”等表述。
- [x] 题目、示例与文案为原创或使用明确可商用素材；不加载外部字体与图片；首页、about 与 Python 课程页 favicon 为内联 SVG（CO 课程页待补）。
- [x] 首页与 about 页面均包含公益声明、隐私说明与免责声明。
- [x] 明确声明“不提供培训服务”“不替代课堂与教材”。
- [x] 云备份默认关闭，用户主动开启；关闭后本地进度保留。
- [x] 未配置云端地址时，除 Python 首次加载 Pyodide 外，页面不依赖后端。
- [x] 请求体大小、进度码格式、进度 JSON 结构均在服务端校验。
- [x] 仓库使用 MIT License；不包含任何密钥、token 或账号信息。
- [x] 页面不声称“已部署”，部署结果需在 Cloudflare 控制台自行确认。
- [x] 18 个 HTML 页面均提供中英双语切换。

### 17. GitHub 上传步骤

以下命令由使用者自行执行；本项目不实际推送。

```bash
# 1. 进入项目根目录（kh-learn-lab/，不是 worker/）
cd /path/to/kh-learn-lab

# 如已推送，其他机器可克隆：
# git clone https://github.com/JohnLee-AST/kh-learn-lab.git

# 2. 首次初始化（Git 2.28+ 支持 -b；旧版本可用 git init && git branch -M main）
git init -b main

# 3. 如本机未配置身份
git config user.name "你的名字"
git config user.email "你的邮箱"

# 4. 暂存并检查
git add .
git status --short
git diff --cached --stat

# 5. 上传前扫描：确认没有被忽略的缓存、密钥、zip、截图
find . -name '.wrangler' -o -name 'node_modules' -o -name '.dev.vars' \
  -o -name '.env' -o -name '.env.*' -o -name '*.zip' -o -name '*.log'
git grep -nIE 'sk-[A-Za-z0-9]{16,}|ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}' -- . || true

# 6. 首次提交
git commit -m "chore: initial KH Learn-Lab release"

# 7. 在 GitHub 网页创建空仓库：Public，不要勾选 README/License/.gitignore
git remote add origin git@github.com:JohnLee-AST/kh-learn-lab.git
# 或 HTTPS：git remote add origin https://github.com/JohnLee-AST/kh-learn-lab.git

# 8. 推送
git branch -M main
git push -u origin main
```

说明：

- 不要把 `wrangler login` 生成的凭据提交到仓库。
- `wrangler.toml` 建议保留占位 KV id；真实 id 在部署时填写（它不是密钥，但属于环境配置）。
- `index.html` 的 `kh-learn-lab-api` 在仓库中可以保持为空；部署 Worker 后再填写并重新发布 Pages。
- 推送后确认仓库为 Public、识别到 MIT License；不要启用 GitHub Pages（本项目使用 Cloudflare Pages）。

### 18. 后续扩展（预留）

目录结构已为后续内容预留，新增方向不需要改动构建方式：

```text
courses/
├── c/            # C 语言练习（可复用 judge.js 的文本判定）
├── cpp/          # C++ 练习（同上，可按需扩展 sandbox）
└── agent/        # Agent / 工具调用方向（纯前端模拟或外部 API 演示）
```

- **C / C++**：若坚持零构建，可先做“代码阅读 + 输出预测 + 选择题”的判定型练习；若要在浏览器内编译运行，需要额外引入 WASM 工具链，属于独立评估项，当前不承诺。
- **Agent 方向**：可用纯前端的状态机演示“工具选择 → 调用 → 观察 → 下一步”，不接入真实密钥；若接入模型 API，必须由使用者自备密钥并明确提示数据去向。
- **进度体系**：新课程只需在 `courses` 下增加课程 ID 与稳定的题目 ID，即可复用本地进度、进度码与合并逻辑。
- **样式体系**：新增页面直接引用 `assets/style.css` 与既有类名；如需新组件，优先复用 token，不引入外部 UI 库。

### 19. License

[MIT](./LICENSE)。以 LICENSE 英文原文为准；中文参考译文见 [LICENSE.zh-CN.md](./LICENSE.zh-CN.md)，仅供参考。

---

## English

### 1. What this is

KH Learn-Lab is a browser-based practice tool for computer fundamentals, with two tracks:

- **Computer Organization**: bits and bases, logic gates, adders and the ALU, the CPU instruction cycle, the memory hierarchy, program performance, and a mini CPU.
- **Python Basics**: write, run, check, and record progress inside the browser.

The site is plain HTML, CSS, and native JavaScript ES Modules: no framework, no build step, no accounts, no business database, and no payments. An optional progress-code service is provided by a small Cloudflare Worker + Workers KV and is off by default. Without configuration, everything works locally.

- Hosting: deployable to Cloudflare Pages; this repository does not claim that a deployment already exists.
- Progress service: `worker/`, deployed separately.
- License: MIT.

### 2. Nonprofit notice

This is a personally maintained, free learning tool:

- No training or tutoring services are offered; no courses, materials, certificates, or memberships are sold.
- No ads, no third-party analytics, no profiling.
- Not affiliated with any school, institution, or exam; it does not replace classroom learning or textbooks.

### 3. Privacy

- **Progress is stored locally by default** in `localStorage` under `kh-learn-lab.progress.v1`, containing only course IDs, question IDs, and completion flags.
- **Optional anonymous progress code**: when enabled, a random 12-character base62 code is generated. The cloud stores the same progress JSON only, keyed by that code.
- **No identity data**: no sign-up or login; no name, age, school, class, email, or phone is collected; no cross-site tracking identifiers; no visitor identity is recorded.
- The cloud service sets no cookies. The frontend uses `credentials: 'omit'` and sends no credentials.
- Two additional local keys are used: `kh-learn-lab.sync.v1` (backup switch, code, and last status) and `kh-learn-lab.lang` (language preference). Neither contains identity data.
- **Legacy migration**: on first read, the old `learn-lab.progress.v1`, `learn-lab.sync.v1`, and `learn-lab.lang` keys are migrated once to the new keys. The old keys are kept as a fallback but are no longer written; the new keys are authoritative.
- **Progress codes are case-sensitive.** `Ab3dE9gH1jK2` and `ab3de9gh1jk2` are different records. Copy and paste the code instead of retyping it.
- **Deletion and retention**: turning cloud backup off stops future uploads but does not delete the cloud record. Generating a new code does not delete the old record. There is no delete endpoint and no automatic expiry. To delete data, remove the corresponding key in the Cloudflare KV dashboard, or delete the namespace. Deployers may configure their own retention policy at the KV layer.
- **Third-party network request**: Python exercises load a pinned Pyodide build (`0.26.4`) from jsDelivr on first use. The CDN receives ordinary request metadata such as IP address and User-Agent, but your code is not uploaded. Computer Organization pages do not depend on this CDN.

### 4. Disclaimer

The tool and its content are provided “as is”, without any express or implied warranty of correctness, completeness, or availability. Exercises, sample code, and explanations may contain errors or become outdated; rely on authoritative sources and your own local results. You are responsible for any consequences of using or being unable to use the tool. The optional progress service depends on third-party infrastructure and may be interrupted, delayed, or lose data; keep your own backup of anything important.

### 5. Features and course maps

- All 18 HTML pages support Chinese/English switching; the preference is stored in `kh-learn-lab.lang` and defaults to Chinese.
- Every lesson has a hands-on area and a short check (“correct / not quite” plus one direction hint).
- Local progress is saved automatically; an optional code restores it on another device.
- Mobile breakpoint: 720px. Buttons and inputs are at least 44px tall; code editors use at least 16px text.
- `prefers-reduced-motion` is respected: content is shown without motion.

#### Computer Organization (`co`)

| Lesson | Topic | Practice | File |
| --- | --- | --- | --- |
| 1 | Bits, Bases, and Width | Convert between binary, decimal, and hexadecimal; judge width | `courses/co/lessons/01-binary-hex.html` |
| 2 | Logic Gates and Combinational Circuits | AND/OR/NOT/XOR and truth tables | `courses/co/lessons/02-logic-gates.html` |
| 3 | Adders and the ALU | 4-bit addition, carry, and overflow | `courses/co/lessons/03-adder-alu.html` |
| 4 | The CPU Instruction Cycle | Fetch, decode, execute; PC and IR | `courses/co/lessons/04-cpu-cycle.html` |
| 5 | The Memory Hierarchy | Hit rate and average access cost | `courses/co/lessons/05-memory-hierarchy.html` |
| 6 | From Instructions to Programs and Performance | Instruction sequences and execution-time estimates | `courses/co/lessons/06-program-performance.html` |
| 7 | Capstone: A Mini CPU | Step through a toy instruction program | `courses/co/lessons/07-mini-cpu.html` |

#### Python Basics (`python`)

| Lesson | Topic | Practice | File |
| --- | --- | --- | --- |
| 1 | Your first program | `print`, exact output, a small variable calculation | `courses/python/lessons/01-first-program.html` |
| 2 | Variables and types | Names, text vs numbers, type conversion | `courses/python/lessons/02-variables-types.html` |
| 3 | Conditions and loops | Branching and running totals | `courses/python/lessons/03-conditions-loops.html` |
| 4 | Functions and decomposition | Parameters, return values, splitting logic | `courses/python/lessons/04-functions.html` |
| 5 | Lists and dictionaries | Summarizing numbers and counting words | `courses/python/lessons/05-lists-dicts.html` |
| 6 | Errors and tests | Safe conversion and using tests to locate bugs | `courses/python/lessons/06-errors-tests.html` |
| 7 | Modules and a small project | Split functions, write tests, finish a word counter | `courses/python/lessons/07-modules-project.html` |

Question IDs are defined by course modules and stay stable and globally unique. Restoring progress uses question IDs and completion flags, not display text.

### 6. File tree and roles

```text
kh-learn-lab/
├── index.html                        Home: course entry points, nonprofit notice, progress panel
├── about.html                        Project notes: local storage, anonymous codes, privacy, disclaimers
├── README.md                         This file (Chinese + English)
├── LICENSE                           Official MIT text in English (authoritative)
├── LICENSE.zh-CN.md                  Chinese reference translation (for reference only)
├── .gitignore                        Ignores dependencies, Wrangler state, secrets, logs, zips, test artifacts
├── assets/
│   └── style.css                     Shared styles: tokens, components, 720px responsive, motion fallback
├── engine/
│   ├── storage.js                    Local progress: localStorage shape, setDone, subscriptions, merge
│   ├── progress-sync.js              Codes: generate/validate/copy/restore/toggle/debounced upload
│   ├── i18n.js                       Chinese/English switch: kh-learn-lab.lang, html.lang, buttons, events
│   ├── visuals.js                    Canvas particles, pointer parallax, IntersectionObserver reveals
│   ├── judge.js                      Text/choice checks and “correct / not quite + one hint” feedback
│   ├── sandbox.js                    Main-thread Python sandbox: Worker, timeouts, output clipping
│   └── pyodide-worker.js             Pyodide 0.26.4 loaded and executed inside a Worker
├── courses/
│   ├── co/
│   │   ├── index.html                Computer Organization home and course map
│   │   └── lessons/
│   │       ├── 01-binary-hex.html    Lesson 1: bits, bases, and width
│   │       ├── 02-logic-gates.html   Lesson 2: logic gates and combinational circuits
│   │       ├── 03-adder-alu.html     Lesson 3: adders and the ALU
│   │       ├── 04-cpu-cycle.html     Lesson 4: the CPU instruction cycle
│   │       ├── 05-memory-hierarchy.html Lesson 5: the memory hierarchy
│   │       ├── 06-program-performance.html Lesson 6: instructions, programs, performance
│   │       └── 07-mini-cpu.html      Lesson 7: capstone mini CPU
│   └── python/
│       ├── index.html                Python home and course map
│       ├── lesson-runtime.js         Shared lesson logic: run, check, progress, i18n
│       └── lessons/
│           ├── 01-first-program.html Lesson 1: your first program
│           ├── 02-variables-types.html Lesson 2: variables and types
│           ├── 03-conditions-loops.html Lesson 3: conditions and loops
│           ├── 04-functions.html     Lesson 4: functions and decomposition
│           ├── 05-lists-dicts.html   Lesson 5: lists and dictionaries
│           ├── 06-errors-tests.html  Lesson 6: errors and tests
│           └── 07-modules-project.html Lesson 7: modules and a small project
└── worker/
    ├── src/index.js                  Progress service: GET/POST /progress/:code, CORS, validation, KV
    └── wrangler.toml                 Worker config: name/main/compatibility_date/KV placeholder
```

Course pages and the modules under `courses/`, plus `engine/judge.js`, `engine/sandbox.js`, `engine/pyodide-worker.js`, and `courses/python/lesson-runtime.js`, are maintained by the course modules; the home page links to them using the agreed paths.

### 7. Run locally

The pages use ES Modules, so **do not open the HTML files directly** (`file://` blocks module loading). Use any static server:

```bash
# Option 1: Python
python3 -m http.server 8080

# Option 2: Node
npx serve .
```

Then open:

- `http://127.0.0.1:8080/index.html`
- `http://127.0.0.1:8080/about.html`
- `http://127.0.0.1:8080/courses/co/index.html`
- `http://127.0.0.1:8080/courses/python/index.html`

By default, the `kh-learn-lab-api` meta in `index.html` is empty, so the site runs in **local-only mode**: the progress panel says cloud backup is not configured, the switch is disabled, and progress stays in `localStorage`.

> Python exercises need network access on first use to load Pyodide. After that, whether they work offline depends on the browser cache.

### 8. Progress, codes, and merge strategy

#### Local data

```json
{
  "version": 1,
  "courses": {
    "co": { "co-binary-1": true },
    "python": { "py-01-ex1": true }
  }
}
```

- Only question IDs and completion flags are stored. Non-`true` values, empty courses, and extra fields are discarded on read.
- `engine/storage.js` exports `loadProgress`, `saveProgress`, `isDone`, `setDone`, `onProgressChange`, and `mergeProgress`, with silent fallbacks for corrupted JSON, private mode, and write failures.

#### Codes

- 12 characters of base62 (`[0-9A-Za-z]`, about `62^12` combinations).
- Modern browsers use `crypto.getRandomValues` with rejection sampling to avoid modulo bias. Very old environments may fall back to weak randomness; do not rely on cloud backup there.
- **Case-sensitive**: keep the exact case; copying and pasting is safer than retyping.
- A code is the key to one record: anyone who has it can read and write that record. Do not share it publicly.

#### Merge strategy

Local and cloud records are merged as a **union of completion flags**. `true` wins; a completed item is never rolled back:

1. Enable cloud backup: GET the cloud record, merge it with local progress, save locally, then POST the merged result.
2. Restore by code: GET, merge, save locally, then push back so the other device does not lose progress either.
3. After that, each local change is uploaded after roughly 900ms of debounce. Network failures only update status; local data is untouched.
4. Turning backup off stops future automatic uploads; local progress and the code remain. A request already in flight may still finish one write.

#### Configuring the cloud URL

Use either:

1. The meta tag in `index.html` (recommended):

```html
<meta name="kh-learn-lab-api" content="https://kh-learn-lab-progress.<your-subdomain>.workers.dev" />
```

2. The constant at the top of `engine/progress-sync.js`:

```js
export const DEFAULT_API_URL = '';
```

If both are empty, the site degrades to local-only mode without errors or blocking.

### 9. Local verification

#### 1. Static pages

```bash
python3 -m http.server 8080
# In another terminal
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:8080/index.html
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:8080/about.html
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:8080/engine/storage.js
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:8080/courses/co/index.html
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:8080/courses/python/index.html
```

Check: both course entry points, progress panel, language switch, no horizontal scrolling at ≤720px, controls at least 44px tall, and no console errors.

#### 2. Local progress

In the browser console:

```js
const s = await import('/engine/storage.js');
s.setDone('co', 'co-binary-1', true);
s.loadProgress();
location.reload();          // the record survives a refresh
```

#### 3. Codes without a backend

```js
const p = await import('/engine/progress-sync.js');
p.isValidProgressCode('Ab3dE9gH1jK2');   // true
p.generateProgressCode();                 // 12-character base62
p.getSyncState();                         // { enabled:false, code:'', configured:false, ... }
```

Without a cloud URL, `enableSync()` returns `{ ok:false, reason:'not_configured' }` and local progress is unchanged.

#### 4. Worker with local KV

```bash
cd worker
npx wrangler dev            # http://127.0.0.1:8787 by default, local KV
```

```bash
curl -i -X OPTIONS http://127.0.0.1:8787/progress/Ab3dE9gH1jK2
curl -i http://127.0.0.1:8787/progress/Ab3dE9gH1jK2            # 404 not_found
curl -i -X POST http://127.0.0.1:8787/progress/Ab3dE9gH1jK2 \
  -H 'Content-Type: application/json' \
  -d '{"progress":{"version":1,"courses":{"co":{"co-binary-1":true}}}}'
curl -i http://127.0.0.1:8787/progress/Ab3dE9gH1jK2            # 200, same progress
```

#### 5. End to end (optional)

Point `kh-learn-lab-api` at the local Worker, open the home page, enable cloud backup, copy the code, then open another browser profile or a private window and restore it. Local and cloud progress should merge as a union.

### 10. Cloudflare Pages deployment

No build command is needed; the repository root is the site root.

#### Option 1: Connect a Git repository (recommended)

1. Push the repository to GitHub (public, MIT).
2. Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**, and select the repository.
3. Build settings:
   - Framework preset: `None`
   - Build command: leave empty
   - Build output directory: `.` (or leave it empty; do not use `dist`)
4. Save and deploy. Later pushes redeploy automatically.
5. After deployment, check:
   - `https://<project>.pages.dev/index.html` and `/about.html` load;
   - course links open `courses/co/index.html` and `courses/python/index.html`;
   - language switching, the progress panel, and mobile layout work with no console errors.

#### Option 2: Direct upload

```bash
# Make sure .wrangler/, node_modules/, test scripts, screenshots, and zips are absent
npx wrangler pages deploy . --project-name kh-learn-lab
```

Do not upload `node_modules/`, `.wrangler/`, local test scripts, screenshots, or archives.

#### Custom domain (optional)

Pages project → **Custom domains** → add a domain and follow the DNS instructions.

### 11. Workers + KV deployment

Run these commands in `worker/`.

#### 1. Log in and create KV

```bash
cd worker
npx wrangler login
npx wrangler kv namespace create PROGRESS_KV
```

The output contains an `id` (and possibly a `preview_id`). Production uses `id`.

#### 2. Fill in the binding

Put the `id` into `worker/wrangler.toml`; keep the binding name `PROGRESS_KV`:

```toml
[[kv_namespaces]]
binding = "PROGRESS_KV"
id = "your-namespace-id"
```

The existing `00000000000000000000000000000000` is a placeholder for local `wrangler dev`; replace it before deploying.

#### 3. Deploy

```bash
npx wrangler deploy
```

The output includes a Worker URL such as `https://kh-learn-lab-progress.<subdomain>.workers.dev`.

#### 4. Connect the frontend

Put that URL into `index.html`:

```html
<meta name="kh-learn-lab-api" content="https://kh-learn-lab-progress.<subdomain>.workers.dev" />
```

Commit and let Pages redeploy; until then the site remains local-only.

#### 5. Production self-check

```bash
BASE=https://kh-learn-lab-progress.<subdomain>.workers.dev
CODE=Ab3dE9gH1jK2

curl -i -X OPTIONS "$BASE/progress/$CODE"          # 204 + CORS
curl -i "$BASE/progress/$CODE"                     # 404 {"error":"not_found"}
curl -i -X POST "$BASE/progress/$CODE" \
  -H 'Content-Type: application/json' \
  -d '{"progress":{"version":1,"courses":{"co":{"co-binary-1":true}}}}'
curl -i "$BASE/progress/$CODE"                     # 200, progress/code/updatedAt
```

> This project writes no secrets or tokens; `wrangler.toml` contains no account information. Deployment and binding must be done in your own Cloudflare account.

### 12. API

#### `GET /progress/:code`

- 200:

```json
{
  "code": "Ab3dE9gH1jK2",
  "progress": { "version": 1, "courses": { "co": { "co-binary-1": true } } },
  "updatedAt": 1700000000000
}
```

- 404: `{"error":"not_found"}`

#### `POST /progress/:code`

Request:

```json
{ "progress": { "version": 1, "courses": { "co": { "co-binary-1": true } } } }
```

- 200: `{"ok":true,"updatedAt":1700000000000}`

#### `OPTIONS /progress/:code`

- 204, no body, with CORS headers.

#### CORS

Every response includes:

```text
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, POST, OPTIONS
Access-Control-Allow-Headers: Content-Type
Access-Control-Max-Age: 86400
```

The API uses no cookies or credentials; the frontend sends `credentials: 'omit'`.

#### Errors and limits

| Status | Error | Meaning |
| --- | --- | --- |
| 400 | `invalid_code` | The code is not 12 base62 characters |
| 400 | `invalid_json` | The body is not valid JSON |
| 400 | `empty_body` | The body is empty |
| 400 | `invalid_body` | The body could not be read |
| 400 | `invalid_progress` | Not `{progress:{version:1,courses:{...}}}`, or a flag is not boolean |
| 404 | `not_found` | No record, or path mismatch |
| 405 | `method_not_allowed` | Only GET / POST / OPTIONS are supported |
| 413 | `payload_too_large` | The body exceeds 8192 bytes |
| 500 | `kv_not_configured` | `PROGRESS_KV` is not bound |
| 500 | `storage_error` | KV read or write failed |
| 500 | `internal_error` | Unexpected server error (JSON + CORS) |

- The body limit is 8192 bytes. The server reads the stream incrementally and stops as soon as the limit is exceeded.
- The server also limits 24 courses, 1200 question records, and key lengths of 64.
- Fields outside progress (for example a name or email) are discarded before writing; empty course objects are removed.
- KV binding: `PROGRESS_KV`; the KV key is the progress code itself.
- There is no identity verification, and no identity data is logged or returned.

### 13. Security, privacy, and limits

- **A code is a credential**: 12 base62 characters are infeasible to enumerate (about 3.2×10²¹), but anyone with the code can read and write the record. Treat it like a password.
- **No accounts, no authentication**: a deliberate trade-off for an anonymous nonprofit tool. Do not store anything sensitive.
- **KV is eventually consistent**: concurrent writes are last-write-wins. Union merging prevents rollbacks but cannot order simultaneous edits.
- **Codes may appear in logs**: the code is part of the URL path, so Cloudflare access logs may record the full path. Do not enable full-URL Logpush, or treat codes as sensitive.
- **No rate limiting**: add Cloudflare Rate limiting or WAF rules for the Worker route if needed. The Worker itself does not rate-limit or show captchas.
- **Third-party infrastructure**: Cloudflare availability and logging follow its terms; Python depends on jsDelivr; this project does not record visitor identity.
- **Local data is fragile**: clearing storage, switching browsers, or using private mode loses local progress; without the code it cannot be recovered.
- **No guarantee of correctness**: see the disclaimer above.

### 14. Third-party components and licenses

- **Pyodide 0.26.4**: the in-browser Python runtime, loaded from jsDelivr. It is MPL-2.0 (refer to the official Pyodide LICENSE).
- **jsDelivr**: CDN distribution under its own terms. The page requests Pyodide static assets only; user code is not uploaded.
- **This project**: apart from the runtime above, page code, styles, exercises, examples, and graphics are original or use clearly reusable material. No unauthorized images, fonts, or textbook exercises are included.
- **Fonts and images**: system font stack only; no external fonts; the home, about, and Python pages use an inline SVG favicon; CO pages do not set one yet (browsers may request the default `/favicon.ico`; this does not affect functionality); background textures and glows are CSS gradients.

### 15. Visual reference

The visual direction references the interface language of **KH-Work** (also written KH Work): dark surfaces, drifting glows, wide-tracked monospace labels, very light large headings, glass panels, and radial masks.

KH-Work is a style reference only. This project **does not copy any of its code, images, fonts, or brand assets**; the interface is rebuilt with this project's own CSS variables and native Canvas. All exercises, examples, graphics, and copy in this repository are original or use clearly reusable material. If any third-party asset is used later, obtain permission and document its source and license here.

### 16. Compliance checklist

- [x] No sign-up, payment, ads, or third-party analytics.
- [x] No name, age, school, email, or phone is collected; progress contains only question IDs and completion flags.
- [x] No K12 subject content; copy avoids tutoring, score-boosting, or teacher-replacement claims.
- [x] Exercises, examples, and copy are original or use clearly reusable material; no external fonts or images; the home, about, and Python pages use an inline SVG favicon (CO pages are pending).
- [x] Home and about pages include nonprofit, privacy, and disclaimer notices.
- [x] The project states that it offers no training service and does not replace classrooms or textbooks.
- [x] Cloud backup is off by default and enabled by the user; local progress remains after it is turned off.
- [x] Without a cloud URL, the site does not depend on a backend except for the first Pyodide load.
- [x] Body size, code format, and progress JSON are validated server-side.
- [x] MIT License; no secrets, tokens, or account information.
- [x] The pages do not claim a deployment; verify deployment in the Cloudflare dashboard.
- [x] All 18 HTML pages support Chinese/English switching.

### 17. GitHub upload steps

Run these yourself; this project does not push for you.

```bash
# 1. Go to the project root (kh-learn-lab/, not worker/)
cd /path/to/kh-learn-lab

# If it is already pushed, clone it elsewhere:
# git clone https://github.com/JohnLee-AST/kh-learn-lab.git

# 2. Initialize (Git 2.28+ supports -b; older versions: git init && git branch -M main)
git init -b main

# 3. Set identity if needed
git config user.name "Your Name"
git config user.email "you@example.com"

# 4. Stage and inspect
git add .
git status --short
git diff --cached --stat

# 5. Scan before upload: caches, secrets, zips, screenshots
find . -name '.wrangler' -o -name 'node_modules' -o -name '.dev.vars' \
  -o -name '.env' -o -name '.env.*' -o -name '*.zip' -o -name '*.log'
git grep -nIE 'sk-[A-Za-z0-9]{16,}|ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}' -- . || true

# 6. First commit
git commit -m "chore: initial KH Learn-Lab release"

# 7. Create an empty Public repository on GitHub (do not add README/License/.gitignore)
git remote add origin git@github.com:JohnLee-AST/kh-learn-lab.git
# or HTTPS: git remote add origin https://github.com/JohnLee-AST/kh-learn-lab.git

# 8. Push
git branch -M main
git push -u origin main
```

- Never commit credentials created by `wrangler login`.
- Keep the placeholder KV id in `wrangler.toml`; fill the real id when deploying (it is environment configuration, not a secret).
- The `kh-learn-lab-api` meta can stay empty in the repository; fill it after deploying the Worker and redeploy Pages.
- After pushing, confirm the repository is Public and MIT is detected. Do not enable GitHub Pages; this project uses Cloudflare Pages.

### 18. Future extensions

```text
courses/
├── c/            # C exercises (reuse judge.js text checks)
├── cpp/          # C++ exercises (extend sandbox if needed)
└── agent/        # Agent / tool-calling demos (frontend simulation or external API)
```

- **C / C++**: with no build step, start with code reading, output prediction, and multiple-choice checks. Running a compiler in the browser needs a WASM toolchain and is a separate evaluation.
- **Agent**: a frontend state machine can demonstrate “choose a tool → call → observe → next step” without real keys. If a model API is added, users must supply their own key and the data flow must be disclosed.
- **Progress**: add a course ID and stable question IDs under `courses` to reuse local progress, codes, and merging.
- **Styles**: reuse `assets/style.css` and existing classes; prefer existing tokens over new UI libraries.

### 19. License

[MIT](./LICENSE). The English text in LICENSE controls; a Chinese reference translation is available in [LICENSE.zh-CN.md](./LICENSE.zh-CN.md) for reference only.
