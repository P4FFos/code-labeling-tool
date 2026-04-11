import { useState, useEffect } from 'react'
import './App.css'
import RepositoryInput from './components/Pages/RepositoryInputPage'
import FileExplorer from './components/Panels/FileExplorerPanel'
import CodeViewer from './components/Panels/CodeViewerPanel'
import LabelInfo from './components/Panels/LabelInfoPanel'
import Header from './components/Panels/HeaderPanel'
import ManualLabelModal from './components/Panels/ManualLabelCreationPanel'
import LoginPage from './components/Pages/LoginPage'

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
    // Error handling
    setLoginError('')
    // Trim whitespace from username and password
    const trimmedUserName = userName.trim();
    const trimmedPassword = password.trim();
    // Error handling
    if (!trimmedPassword || !trimmedUserName) {
      setLoginError('Username and password are required');
      return;
    }
    // Set loading state
    setLoginLoading(true)

    try {
      // POST /users/login endpoint to login a user
      const response = await fetch('http://localhost:3000/api/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userName: trimmedUserName, password: trimmedPassword }),
      })
      // Error handling
      if (!response.ok) throw new Error('Invalid Username/Password')
      // Get user ID from response
      const res = await response.json()
      // Set user ID and clear password
      setUserId(res.id)
      setPassword('')
    } catch (error) {
      setLoginError(error instanceof Error ? error.message : 'Login failed')
    } finally {
      setLoginLoading(false)
    }
  }
  // Logout function
  const handleLogout = () => {
    setUserId('')
    setRepositoryId('')
    setRepoName('')
    setFiles([])
    setSelectedFile(null)
    setUserRepositories([])
    setReposError('')
  }
  // Get user repositories
  useEffect(() => {
    if (userId) {
      handleUserRepositories(userId)
    }
  }, [userId])
  // Create account function
  const handleCreateAccount = async () => {
    setLoginError('')
    // Trim whitespace from username and password
    const trimmedUserName = userName.trim();
    const trimmedPassword = password.trim();
    // Error handling
    if (!trimmedPassword || !trimmedUserName) {
      setLoginError('Username and password are required');
      return;
    }
    // Set loading state
    setCreating(true)
    try {
      // POST /users endpoint to create a new user
      const response = await fetch('http://localhost:3000/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userName: trimmedUserName, password: trimmedPassword }),
      })
      // Error handling
      if (!response.ok) throw new Error('Cant create account')
      const res = await response.json()
      setUserId(res.id)
      setPassword('')
    } catch (error) {
      // Error handling
      setLoginError(error instanceof Error ? error.message : 'Create account failed')
    } finally {
      setCreating(false)
    }
  }
  // Get user repositories
  const handleUserRepositories = async (currentUserId: string) => {
    if (!currentUserId) return
    setReposLoading(true)
    setReposError('')
    // Error handling
    try {
      // GET /users/:userId endpoint to get user repositories
      const response = await fetch(`http://localhost:3000/api/users/${currentUserId}`)
      if (!response.ok) throw new Error('Failed to load repositories')
      // Get repositories from response
      const res = await response.json()
      setUserRepositories(res.repositories || [])
    } catch (error) {
      setReposError(error instanceof Error ? error.message : 'Failed to load repositories')
    } finally {
      setReposLoading(false)
    }
  }
  // Open repository
  const handleOpenRepository = (id: string, name: string) => {
    setRepositoryId(id)
    setRepoName(name)
  }

  // ------------ Repository & File Management ------------//

  // Parse repository
  const handleSubmit = async (e: any) => {
    e.preventDefault()
    setLoadingWholeFile(true)
    try {
      // POST /repository-parsing/parse endpoint to parse a repository with a URL
      const response = await fetch('http://localhost:3000/api/repository-parsing/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: repoUrl, userId }),
      })
      // Error handling
      if (!response.ok) throw new Error('Failed to parse repository')
      // Get repository data from response
      const data = await response.json()
      // Set repository name and ID
      setRepoName(data.name)
      setRepositoryId(data.repositoryId)
    } catch (error) {
      alert('Failed to load repository')
      console.error(error)
    } finally {
      setLoadingWholeFile(false)
    }
  }

  // Get files for a repository
  useEffect(() => {
    if (repositoryId) {
      // GET /repository-parsing/:repositoryId/files endpoint to get all files for a repository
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

  // Load file by ID
  const loadFile = async (fileId: string) => {
    // GET /repository-parsing/files/:fileId endpoint to get a specific file by ID
    fetch(`http://localhost:3000/api/repository-parsing/files/${fileId}`)
      // Error handling
      .then(response => {
        if (!response.ok) throw new Error('Failed to load file')
        return response.json()
      })
      // Set selected file and load labels for file
      .then(data => {
        setSelectedFile(data)
        loadLabelsForFile(data.id)
      })
      // Error handling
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

  // Handle deselect all lines
  const handleDeselectAll = () => {
    setSelectedLines([])
    setLastClickedLine(null)
  }

  // ------------ Label Management ------------//

  // Load labels for the selected file
  const loadLabelsForFile = async (fileId: string) => {
    // GET /labels endpoint to get all labels
    fetch('http://localhost:3000/api/labels')
      // Error handling
      .then(response => {
        if (!response.ok) throw new Error('Failed to fetch labels')
        return response.json()
      })
      // Filter labels for current file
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
    // Set loading state
    setLoadingWholeFile(true)
    try {
      // POST /llm/analyze endpoint to analyze a file
      const response = await fetch('http://localhost:3000/api/llm/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileId: selectedFile.id, analyzeWholeFile: true }),
      })
      // Error handling
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Unknown error' }))
        throw new Error(errorData.message || 'Failed to analyze file')
      }
      const data = await response.json()

      // Format labels
      const formattedLabels = data.labels.map((label: any) => ({
        ...label,
        startLine: label.segment.startLine,
        endLine: label.segment.endLine,
      }))

      // Add new labels to existing labels
      setLabels(previousLabels => [...previousLabels, ...formattedLabels])
      alert('File analyzed successfully!')
    } catch (error: any) {
      alert('Failed to analyze file: ' + (error.message || 'Unknown error'))
      console.error('LLM Analysis Error:', error)
    } finally {
      setLoadingWholeFile(false)
    }
  }

  // LLM analysis for selected segment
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
    // Calculate start and end lines
    const startLine = Math.min(...selectedLines)
    const endLine = Math.max(...selectedLines)
    // Set loading state
    setLoadingSegmentFile(true)
    // Analyse selected segment
    try {
      // POST /llm/analyze endpoint to analyze a segment
      const response = await fetch('http://localhost:3000/api/llm/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileId: selectedFile.id, analyzeWholeFile: false, startLine, endLine }),
      })
      // Error handling
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Unknown error' }))
        throw new Error(errorData.message || 'Failed to analyze segment')
      }
      // Get response data
      const data = await response.json()
      // Format labels
      const formattedLabels = data.labels.map((label: any) => ({
        ...label,
        startLine: label.segment.startLine,
        endLine: label.segment.endLine,
      }))

      // Add new labels to existing labels
      setLabels(previousLabels => [...previousLabels, ...formattedLabels])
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
    // Calculate start and end lines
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
    // Alert if there is an overlap
    if (hasManualOverlap) {
      alert('The selected segment overlaps with an existing manual label. Manual labels cannot overlap with each other.')
      return
    }
    // Open modal
    setShowManualModal(true)
  }

  // Handle manual label submission from modal
  const handleManualLabelSubmit = async (name: string, description: string) => {
    if (!name || name.trim() === '') {
      alert('Label name cannot be empty')
      return
    }
    // Calculate start and end lines
    const startLine = Math.min(...selectedLines)
    const endLine = Math.max(...selectedLines)
    // Set loading state
    setIsCreatingManualLabel(true)
    // Create label
    try {
      // POST /labels/create endpoint to create a label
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
      // Error handling
      if (!response.ok) throw new Error('Failed to create label')
      // Get response data
      const newLabel = await response.json()
      // Format labels
      const formattedLabel = {
        ...newLabel,
        startLine: newLabel.segment.startLine,
        endLine: newLabel.segment.endLine,
        description: description,
        created: newLabel.created || 'manual'  // Ensure created field is set
      }
      // Add new label to existing labels
      setLabels(previousLabels => [...previousLabels, formattedLabel])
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
      // Format labels
      const formattedLabel = {
        ...acceptedLabel,
        startLine: acceptedLabel.segment?.startLine ?? label.startLine,
        endLine: acceptedLabel.segment?.endLine ?? label.endLine
      }
      // Update labels
      const newLabels = [...labels]
      newLabels[index] = formattedLabel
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
    // Method to reject a label
    try {
      // DELETE /labels/suggested/:id/reject endpoint to reject a label
      const response = await fetch(`http://localhost:3000/api/labels/suggested/${label.id}/reject`, {
        method: 'DELETE',
      })
      // Error handling
      if (!response.ok) throw new Error('Failed to reject label')
      // Update labels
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
    // Error handling
    if (!updatedLabel.label || updatedLabel.label.trim() === '') {
      alert('Label name cannot be empty')
      return
    }
    // Method to update a label
    try {
      // PATCH /labels/:id endpoint to update a label
      const response = await fetch(`http://localhost:3000/api/labels/${label.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          label: updatedLabel.label,
          description: updatedLabel.description
        })
      })
      // Error handling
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
    // Error handling
    if (!label || !label.id) {
      alert('Cannot delete label without ID')
      if (onComplete) onComplete()
      return
    }
    if (!confirm(`Are you sure you want to delete the label "${label.label}"?`)) {
      if (onComplete) onComplete()
      return
    }
    // Method to delete a label by id
    try {
      // DELETE /labels/:id endpoint to delete a label
      const response = await fetch(`http://localhost:3000/api/labels/${label.id}`, {
        method: 'DELETE',
      })
      // Error handling
      if (!response.ok) throw new Error('Failed to delete label')

      // Update local state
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
        {/* File explorer */}
        <FileExplorer files={files} selectedFile={selectedFile} loadFile={loadFile} />
        {/* Code viewer */}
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
          loadingSegmentFile={loadingSegmentFile} />
        {/* Label info panel */}
        {showLabelPanel && <LabelInfo
          labels={labels}
          onEditLabelPanel={handleLabelEdit}
          onDeleteLabel={handleLabelDelete}
          onAcceptLabel={handleLLMLabelAccept}
          onRejectLabel={handleLLMLabelReject} />}
      </div>
      {/* Manual label modal */}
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
