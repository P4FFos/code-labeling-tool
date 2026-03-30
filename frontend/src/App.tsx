import { useState, useEffect } from 'react'
import './App.css'

// Main application component for the code labeling tool
function App() {
  // State for repository URL input
  const [repoUrl, setRepoUrl] = useState('')
  // State for the parsed repository ID
  const [repositoryId, setRepositoryId] = useState('')
  // State for the repository name
  const [repoName, setRepoName] = useState('')
  // State for the list of files in the repository
  const [files, setFiles] = useState<any[]>([])
  // State for the currently selected file
  const [selectedFile, setSelectedFile] = useState<any>(null)
  // State for loading indicator
  const [loading, setLoading] = useState(false)
  // State for selected line numbers
  const [selectedLines, setSelectedLines] = useState<number[]>([])
  // State for selective lines
  const [lastClickedLine, setLastClickedLine] = useState<number | null>(null)

  const handleLineClick = (lineNumber: number, event: React.MouseEvent) => {
    if (event.shiftKey && lastClickedLine !== null) {
      // Select range
      const start = Math.min(lastClickedLine, lineNumber)
      const end = Math.max(lastClickedLine, lineNumber)
      const range = Array.from({ length: end - start + 1 }, (_, i) => start + i)
      setSelectedLines(range)
    } else {
      // Single line toggle
      setSelectedLines(prev =>
        prev.includes(lineNumber)
          ? prev.filter(num => num !== lineNumber)
          : [...prev, lineNumber]
      )
    }
    setLastClickedLine(lineNumber)
  }
  // Handle form submission to parse repository
  const handleSubmit = async (e: any) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Send repository URL to backend for parsing
      const res = await fetch('http://localhost:3000/api/repository-parsing/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: repoUrl }),
      })
      const data = await res.json()
      setRepoName(data.name)
      setRepositoryId(data.repositoryId)
    } catch (err) {
      alert('Failed to load repository')
    }
    setLoading(false)
  }

  // Fetch files when repository ID is set
  useEffect(() => {
    if (repositoryId) {
      fetch(`http://localhost:3000/api/repository-parsing/${repositoryId}/files`)
        .then(res => res.json())
        .then(data => setFiles(data))
    }
  }, [repositoryId])

  // Load file content when a file is selected
  const loadFile = async (fileId: string) => {
    const res = await fetch(`http://localhost:3000/api/repository-parsing/files/${fileId}`)
    const data = await res.json()
    setSelectedFile(data)
  }

  // Render repository input form if no repository is loaded
  if (!repositoryId) {
    return (
      <div className="repo-input-container">
        <h1>Code Labeling Tool</h1>
        <form onSubmit={handleSubmit}>
          <input
            id="repoUrl"
            type="url"
            value={repoUrl}
            onChange={(e) => setRepoUrl(e.target.value)}
            placeholder="https://github.com/username/repository"
            required
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Loading...' : 'Load Repository'}
          </button>
        </form>
      </div>
    )
  }

  // Render main workspace with file explorer, code viewer, and label panel
  return (
    <div className="app-container">
      {/* Header with repository name and change repository button */}
      <header className="app-header">
        <h2>{repoName}</h2>
        <button onClick={() => setRepositoryId('')}>Change Repository</button>
      </header>

      <div className="workspace">
        {/* Left sidebar: File explorer */}
        <aside className="file-explorer">
          <h3>Files</h3>
          <ul>
            {files.map((file) => (
              <li
                key={file.id}
                onClick={() => loadFile(file.id)}
                className={selectedFile?.id === file.id ? 'active' : ''}
              >
                {file.path}
              </li>
            ))}
          </ul>
        </aside>

        {/* Center: Code viewer */}
        <main className="code-viewer">
          <div className="code-header">
            <span>{selectedFile?.filename || 'Select a file'}</span>
            {selectedFile && <button>Analyze</button>}
          </div>
          <div className="code-content">
            {selectedFile ? (
              <div className="code-lines">
                {selectedFile.content.split('\n').map((line: string, index: number) => (
                  <div
                    key={index}
                    className={`code-line ${selectedLines.includes(index + 1) ? 'selected' : ''}`}
                    onClick={(e) => handleLineClick(index + 1, e)}
                  >
                    <span className="line-number">{index + 1}</span>
                    <span className="line-content">{line}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p>Select a file to view its content</p>
            )}
          </div>
        </main>

        {/* Right sidebar: Label panel */}
        <aside className="label-panel">
          <h3>Labels</h3>
          <p>Label details here</p>
        </aside>
      </div>
    </div>
  )
}

export default App
