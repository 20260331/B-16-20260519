# 业务模块生成器开发

> **Workspace:** d:\code\trae\gsb\20260518\B-16-代码生成-1\TestM_2

---

## User
基于当前项目开发一个业务模块生成器，输入模块名和字段定义，自动生成 page + component + types + hooks + mock/service，并在文档中补上使用说明

## Assistant
我先来了解当前项目的结构和技术栈，然后再规划生成器的设计。

现在我对项目有了全面了解。这是一个 Electron + Vite + React 19 + TypeScript 项目，使用 `@/` 路径别名，支持 ESM，目前没有路由、UI 库或状态管理库。

我来规划业务模块生成器的设计方案：

现在开始设计并实现生成器。我决定将生成器做成一个 Node.js CLI 脚本，放在 `scripts/generate.ts` 中，使用纯字符串模板（无额外依赖），通过命令行交互输入模块名和字段定义。

先创建目录结构：

好，目录已创建。现在我来创建生成器的核心文件。由于项目使用纯 Node.js 且不想引入额外依赖，我将使用 `tsx` 来运行 TypeScript 脚本（项目已有 TypeScript 支持）。

让我先检查 `tsx` 是否可用，或者我们是否需要使用其他方式来运行：

Node.js v24 支持 `--experimental-strip-types` 原生运行 TypeScript。但为了最大兼容性和零依赖，我决定将生成器写成纯 JavaScript (`.mjs`) 脚本。这样可以 `node scripts/generate.mjs` 直接运行。

现在开始编写生成器脚本。我采用的设计思路：

1. **输入方式**：通过 JSON 配置文件 `modules/<name>.json` 定义模块名和字段，或通过 CLI 参数交互输入
2. **输出目录结构**：`src/modules/<ModuleName>/` 下包含 `types/`、`hooks/`、`components/`、`pages/`、`services/`、`mock/`
3. **模板渲染**：纯 JS 模板字符串，零依赖

让我开始编写：

现在更新 README.md 补充生成器使用说明：

现在运行生成器测试，用一个示例 `product` 模块来验证：

Node.js 原生不支持 `.mjs` 中的 TypeScript 类型注解。我需要将脚本改为纯 JavaScript（去掉类型注解）。让我修复这个问题：

我需要将 TypeScript 类型注解从 `.mjs` 文件中移除，因为 Node.js 原生执行时不支持 TS 语法。我还需要修复模板中的一些 bug（如 Table 组件中的 `${camel}` 应该是运行时变量而非模板变量）。

现在再次运行测试：

生成器运行成功！现在让我检查一下生成的文件质量，查看关键输出：

我发现 types 中有一个 bug：当用户定义的字段名也叫 `createdAt` 时，会和自动追加的 `createdAt: string` 重复。我需要修复这个逻辑——在生成 `Product` 接口时过滤掉用户定义的 `id`、`createdAt`、`updatedAt` 字段，因为它们会由系统自动添加。

现在还需要检查 hooks 中 import 路径是否正确。hooks 导入的是 `@/modules/${camel}/service` 而文件目录是 `services/index.ts`。让我修正一下：

import 路径 `@/modules/product/service` 对应的目录是 `services/`，但 import 路径是 `service` (没有s)。需要修正为 `services`：

现在删除之前生成的 product 模块，重新生成来验证修复：

输出可能被清除了，让我直接检查生成的文件：

Types 中的重复 `createdAt` 已修复，hooks 的 import 路径也已修正。让我再检查其余几个关键文件：

代码看起来很好！但我注意到 `createdAt` 字段被设为 `noform`，它应该仍然出现在表格中。让我检查一下 `noform` 标记的处理——当前逻辑中 `noform` 标记会同时让 `inTable` 也为 false，这是个 bug。让我修复：

问题在于 `noform` 标记同时影响了 `inTable`，`notable` 也同时影响了 `inForm`。这不对，应该独立控制：

现在重新生成 product 模块来验证修复效果，同时再增加一个 `generate` npm script 方便使用：

现在删除旧的 product 模块并重新生成：

现在一切看起来都正确了：

