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

项目内置了一个可视化的业务模块生成器，可根据模块名和字段定义自动生成完整的 CRUD 业务模块代码。

### 功能特性

输入一个模块名和字段定义，生成器会自动生成以下文件：

| 类型 | 说明 | 输出路径 |
|------|------|----------|
| **Types** | TypeScript 接口定义（Model、Create、Update、Query、Response） | `src/modules/{name}/types/{name}.ts` |
| **Mock** | 内存 Mock 数据（5 条示例数据） | `src/modules/{name}/mock/{name}.ts` |
| **Service** | 完整的 CRUD 服务层（list/getById/create/update/remove） | `src/modules/{name}/services/{name}.ts` |
| **Hooks** | React Hooks（use{Name}、use{Name}Detail） | `src/modules/{name}/hooks/{name}.ts` |
| **Form** | 表单组件（支持 string/number/boolean/enum/date 字段） | `src/modules/{name}/components/{name}/{name}Form.tsx` |
| **Table** | 表格组件 | `src/modules/{name}/components/{name}/{name}Table.tsx` |
| **Page** | 列表页面（含新建/编辑/删除/分页） | `src/modules/{name}/pages/{Names}Page.tsx` |

### 支持的字段类型

- `string` - 字符串（input text）
- `number` - 数字（input number）
- `boolean` - 布尔（checkbox）
- `date` - 日期（字符串格式）
- `enum` - 枚举（select 下拉，需提供枚举值）

每个字段可设置：
- **name** - 字段名（英文）
- **label** - 显示标签
- **type** - 字段类型
- **required** - 是否必填
- **enumValues** - 枚举值列表（仅 enum 类型）

### 使用步骤

1. 启动应用后，点击顶部导航栏的 **「模块生成器」**
2. 输入模块名（如 `product`、`order`）
3. 定义字段：点击 **「+ 添加字段」**，逐个填写字段名、标签、类型
4. 点击 **「生成模块代码」**
5. 在下方查看生成的文件列表，点击文件名可预览代码
6. 点击 **「下载 ZIP」** 将所有生成文件打包下载
7. 解压后将文件放入项目 `src/modules/{模块名}/` 目录即可使用

### 使用示例

以 `product`（商品）模块为例，定义以下字段：

| 字段名 | 标签 | 类型 | 必填 | 枚举值 |
|--------|------|------|------|--------|
| name | 商品名称 | string | ✅ | - |
| price | 价格 | number | ✅ | - |
| category | 分类 | enum | ✅ | electronics, clothing, food, other |
| inStock | 库存 | boolean | - | - |
| description | 描述 | string | - | - |

生成后可在顶部导航的 **「示例：商品管理」** 标签页中查看完整的运行效果。

### 生成的模块如何集成到项目

1. 将下载的文件解压到 `src/modules/{模块名}/` 目录
2. 在路由或导航中引入生成的 Page 组件：
   ```tsx
   import { ProductsPage } from '@/modules/product/pages/ProductsPage'
   ```
3. Page 组件已内置 CRUD 逻辑和 Mock 数据，开箱即用

### 目录结构

```
src/
├── module-generator/       # 模块生成器核心代码
│   ├── types.ts            # 生成器类型定义
│   ├── generator.ts        # 代码模板与生成逻辑
│   ├── downloader.ts       # ZIP 打包下载
│   ├── file-utils.ts       # 文件工具
│   ├── index.ts           # 对外导出
│   └── ModuleGenerator.tsx # 可视化生成器 UI
├── modules/               # 业务模块目录
│   └── product/           # 示例：商品模块
│       ├── types/         # 类型定义
│       ├── mock/          # Mock 数据
│       ├── services/      # 服务层
│       ├── hooks/         # React Hooks
│       ├── components/    # UI 组件
│       └── pages/         # 页面组件
└── App.tsx               # 应用入口（含导航）
```

## 常见问题

- **白屏问题**: 生产环境构建已修复路径引用 (`../../dist/index.html`)。
- **依赖安装**: 请确保 Node.js 版本满足要求（建议使用 Node.js 20+）。
