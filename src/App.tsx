import { useState } from 'react'
import './App.css'
import { ModuleGenerator } from './module-generator/ModuleGenerator'
import { ProductsPage } from './modules/product/pages/ProductsPage'

type Tab = 'home' | 'generator' | 'product'

function App() {
  const [tab, setTab] = useState<Tab>('home')

  return (
    <div className="app-root">
      <nav className="app-nav">
        <div className="app-nav-title">业务模块生成器</div>
        <div className="app-nav-tabs">
          <button
            className={`tab-btn ${tab === 'home' ? 'active' : ''}`}
            onClick={() => setTab('home')}
          >
            首页
          </button>
          <button
            className={`tab-btn ${tab === 'generator' ? 'active' : ''}`}
            onClick={() => setTab('generator')}
          >
            模块生成器
          </button>
          <button
            className={`tab-btn ${tab === 'product' ? 'active' : ''}`}
            onClick={() => setTab('product')}
          >
            示例：商品管理
          </button>
        </div>
      </nav>

      <main className="app-main">
        {tab === 'home' && <HomePage />}
        {tab === 'generator' && <ModuleGenerator />}
        {tab === 'product' && <ProductsPage />}
      </main>
    </div>
  )
}

function HomePage() {
  const versions = {
    node: window.versions?.node(),
    chrome: window.versions?.chrome(),
    electron: window.versions?.electron(),
  }

  return (
    <div className="container">
      <h1 className="hero-title">业务模块生成器</h1>
      <p className="hero-subtitle">输入模块名和字段定义，自动生成 page + component + types + hooks + mock/service</p>

      <div className="features-grid">
        <div className="feature-card">
          <span className="feature-icon">📐</span>
          <h3>Types 定义</h3>
          <p>自动生成 TypeScript 接口、Create/Update 类型、分页查询类型</p>
        </div>
        <div className="feature-card">
          <span className="feature-icon">🪝</span>
          <h3>React Hooks</h3>
          <p>生成 useXXX 和 useXXXDetail Hook，内置 CRUD 逻辑</p>
        </div>
        <div className="feature-card">
          <span className="feature-icon">🔧</span>
          <h3>Mock Service</h3>
          <p>生成内存 Mock 数据和完整的服务层 CRUD API</p>
        </div>
        <div className="feature-card">
          <span className="feature-icon">🧩</span>
          <h3>组件</h3>
          <p>生成 Form 表单组件和 Table 表格组件，支持所有字段类型</p>
        </div>
        <div className="feature-card">
          <span className="feature-icon">📋</span>
          <h3>页面</h3>
          <p>生成完整的列表页，含新建/编辑/删除/分页功能</p>
        </div>
        <div className="feature-card">
          <span className="feature-icon">📦</span>
          <h3>一键下载</h3>
          <p>所有生成文件可打包为 ZIP 下载，解压即可使用</p>
        </div>
      </div>

      <div className="versions-grid">
        <div className="version-card">
          <span className="version-label">Node.js</span>
          <span className="version-value">v{versions.node}</span>
        </div>
        <div className="version-card">
          <span className="version-label">Chromium</span>
          <span className="version-value">v{versions.chrome}</span>
        </div>
        <div className="version-card">
          <span className="version-label">Electron</span>
          <span className="version-value">v{versions.electron}</span>
        </div>
      </div>
    </div>
  )
}

export default App
