import './App.css'
import { useState, useEffect } from 'react'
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
import { useFileExplorer } from './hooks/useFileExplorer'
import { useUserSuggestedLabels } from './hooks/useUserSuggestedLabels'

// Main application component for the code labeling tool
function App() {
  // Initialize custom hooks
  const auth = useAuth()
  const repository = useRepository()
  const labels = useLabels()
  const llm = useLLM()
  const lineSelection = useLineSelection()
  const fileExplorer = useFileExplorer()
  const userSuggestedLabels = useUserSuggestedLabels()
  // LLM analyze modal state
  const [showLLMModal, setShowLLMModal] = useState(false)
  const [llmAnalysisType, setLLMAnalysisType] = useState<'whole' | 'segment'>('whole')
  // Handle label selection
  const handleLabelBadgeClick = (labelId: string) => {
  labels.setSelectedLabelId(labelId)
  labels.setShowLabelPanel(true)
}
// Clear selected lines when switching file
  useEffect (() => {
    lineSelection.handleDeselectAll()
  }, [repository.selectedFile?.id])
  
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
    labels.clearLabels()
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
  const handleAnalyzeWhole = () => {
    setLLMAnalysisType('whole')
    setShowLLMModal(true)
  }
  const handleAnalyzeSegment = () => {
    setLLMAnalysisType('segment')
    setShowLLMModal(true)
  }
  // Handle LLM analyze
  const handleLLMAnalyze = (labelType: 'llm-defined' | 'llm-predefined' | 'user-predefined') => {
    // reload all labels, before there were a lot of duplicates in the frontend that didnt exist in the DB
    const reloadLabels = () => labels.loadLabelsForFile(repository.selectedFile?.id)
    if (llmAnalysisType === 'whole') {
      llm.handleLabelCreation(
        repository.selectedFile,
        reloadLabels,
        labelType,
        auth.userId
      )
    } else {
      llm.handleSegmentLabelCreation(
        repository.selectedFile,
        lineSelection.selectedLines,
        reloadLabels,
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
        file={repository.selectedFile}
        showFileExplorer={fileExplorer.showFileExplorer}
        setShowFileExplorer={fileExplorer.setShowFileExplorer}
        showLabelPanel={labels.showLabelPanel}
        setShowLabelPanel={labels.setShowLabelPanel}
        closeLabelPanel={labels.closeLabelPanel}
      />
        <div className={(() => {
        let className = 'workspace'
        if (!fileExplorer.showFileExplorer) className += ' workspace-no-explorer'
        if (!labels.showLabelPanel) className += ' workspace-no-panel'
        if (!fileExplorer.showFileExplorer && !labels.showLabelPanel) className = 'workspace workspace-no-both'
        return className
      })()}>
        {/* File explorer */}
        {fileExplorer.showFileExplorer && (
        <FileExplorer
          files={repository.files}
          selectedFile={repository.selectedFile}
          loadFile={loadFile}
        />
        )}
        {/* Code viewer */}
        <CodeViewer
          selectedFile={repository.selectedFile}
          selectedLines={lineSelection.selectedLines}
          handleLineClick={lineSelection.handleLineClick}
          handleDeselectAll={lineSelection.handleDeselectAll}
          labels={labels.labels}
          loadingWholeFile={llm.loadingWholeFile}
          loadingSegmentFile={llm.loadingSegmentFile}
          onLabelBadgeClick={handleLabelBadgeClick}
          handleAnalyzeWhole={handleAnalyzeWhole}
          handleAnalyzeSegment={handleAnalyzeSegment}
          handleManualLabel={handleManualLabelClick}
          userId={auth.userId}
          userSuggestedLabels={userSuggestedLabels.userSuggestedLabels}
          systemPredefinedLabels={userSuggestedLabels.systemPredefinedLabels}
          loadUserSuggestedLabels={userSuggestedLabels.loadUserSuggestedLabels}
          loadSystemPredefinedLabels={userSuggestedLabels.loadSystemPredefinedLabels}
          createUserPredefinedLabel={userSuggestedLabels.createUserPredefinedLabel}
          deleteUserPredefinedLabel={userSuggestedLabels.deleteUserPredefinedLabel}
        />
        {/* Label info panel */}
        {labels.showLabelPanel && (
          <LabelInfo
            labels={labels.labels}
            onEditLabelPanel={labels.handleLabelEdit}
            onDeleteLabel={labels.handleLabelDelete}
            onAcceptLabel={labels.handleLLMLabelAccept}
            onRejectLabel={labels.handleLLMLabelReject}
            selectedLabelId={labels.selectedLabelId}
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