1. **Types**: `createdAt` 不再重复，自动字段 (`id`, `createdAt`, `updatedAt`) 被正确过滤
2. **Table**: `createdAt` 出现在表格中（因为 `noform` 不影响 `inTable`），且日期格式化正确
3. **Form**: `createdAt` 不出现在表单中（因为 `noform` 标记），其他字段都有对应的表单控件

让我也验证一下生成的 mock 和 page 文件：

我发现 mock 文件中有两个问题：

1. **Mock 数据中 `createdAt` 重复**：用户定义的 `createdAt` 字段（date 类型）生成了一个值，然后自动追加的 `createdAt` 又生成了一个值，导致 JavaScript 对象中有两个 `createdAt` key
2. **Mock 字段之间缺少逗号**：生成的字段行之间没有逗号

我需要修复 mock 生成逻辑，让自动字段也过滤掉用户已定义的同名字段：

需要修复两个问题：
1. Mock 中用户定义的 `createdAt`/`updatedAt`/`id` 应被过滤，避免和自动追加的重复
2. Mock 字段间需要逗号

好，现在重新生成 product 模块验证修复：

Mock 数据现在正确了：没有重复的 `createdAt`，字段间有逗号。让我再快速检查下 Table 组件是否正确处理了 `createdAt` 列（因为用户定义了 `createdAt:date:Created At:noform`，它应该出现在表格中）：

一切正常！`createdAt` 列出现在表格中（带有日期格式化 `.split('T')[0]`），且不出现在表单中。

现在让我检查全部生成的文件列表确认完整性：

全部 11 个文件生成完毕，结构完整。让我把测试用的 product 模块清理掉（因为这只是测试），然后更新 README 中的 npm script 用法：

现在更新 README 中的 npm script 用法：

所有任务完成！下面是业务模块生成器的完整总结：

---

## 业务模块生成器 — 开发完成

### 创建的文件

**核心脚本**：`scripts/generate.mjs` — 零依赖纯 Node.js CLI 工具

**配置**：`package.json` 中新增 `npm run generate` 脚本

**文档**：`README.md` 中补充了完整的生成器使用说明

### 生成器功能

输入模块名和字段定义，自动生成 11 个文件，覆盖完整的业务模块架构：

```
src/modules/<name>/
├── types/index.ts           # TypeScript 接口 (Entity, CreateParams, UpdateParams, ListParams, ListResult)
├── mock/index.ts            # Mock 数据生成器 (28 条随机数据, 支持 CRUD)
├── services/index.ts        # 服务层 (API 抽象, Mock/真实 API 一键切换)
├── hooks/index.ts           # React Hooks (useList, useDetail, useMutation)
├── components/
│   ├── <Name>Table.tsx      # 数据表格 (含布尔徽章、日期格式化)
│   ├── <Name>Table.css
│   ├── <Name>Form.tsx       # 表单 (根据字段类型自动选择控件)
│   └── <Name>Form.css
├── pages/
│   ├── <Name>Page.tsx       # 完整页面 (搜索+表格+分页+弹窗表单)
│   └── <Name>Page.css
└── index.ts                 # 统一导出
```

### 三种使用方式

1. **交互式**：`npm run generate`
2. **命令行参数**：`npm run generate -- --module product --fields "name:string:Name;price:number:Price"`
3. **JSON 配置文件**：`npm run generate -- --config modules/product.json`

### 支持的字段类型

`string`、`number`、`boolean`、`date`、`enum`、`text`、`email`、`url`、`phone` — 每种类型会自动映射到对应的 TypeScript 类型、表单控件和表格展示方式。

### 字段标记

- `optional` — 非必填字段
- `notable` — 不出现在表格列中
- `noform` — 不出现在表单中

### 关键设计决策

- **零外部依赖**：使用纯 JS 模板字符串，无需安装任何额外包
- **暗色主题 UI**：与项目现有的深色+玻璃拟态风格一致
- **Mock 优先**：内置完整 Mock 数据层，通过 `USE_MOCK` 开关可无缝切换到真实 API
- **自动字段去重**：用户定义的 `id`/`createdAt`/`updatedAt` 会自动与系统字段合并，不会重复

