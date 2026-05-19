# ElectronApp

这是一个基于 **Electron** + **Vite** + **React** + **TypeScript** 构建的现代化桌面应用程序。

## 项目特性

- ⚡️ **Vite 7**: 极速的开发服务器和构建工具。
- ⚛️ **React 19**: 最新的 React 版本，配合 TypeScript 提供完整的类型安全。
- 🖥 **Electron 40**: 跨平台桌面应用框架。
- 🎨 **现代化 UI**: 
    - 深色模式 (Dark Mode)
    - 渐变背景与文字特效
    - 玻璃拟态 (Glassmorphism) 卡片设计
    - 平滑的入场动画
- 🔧 **工程化配置**:
    - 预配置 `@` 路径别名
    - ESM (ECMAScript Modules) 全链路支持
    - 生产环境路径自动修正
    - 响应式布局优化 (Box-sizing reset)

## 目录结构

```
electron-app/
├── electron/        # Electron 主进程代码 (main.ts, preload.cts)
├── src/             # React 渲染进程代码
├── dist/            # React 构建产物
├── dist-electron/   # Electron 编译产物
├── release/         # 打包后的安装包 (macOS/Windows/Linux)
└── ...
```

## 快速开始

### 1. 安装依赖

在 `electron-app` 目录下运行：

```bash
npm install
```

### 2. 开发模式

同时启动 React 开发服务器和 Electron 应用，支持热更新 (HMR)：

```bash
npm run dev
```

### 3. 构建与打包

**仅构建 (不打包):**
构建生产环境版本（包含 TypeScript 检查、Vite 构建和 Electron 编译）：

```bash
npm run build
```

**打包应用 (生成安装包):**
构建并使用 `electron-builder` 生成对应平台的安装包（如 macOS `.dmg` 或 Windows `.exe`）：

```bash
npm run package
```
打包产物将位于 `release` 目录。

## 技术栈细节

- **构建工具**: Vite 7
- **前端框架**: React 19
- **语言**: TypeScript 5
- **Electron**: v40 (使用 ESM 模块规范)
- **包管理**: npm

## 业务模块生成器

项目内置了一个零依赖的业务模块代码生成器，可以根据模块名和字段定义自动生成完整的 page + component + types + hooks + mock/service 代码。

### 使用方式

生成器支持三种输入方式：

#### 方式一：交互式输入（推荐新手使用）

```bash
npm run generate
```

按照提示依次输入模块名和字段定义即可。

#### 方式二：命令行参数

```bash
npm run generate -- --module <模块名> --fields "<字段定义>"
```

字段定义使用分号 `;` 分隔，每个字段格式为 `字段名:类型:标签[:标记]`。

**示例：**

```bash
npm run generate -- --module product --fields "name:string:Name;price:number:Price;description:text:Description:optional;isActive:boolean:Active"
```

#### 方式三：JSON 配置文件

```bash
npm run generate -- --config modules/product.json
```

配置文件格式：

```json
{
  "module": "product",
  "fields": [
    { "name": "name", "type": "string", "label": "Name", "required": true },
    { "name": "price", "type": "number", "label": "Price", "required": true },
    { "name": "description", "type": "text", "label": "Description", "required": false },
    { "name": "isActive", "type": "boolean", "label": "Active", "required": true },
    { "name": "category", "type": "enum", "label": "Category" },
    { "name": "website", "type": "url", "label": "Website", "required": false, "inTable": false },
    { "name": "createdAt", "type": "date", "label": "Created At", "inForm": false }
  ]
}
```

### 支持的字段类型

| 类型 | TypeScript 类型 | 表单控件 | 表格展示 |
|------|----------------|---------|---------|
| `string` | `string` | `<input type="text">` | 文本 |
| `number` | `number` | `<input type="number">` | 文本 |
| `boolean` | `boolean` | `<select>` Yes/No | 彩色徽章 |
| `date` | `string` | `<input type="date">` | 格式化日期 |
| `enum` | `string` | `<select>` (active/inactive/pending) | 文本 |
| `text` | `string` | `<textarea>` | 文本 |
| `email` | `string` | `<input type="email">` | 文本 |
| `url` | `string` | `<input type="url">` | 文本 |
| `phone` | `string` | `<input type="tel">` | 文本 |

### 字段标记

| 标记 | 含义 |
|------|------|
| `optional` | 字段非必填 |
| `notable` | 字段不出现在表格列中 |
| `noform` | 字段不出现在表单中 |

在命令行参数中，标记写在第四段：`name:string:Name:optional`

在 JSON 配置中，使用布尔属性：`"required": false`、`"inTable": false`、`"inForm": false`

### 生成的目录结构

以 `product` 模块为例：

```
src/modules/product/
├── types/index.ts              # TypeScript 接口定义
│                                 Product, CreateProductParams, UpdateProductParams, ProductListParams, ProductListResult
├── mock/index.ts               # Mock 数据生成器
│                                 自动生成 28 条模拟数据，支持 CRUD 操作
├── services/index.ts           # 服务层 (API 抽象)
│                                 切换 USE_MOCK=true/false 可在 Mock 与真实 API 间切换
├── hooks/index.ts              # React Hooks
│                                 useProductList  - 列表数据获取、分页、搜索
│                                 useProductDetail - 详情数据获取
│                                 useProductMutation - 增删改操作
├── components/
│   ├── ProductTable.tsx         # 数据表格组件
│   ├── ProductTable.css
│   ├── ProductForm.tsx          # 表单组件 (新建/编辑共用)
│   └── ProductForm.css
├── pages/
│   ├── ProductPage.tsx          # 页面组件 (搜索+表格+分页+弹窗表单)
│   └── ProductPage.css
└── index.ts                    # 统一导出
```

### 在应用中使用

在 `App.tsx` 或路由配置中引入生成的页面：

```tsx
import { ProductPage } from '@/modules/product'

function App() {
  return <ProductPage />
}
```

单独使用 hooks：

```tsx
import { useProductList, useProductMutation } from '@/modules/product'

function MyComponent() {
  const { list, total, loading, updateParams, refresh } = useProductList()
  const { create, remove } = useProductMutation()
  // ...
}
```

单独使用类型：

```tsx
import type { Product, CreateProductParams } from '@/modules/product'
```

### 切换到真实 API

编辑 `src/modules/<name>/services/index.ts`，将 `USE_MOCK` 改为 `false`，并实现对应的 API 请求逻辑：

```ts
const USE_MOCK = false

async function request<T>(fn: () => Promise<T>): Promise<T> {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 300))
    return fn()
  }
  // 在这里实现真实的 API 调用
  // const response = await fetch('/api/products')
  // return response.json()
}
```

## 常见问题

- **白屏问题**: 生产环境构建已修复路径引用 (`../../dist/index.html`)。
- **依赖安装**: 请确保 Node.js 版本满足要求（建议使用 Node.js 20+）。
