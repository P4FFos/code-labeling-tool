import { useState, useEffect } from 'react'
import './App.css'
import RepositoryInput from './components/RepositoryInput'
import FileExplorer from './components/FileExplorer'
import CodeViewer from './components/CodeViewer'
import LabelInfo from './components/DetailedLabelInfo'
import Header from './components/Header'
import ManualLabelModal from './components/ManualLabelCreation'
import LoginPage from './components/LoginPage'

type UserRepository = {
  id: string
  name: string
  url: string
  createdAt: string
}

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
  // State for whole file analysis loading indicator
  const [loadingWholeFile, setLoadingWholeFile] = useState(false)
  // State for segment file analysis loading indicator
  const [loadingSegmentFile, setLoadingSegmentFile] = useState(false)
  // State for selected line numbers
  const [selectedLines, setSelectedLines] = useState<number[]>([])
  // State for selective lines
  const [lastClickedLine, setLastClickedLine] = useState<number | null>(null)
  // State for labels
  const [labels, setLabels] = useState<any[]>([])
  // State for label panel visibility
  const [showLabelPanel, setShowLabelPanel] = useState(false)
  // State for manual label modal
  const [showManualModal, setShowManualModal] = useState(false)
  // Loading state for manual label creation
  const [isCreatingManualLabel, setIsCreatingManualLabel] = useState(false)
  // auth states
  const [userId, setUserId] = useState('')
  const [userName, setUserName] = useState('')
  const [password, setPassword] = useState('')
  const [loginLoading, setLoginLoading] = useState(false)
  const [loginError, setLoginError] = useState('')
  // create account state 
  const [creating, setCreating] = useState(false)
  // see parsed repos history
  const [userRepositories, setUserRepositories] = useState<UserRepository[]>([])
  const [reposLoading, setReposLoading] = useState(false)
  const [reposError, setReposError] = useState('')

  // ----------- Authentication & User Management -----------//

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoginError('')
    const trimmedUserName = userName.trim();
    const trimmedPassword = password.trim();
    if (!trimmedPassword || !trimmedUserName){
      setLoginError('Username and password are required');
      return;
    }
    setLoginLoading(true)

    try {
      const response = await fetch('http://localhost:3000/api/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userName: trimmedUserName, password: trimmedPassword }),
      })

      if (!response.ok) throw new Error('Invalid Username/Password')

      const res = await response.json()
      setUserId(res.id)
      setPassword('')
    } catch (error) {
      setLoginError(error instanceof Error ? error.message : 'Login failed')
    } finally {
      setLoginLoading(false)
    }
  }

  const handleLogout = () => {
    setUserId('')
    setRepositoryId('')
    setRepoName('')
    setFiles([])
    setSelectedFile(null)
    setUserRepositories([])
    setReposError('')
  }

  useEffect(() => {
    if (userId) {
      handleUserRepositories(userId)
    }
  }, [userId])

  const handleCreateAccount = async () => {
    setLoginError('')
    const trimmedUserName = userName.trim();
    const trimmedPassword = password.trim();
    if (!trimmedPassword || !trimmedUserName){
      setLoginError('Username and password are required');
      return; 
    }
    setCreating(true)
    try {
      const response = await fetch('http://localhost:3000/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userName: trimmedUserName, password: trimmedPassword }),
      })
      if (!response.ok) throw new Error('Cant create account')
      const res = await response.json()
      setUserId(res.id)
      setPassword('')
    } catch (error) {
      setLoginError(error instanceof Error ? error.message : 'Create account failed')
    } finally {
      setCreating(false)
    }
  }

  const handleUserRepositories = async (currentUserId: string) => {
    if (!currentUserId) return
    setReposLoading(true)
    setReposError('')

    try {
      const response = await fetch(`http://localhost:3000/api/users/${currentUserId}`)
      if (!response.ok) throw new Error('Failed to load repositories')

      const res = await response.json()
      setUserRepositories(res.repositories || [])
    } catch (error) {
      setReposError(error instanceof Error ? error.message : 'Failed to load repositories')
    } finally {
      setReposLoading(false)
    }
  }

  const handleOpenRepository = (id: string, name: string) => {
    setRepositoryId(id)
    setRepoName(name)
  }

  // ------------ Repository & File Management ------------//

  // Handle form submission to parse repository
  const handleSubmit = async (e: any) => {
    e.preventDefault()
    setLoadingWholeFile(true)
    try {
      const response = await fetch('http://localhost:3000/api/repository-parsing/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: repoUrl, userId }),
      })
      if (!response.ok) throw new Error('Failed to parse repository')
      const data = await response.json()
      setRepoName(data.name)
      setRepositoryId(data.repositoryId)
    } catch (error) {
      alert('Failed to load repository')
      console.error(error)
    } finally {
      setLoadingWholeFile(false)
    }
  }

  // Fetch files when repository ID is set
  useEffect(() => {
    if (repositoryId) {
      fetch(`http://localhost:3000/api/repository-parsing/${repositoryId}/files`)
        .then(response => {
          if (!response.ok) throw new Error('Failed to fetch files')
          return response.json()
        })
        .then(data => setFiles(data))
        .catch(error => {
          console.error(error)
          alert('Failed to load files')
        })
    }
  }, [repositoryId])

  // Load file content when a file is selected
  const loadFile = async (fileId: string) => {
    fetch(`http://localhost:3000/api/repository-parsing/files/${fileId}`)
      .then(response => {
        if (!response.ok) throw new Error('Failed to load file')
        return response.json()
      })
      .then(data => {
        setSelectedFile(data)
        loadLabelsForFile(data.id)
      })
      .catch(error => {
        console.error(error)
        alert('Failed to load file')
      })
  }

  // ------------ Line Selection ------------//

  // Handle line selection in code viewer
  const handleLineClick = (lineNumber: number, event: React.MouseEvent) => {
    if (event.shiftKey && lastClickedLine !== null) {
      // Select range
      const start = Math.min(lastClickedLine, lineNumber)
      const end = Math.max(lastClickedLine, lineNumber)
      const range = Array.from({ length: end - start + 1 }, (_, i) => start + i)
      setSelectedLines(range)
    } else {
      // Single line toggle
      setSelectedLines(previousLines =>
        previousLines.includes(lineNumber)
          ? previousLines.filter(lineNum => lineNum !== lineNumber)
          : [...previousLines, lineNumber]
      )
    }
    setLastClickedLine(lineNumber)
  }

  const handleDeselectAll = () => {
    setSelectedLines([])
    setLastClickedLine(null)
  }

  // ------------ Label Management ------------//

  // Load labels for the selected file
  const loadLabelsForFile = async (fileId: string) => {
    fetch('http://localhost:3000/api/labels')
      .then(response => {
        if (!response.ok) throw new Error('Failed to fetch labels')
        return response.json()
      })
      .then(allLabels => {
        // Filter labels for current file
        const fileLabels = allLabels
          .filter((label: any) => label.segment.fileId === fileId)
          .map((label: any) => ({
            ...label,
            startLine: label.segment.startLine,
            endLine: label.segment.endLine
          }))
        setLabels(fileLabels)
      })
      .catch(error => {
        console.error(error)
        alert('Failed to load labels')
      })
  }

  // ------------ LLM Analysis ------------//

  // LLM analysis for whole file
  const handleLabelCreation = async () => {
    // Error handling
    if (!selectedFile) {
      alert('No file selected')
      return
    }
    if (!confirm(`Do you want to start the whole file analysis?`)) {
      return
    }
    setLoadingWholeFile(true)
    try {
      const response = await fetch('http://localhost:3000/api/llm/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileId: selectedFile.id, analyzeWholeFile: true }),
      })
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Unknown error' }))
        throw new Error(errorData.message || 'Failed to analyze file')
      }
      const data = await response.json()

      // Flatten labels (backend returns nested segment object)
      const flattenedLabels = data.labels.map((label: any) => ({
        ...label,
        startLine: label.segment.startLine,
        endLine: label.segment.endLine,
      }))

      // Add new labels to existing labels
      setLabels(previousLabels => [...previousLabels, ...flattenedLabels])
      alert('File analyzed successfully!')
    } catch (error: any) {
      alert('Failed to analyze file: ' + (error.message || 'Unknown error'))
      console.error('LLM Analysis Error:', error)
    } finally {
      setLoadingWholeFile(false)
    }
  }

  // Placeholder for LLM segment analysis (not implemented)
  const handleSegmentLabelCreation = async () => {
    //Error handling
    if (!selectedFile) {
      alert('No file selected')
      return
    }

    if (selectedLines.length === 0) {
      alert('Please select lines first')
      return
    }
    if (!confirm(`Do you want to start the segment analysis?`)) {
      return
    }
    const startLine = Math.min(...selectedLines)
    const endLine = Math.max(...selectedLines)

    setLoadingSegmentFile(true)
    try {
      const response = await fetch('http://localhost:3000/api/llm/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileId: selectedFile.id, analyzeWholeFile: false, startLine, endLine }),
      })
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Unknown error' }))
        throw new Error(errorData.message || 'Failed to analyze segment')
      }
      const data = await response.json()

      // Flatten labels (backend returns nested segment object)
      const flattenedLabels = data.labels.map((label: any) => ({
        ...label,
        startLine: label.segment.startLine,
        endLine: label.segment.endLine,
      }))

      // Add new labels to existing labels
      setLabels(previousLabels => [...previousLabels, ...flattenedLabels])
      handleDeselectAll()  // Clear selection after successful analysis
      alert('Segment analyzed successfully!')
    } catch (error: any) {
      alert('Failed to analyze segment: ' + (error.message || 'Unknown error'))
      console.error('LLM Segment Analysis Error:', error)
    } finally {
      setLoadingSegmentFile(false)
    }
  }

  // Open manual label creation modal
  const handleManualLabelClick = () => {
    //Error handling
    if (!selectedFile) {
      alert('No file selected')
      return
    }

    if (selectedLines.length === 0) {
      alert('Please select lines first')
      return
    }

    const startLine = Math.min(...selectedLines)
    const endLine = Math.max(...selectedLines)

    // Check if lines are consecutive
    if (endLine - startLine + 1 !== selectedLines.length) {
      alert('Please select consecutive lines only')
      return
    }

    // Check for overlapping with other MANUAL labels only
    const hasManualOverlap = labels
      .filter(label => label.created === 'manual' || label.created === 'human')
      .some(label => !(endLine < label.startLine || startLine > label.endLine))

    if (hasManualOverlap) {
      alert('The selected segment overlaps with an existing manual label. Manual labels cannot overlap with each other.')
      return
    }

    setShowManualModal(true)
  }

  // Handle manual label submission from modal
  const handleManualLabelSubmit = async (name: string, description: string) => {
    if (!name || name.trim() === '') {
      alert('Label name cannot be empty')
      return
    }

    const startLine = Math.min(...selectedLines)
    const endLine = Math.max(...selectedLines)

    setIsCreatingManualLabel(true)
    try {
      const response = await fetch('http://localhost:3000/api/labels/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileId: selectedFile.id,
          startLine,
          endLine,
          label: name,
          description: description || null
        }),
      })

      if (!response.ok) throw new Error('Failed to create label')

      const newLabel = await response.json()
      // Flatten the segment data to match frontend expectations
      const flattenedLabel = {
        ...newLabel,
        startLine: newLabel.segment.startLine,
        endLine: newLabel.segment.endLine,
        description: description,
        created: newLabel.created || 'manual'  // Ensure created field is set
      }
      setLabels(previousLabels => [...previousLabels, flattenedLabel])
      setShowManualModal(false)
      handleDeselectAll()
    } catch (error) {
      alert('Failed to create manual label')
      console.error(error)
    } finally {
      setIsCreatingManualLabel(false)
    }
  }

  // ------------ LLM Label Actions ------------//

  // Accept LLM suggested label 
  const handleLLMLabelAccept = async (index: number, onComplete?: () => void) => {
    const label = labels[index]
    if (!label || !label.id) {
      alert('Cannot accept label without ID')
      return
    }

    try {
      const response = await fetch(`http://localhost:3000/api/labels/suggested/${label.id}/accept`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          label: label.label,
          description: label.description
        })
      })

      if (!response.ok) throw new Error('Failed to accept label')
      const acceptedLabel = await response.json()
      const flattenedLabel = {
        ...acceptedLabel,
        startLine: acceptedLabel.segment?.startLine ?? label.startLine,
        endLine: acceptedLabel.segment?.endLine ?? label.endLine
      }
      const newLabels = [...labels]
      newLabels[index] = flattenedLabel
      setLabels(newLabels)
      alert('Label accepted successfully!')
      if (onComplete) onComplete()
    } catch (error) {
      alert('Failed to accept label')
      console.error(error)
    }
  }
  // Reject LLM suggested label 
  const handleLLMLabelReject = async (index: number) => {
    const label = labels[index]
    if (!label || !label.id) {
      alert('Cannot reject label without ID')
      return
    }

    try {
      const response = await fetch(`http://localhost:3000/api/labels/suggested/${label.id}/reject`, {
        method: 'DELETE',
      })

      if (!response.ok) throw new Error('Failed to reject label')

      const newLabels = [...labels]
      newLabels.splice(index, 1)
      setLabels(newLabels)
      alert('Label rejected successfully!')
    } catch (error) {
      alert('Failed to reject label')
      console.error(error)
    }
  }
  // Label edit logic for the detailed info panel
  const handleLabelEdit = async (index: number, updatedLabel: any) => {
    const label = labels[index]
    if (!label || !label.id) {
      alert('Cannot update label without ID')
      return
    }

    if (!updatedLabel.label || updatedLabel.label.trim() === '') {
      alert('Label name cannot be empty')
      return
    }

    try {
      const response = await fetch(`http://localhost:3000/api/labels/${label.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          label: updatedLabel.label,
          description: updatedLabel.description
        })
      })

      if (!response.ok) throw new Error('Failed to update label')

      // Update local state
      const newLabels = [...labels]
      newLabels[index] = { ...newLabels[index], ...updatedLabel }
      setLabels(newLabels)
    } catch (error) {
      alert('Failed to update label')
      console.error(error)
    }
  }

  // Label delete logic for the detailed info panel
  const handleLabelDelete = async (index: number, onComplete?: () => void) => {
    const label = labels[index]
    if (!label || !label.id) {
      alert('Cannot delete label without ID')
      if (onComplete) onComplete()
      return
    }

    if (!confirm(`Are you sure you want to delete the label "${label.label}"?`)) {
      if (onComplete) onComplete()
      return
    }

    try {
      const response = await fetch(`http://localhost:3000/api/labels/${label.id}`, {
        method: 'DELETE',
      })

      if (!response.ok) throw new Error('Failed to delete label')

      const newLabels = [...labels]
      newLabels.splice(index, 1)
      setLabels(newLabels)
    } catch (error) {
      alert('Failed to delete label')
      console.error(error)
    } finally {
      if (onComplete) onComplete()
    }
  }

  // Show login page if user not authenticated
  if (!userId) {
    return <LoginPage onSubmit={handleLogin} onCreateAccount={handleCreateAccount} loading={loginLoading} creating={creating} userName={userName} setUserName={setUserName} password={password} setPassword={setPassword} error={loginError} />
  }

  // Show repository selection if no repository loaded
  if (!repositoryId) {
    return <RepositoryInput onSubmit={handleSubmit} loading={loadingWholeFile || loadingSegmentFile} repoUrl={repoUrl} setRepoUrl={setRepoUrl} repositories={userRepositories} reposLoading={reposLoading} reposError={reposError} onOpenRepository={handleOpenRepository} />
  }

  // Main workspace: file explorer + code viewer + label panel
  return (
    <div className="app-container">
      <Header repoName={repoName} setRepositoryId={setRepositoryId} onLogout={handleLogout} />
      <div className={`workspace ${showLabelPanel ? '' : 'workspace-no-panel'}`}>
        <FileExplorer files={files} selectedFile={selectedFile} loadFile={loadFile} />
        <CodeViewer
          selectedFile={selectedFile}
          selectedLines={selectedLines}
          handleLineClick={handleLineClick}
          handleLabelCreation={handleLabelCreation}
          handleSegmentLabelCreation={handleSegmentLabelCreation}
          handleDeselectAll={handleDeselectAll}
          handleManualLabelClick={handleManualLabelClick}
          labels={labels}
          setShowLabelPanel={setShowLabelPanel}
          showLabelPanel={showLabelPanel}
          loadingWholeFile={loadingWholeFile}
          loadingSegmentFile={loadingSegmentFile}
        />
        {showLabelPanel && <LabelInfo
          labels={labels}
          onEditLabelPanel={handleLabelEdit}
          onDeleteLabel={handleLabelDelete}
          onAcceptLabel={handleLLMLabelAccept}
          onRejectLabel={handleLLMLabelReject} />}
      </div>
      <ManualLabelModal
        isOpen={showManualModal}
        onClose={() => setShowManualModal(false)}
        onSubmit={handleManualLabelSubmit}
        startLine={selectedLines.length > 0 ? Math.min(...selectedLines) : 0}
        endLine={selectedLines.length > 0 ? Math.max(...selectedLines) : 0}
        isLoading={isCreatingManualLabel}
      />
    </div>
  )
}

export default App
