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

## 常见问题

- **白屏问题**: 生产环境构建已修复路径引用 (`../../dist/index.html`)。
- **依赖安装**: 请确保 Node.js 版本满足要求（建议使用 Node.js 20+）。
