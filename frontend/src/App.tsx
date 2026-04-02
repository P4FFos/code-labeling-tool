import { useState, useEffect } from 'react'
import './App.css'
import RepositoryInput from './components/RepositoryInput'
import FileExplorer from './components/FileExplorer'
import CodeViewer from './components/CodeViewer'
import LabelInfo from './components/DetailedLabelInfo'
import Header from './components/Header'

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
  // State for labels
  const [labels, setLabels] = useState<any[]>([])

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

  // Create mock labels
  const handleLabelCreation = () => {
    const mockLabels = [
      { label: "Label 1", description: "description 1", startLine: 1, endLine: 7 },
      { label: "Label 2", description: "description 2", startLine: 8, endLine: 11 },
      { label: "Label 3", description: "description 3", startLine: 12, endLine: 27 }
    ]
    setLabels(mockLabels)
  }
  const handleSegmentLabelCreation = () => {
    if (selectedLines.length === 0) {
      alert('Please select lines first')
      return
    }

    // Check if lines are consecutive
    const sortedLines = [...selectedLines].sort((a, b) => a - b)
    for (let i = 1; i < sortedLines.length; i++) {
      if (sortedLines[i] !== sortedLines[i - 1] + 1) {
        alert('Please select consecutive lines only')
        return
      }
    }

    const startLine = Math.min(...selectedLines)
    const endLine = Math.max(...selectedLines)

    // Check for overlapping labels
    const hasOverlap = labels.some(label => {
      return (startLine >= label.startLine && startLine <= label.endLine) ||
             (endLine >= label.startLine && endLine <= label.endLine) ||
             (startLine <= label.startLine && endLine >= label.endLine)
    })

    if (hasOverlap) {
      alert('The selected segment overlaps with an existing label')
      return
    }

    const newLabel = {
      label: "Segment Label",
      description: "Mock description for selected segment",
      startLine,
      endLine,
      isSegment: true
    }
    setLabels([...labels, newLabel])
    handleDeselectAll()
  }

  const handleDeselectAll = () => {
    setSelectedLines([])
    setLastClickedLine(null)
  }
  // Render repository input form if no repository is loaded
  if (!repositoryId) {
    return <RepositoryInput onSubmit={handleSubmit} loading={loading} repoUrl={repoUrl} setRepoUrl={setRepoUrl} />
  }

  // Render main workspace with file explorer, code viewer, and label panel
  return ( 
    <div className="app-container">
      <Header repoName={repoName} setRepositoryId={setRepositoryId} />
      <div className="workspace">
        <FileExplorer files={files} selectedFile={selectedFile} loadFile={loadFile} />
        <CodeViewer selectedFile={selectedFile} selectedLines={selectedLines} handleLineClick={handleLineClick} handleLabelCreation={handleLabelCreation} handleSegmentLabelCreation={handleSegmentLabelCreation} handleDeselectAll={handleDeselectAll} labels={labels} />
        <LabelInfo selectedLines={selectedLines} />
      </div>
    </div>
  )
}

export default App
