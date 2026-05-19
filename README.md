# ElectronApp

这是一个基于 **Electron** + **Vite** + **React** + **TypeScript** 构建的现代化桌面应用程序，内置业务模块代码生成器。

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
- 🚀 **业务模块生成器**: 一键生成 page + component + types + hooks + mock/service 完整代码

## 目录结构

```
electron-app/
├── electron/              # Electron 主进程代码 (main.ts, preload.cts)
├── src/
│   ├── generator/         # 代码生成器
│   │   ├── types.ts       # 类型定义
│   │   ├── templates.ts   # 代码模板
│   │   ├── generator.ts   # 生成逻辑
│   │   ├── ModuleGenerator.tsx  # UI 组件
│   │   ├── Generator.css  # 样式
│   │   └── index.ts       # 入口
│   ├── App.tsx
│   └── main.tsx
├── dist/                  # React 构建产物
├── dist-electron/         # Electron 编译产物
├── release/               # 打包后的安装包 (macOS/Windows/Linux)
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

## 业务模块生成器使用说明

### 功能介绍

业务模块生成器可以根据输入的模块名和字段定义，自动生成完整的业务代码，包括：
- **Types**: TypeScript 类型定义（实体、请求、响应类型）
- **Service**: API 服务层封装
- **Mock**: Mock 数据服务（便于前端独立开发）
- **Hooks**: React Hooks 封装（列表、详情、增删改查操作）
- **Component**: 业务组件（列表展示 + 新增弹窗表单）
- **Page**: 页面组件 + 样式

### 使用步骤

1. 启动应用：`npm run dev`
2. 在左侧配置面板输入：
   - **模块名**: 驼峰命名，如 `user`、`product`、`userOrder`
   - **模块显示名**: 中文显示名，如 `用户`、`产品`、`用户订单`
3. 定义字段：
   - **字段名**: 英文标识符，如 `title`、`price`、`status`
   - **显示名**: 中文名称，如 `标题`、`价格`、`状态`
   - **类型**: 选择字段类型（string/number/boolean/date/array/object）
   - **必填**: 勾选表示该字段为必填项
   - 点击 `+ 添加字段` 增加更多字段，点击 `×` 删除字段
4. 点击 `生成代码` 按钮
5. 在右侧预览面板查看生成的代码：
   - 点击顶部标签切换不同文件
   - 点击 `复制` 复制单个文件代码
   - 点击 `下载` 下载单个文件
   - 点击 `复制全部` 一次性复制所有代码
   - 点击 `下载全部` 一次性下载所有文件

### 示例

**生成用户管理模块：**
- 模块名: `user`
- 模块显示名: `用户`
- 字段:
  - name (姓名, string, 必填)
  - email (邮箱, string, 必填)
  - age (年龄, number)
  - status (状态, boolean)

将生成以下文件：
```
src/
├── types/user.ts
├── services/user.ts
├── mock/user.ts
├── hooks/useUser.ts
├── components/UserList.tsx
└── pages/
    ├── UserPage.tsx
    └── user.css
```

### 生成代码结构说明

#### Types (`src/types/{moduleName}.ts`)
- `{ModuleName}`: 实体接口
- `Create{ModuleName}Request`: 创建请求接口
- `Update{ModuleName}Request`: 更新请求接口
- `{ModuleName}QueryParams`: 查询参数接口
- `{ModuleName}ListResponse`: 列表响应接口

#### Service (`src/services/{moduleName}.ts`)
封装 RESTful API 调用：
- `list()`: 获取列表
- `getById(id)`: 获取详情
- `create(data)`: 创建
- `update(data)`: 更新
- `delete(id)`: 删除

#### Mock (`src/mock/{moduleName}.ts`)
模拟后端接口，包含 3 条预置测试数据，支持增删改查。

#### Hooks (`src/hooks/use{ModuleName}.ts`)
- `use{ModuleName}List()`: 列表查询 Hook
- `use{ModuleName}Detail(id)`: 详情查询 Hook
- `use{ModuleName}Actions()`: 增删改操作 Hook

#### Component (`src/components/{ModuleName}List.tsx`)
- 数据表格展示
- 新增弹窗表单
- 查看/编辑/删除操作

#### Page (`src/pages/{ModuleName}Page.tsx`)
页面入口组件，引用 List 组件。

## 技术栈细节

- **构建工具**: Vite 7
- **前端框架**: React 19
- **语言**: TypeScript 5
- **Electron**: v40 (使用 ESM 模块规范)
- **包管理**: npm

## 常见问题

- **白屏问题**: 生产环境构建已修复路径引用 (`../../dist/index.html`)。
- **依赖安装**: 请确保 Node.js 版本满足要求（建议使用 Node.js 20+）。
- **生成代码使用**: 将生成的文件复制到对应目录，根据实际需求调整 API 接口和业务逻辑。
