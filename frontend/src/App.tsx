import { useState } from 'react'
import './App.css'

function App() {
  const [repoUrl, setRepoUrl] = useState('')
  const [isRepoLoaded, setIsRepoLoaded] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setIsRepoLoaded(true)
  }

  if (!isRepoLoaded) {
    return (
      <div className="repo-input-container">
        <h1>Code Labeling Tool</h1>
        <form onSubmit={handleSubmit}>
          <input
            type="url"
            value={repoUrl}
            onChange={(e) => setRepoUrl(e.target.value)}
            placeholder="https://github.com/username/repository"
            required
          />
          <button type="submit">Load Repository</button>
        </form>
      </div>
    )
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h2>Repository</h2>
        <button onClick={() => setIsRepoLoaded(false)}>Change Repository</button>
      </header>

      <div className="workspace">
        <aside className="file-explorer">
          <h3>Files</h3>
          <ul>
            <li>file1.py</li>
            <li>file2.py</li>
          </ul>
        </aside>

        <main className="code-viewer">
          <div className="code-header">
            <span>filename.py</span>
            <button>Analyze</button>
          </div>
          <div className="code-content">
            Code content here
          </div>
        </main>

        <aside className="label-panel">
          <h3>Labels</h3>
          <p>Label details here</p>
        </aside>
      </div>
    </div>
  )
}

export default App
