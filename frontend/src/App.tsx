import './App.css'
import { useState } from 'react'
import RepositoryInput from './components/Pages/RepositoryInputPage'
import FileExplorer from './components/Panels/FileExplorerPanel'
import CodeViewer from './components/Panels/CodeViewerPanel'
import LabelInfo from './components/Panels/LabelInfoPanel'
import Header from './components/Panels/HeaderPanel'
import ManualLabelModal from './components/Panels/ManualLabelCreationPanel'
import LLMAnalyzeModal from './components/Panels/LLMAnalyzeModal'
import LoginPage from './components/Pages/LoginPage'
import { useAuth } from './hooks/useAuth'
import { useRepository } from './hooks/useRepository'
import { useLabels } from './hooks/useLabels'
import { useLLM } from './hooks/useLLM'
import { useLineSelection } from './hooks/useLineSelection'

// Main application component for the code labeling tool
function App() {
  // Initialize custom hooks
  const auth = useAuth()
  const repository = useRepository()
  const labels = useLabels()
  const llm = useLLM()
  const lineSelection = useLineSelection()

  // LLM analyze modal state
  const [showLLMModal, setShowLLMModal] = useState(false)
  const [llmAnalysisType, setLLMAnalysisType] = useState<'whole' | 'segment'>('whole')

  // Adapter handlers that connect hooks together
  const handleLogout = () => {
    auth.handleLogout()
    repository.resetRepository()
    labels.clearLabels()
  }
  // Handle repository deletion
  const handleDeleteRepository = async (repoId: string, repoName: string) => {
    await repository.handleDeleteRepository(repoId, repoName)
    auth.handleUserRepositories(auth.userId)
  }
  // Handle repository submission
  const handleSubmit = async (e: any) => {
    await repository.handleSubmit(e, auth.userId)
  }
  // Load file
  const loadFile = (fileId: string) => {
    repository.loadFile(fileId, labels.loadLabelsForFile)
  }
  // Handle manual label click
  const handleManualLabelClick = () => {
    labels.handleManualLabelClick(
      repository.selectedFile,
      lineSelection.selectedLines,
      labels.labels
    )
  }
  // Handle the repository change 
  const handleRepositoryChange = () => {
    repository.resetRepository()
    auth.handleUserRepositories(auth.userId)
  }
  // Handle manual label submit
  const handleManualLabelSubmit = (name: string, description: string) => {
    labels.handleManualLabelSubmit(
      name,
      description,
      repository.selectedFile,
      lineSelection.selectedLines,
      lineSelection.handleDeselectAll
    )
  }
  // Handle LLM label creation
  const handleLabelCreation = () => {
    setLLMAnalysisType('whole')
    setShowLLMModal(true)
  }
  // Handle segment label creation
  const handleSegmentLabelCreation = () => {
    setLLMAnalysisType('segment')
    setShowLLMModal(true)
  }
  // Handle LLM analyze
  const handleLLMAnalyze = (labelType: 'llm-defined' | 'llm-predefined' | 'user-predefined') => {
    if (llmAnalysisType === 'whole') {
      llm.handleLabelCreation(
        repository.selectedFile,
        labels.addLabels,
        labelType,
        auth.userId
      )
    } else {
      llm.handleSegmentLabelCreation(
        repository.selectedFile,
        lineSelection.selectedLines,
        labels.addLabels,
        lineSelection.handleDeselectAll,
        labelType,
        auth.userId
      )
    }
  }

  // Show login page if user not authenticated
  if (!auth.userId) {
    return (
      <LoginPage
        onSubmit={auth.handleLogin}
        onCreateAccount={auth.handleCreateAccount}
        loading={auth.loginLoading}
        creating={auth.creating}
        userName={auth.userName}
        setUserName={auth.setUserName}
        password={auth.password}
        setPassword={auth.setPassword}
        error={auth.loginError}
      />
    )
  }

  // Show repository selection if no repository loaded
  if (!repository.repositoryId) {
    return (
      <RepositoryInput
        onSubmit={handleSubmit}
        loading={repository.loadingRepo || llm.loadingWholeFile || llm.loadingSegmentFile}
        repoUrl={repository.repoUrl}
        setRepoUrl={repository.setRepoUrl}
        repositories={auth.userRepositories}
        reposLoading={auth.reposLoading}
        reposError={auth.reposError}
        parsingError={repository.parsingError}
        onOpenRepository={repository.handleOpenRepository}
        onDeleteRepository={handleDeleteRepository}
      />
    )
  }

  // Main workspace: file explorer + code viewer + label panel
  return (
    <div className="app-container">
      <Header
        repoName={repository.repoName}
        onChangeRepository={handleRepositoryChange}
        onLogout={handleLogout}
        userId={auth.userId}
        file={repository.selectedFile}
      />
      <div className={`workspace ${labels.showLabelPanel ? '' : 'workspace-no-panel'}`}>
        {/* File explorer */}
        <FileExplorer
          files={repository.files}
          selectedFile={repository.selectedFile}
          loadFile={loadFile}
        />
        {/* Code viewer */}
        <CodeViewer
          selectedFile={repository.selectedFile}
          selectedLines={lineSelection.selectedLines}
          handleLineClick={lineSelection.handleLineClick}
          handleLabelCreation={handleLabelCreation}
          handleSegmentLabelCreation={handleSegmentLabelCreation}
          handleDeselectAll={lineSelection.handleDeselectAll}
          handleManualLabelClick={handleManualLabelClick}
          labels={labels.labels}
          setShowLabelPanel={labels.setShowLabelPanel}
          showLabelPanel={labels.showLabelPanel}
          loadingWholeFile={llm.loadingWholeFile}
          loadingSegmentFile={llm.loadingSegmentFile}
        />
        {/* Label info panel */}
        {labels.showLabelPanel && (
          <LabelInfo
            labels={labels.labels}
            onEditLabelPanel={labels.handleLabelEdit}
            onDeleteLabel={labels.handleLabelDelete}
            onAcceptLabel={labels.handleLLMLabelAccept}
            onRejectLabel={labels.handleLLMLabelReject}
          />
        )}
      </div>
      {/* Manual label modal */}
      <ManualLabelModal
        isOpen={labels.showManualModal}
        onClose={() => labels.setShowManualModal(false)}
        onSubmit={handleManualLabelSubmit}
        startLine={lineSelection.selectedLines.length > 0 ? Math.min(...lineSelection.selectedLines) : 0}
        endLine={lineSelection.selectedLines.length > 0 ? Math.max(...lineSelection.selectedLines) : 0}
        isLoading={labels.isCreatingManualLabel}
      />
      {/* LLM analyze modal */}
      <LLMAnalyzeModal
        isOpen={showLLMModal}
        onClose={() => setShowLLMModal(false)}
        onAnalyze={handleLLMAnalyze}
        analysisType={llmAnalysisType}
      />
    </div>
  )
}

export default App
