import './App.css'

function App() {
  const versions = {
    node: window.versions?.node(),
    chrome: window.versions?.chrome(),
    electron: window.versions?.electron(),
  }

  return (
    <div className="container">
      <h1 className="hero-title">ElectronApp</h1>
      <p className="hero-subtitle">High-performance React + TypeScript Desktop Application</p>
      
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
