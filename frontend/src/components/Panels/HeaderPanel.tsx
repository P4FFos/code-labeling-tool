import { useState, useEffect } from 'react'
import { useUserSuggestedLabels } from '../../hooks/useUserSuggestedLabels'
import UserPredefinedLabelsModal from './UserPredefinedLabelsModal'

interface HeaderProps {
  repoName: string
  setRepositoryId: (id: string) => void
  onLogout: () => void
  userId: string
}

// Header component
function Header({ repoName, setRepositoryId, onLogout, userId }: HeaderProps) {
  const { userSuggestedLabels, loadUserSuggestedLabels, createUserPredefinedLabel, deleteUserPredefinedLabel } = useUserSuggestedLabels()
  const [showModal, setShowModal] = useState(false)

  // Handle create label
  const handleCreateLabel = (labelName: string) => {
    createUserPredefinedLabel(userId, labelName)
  }

  // Handle delete label
  const handleDeleteLabel = (labelId: string) => {
    deleteUserPredefinedLabel(labelId)
  }

  // Open modal
  const openModal = () => {
    setShowModal(true)
  }

  // Close modal
  const closeModal = () => {
    setShowModal(false)
  }

  // Handle change repository
  const handleChangeRepository = () => {
    setRepositoryId('')
  }

  // Load user suggested labels
  useEffect(() => {
    loadUserSuggestedLabels()
  }, [])

  return (
    <>
      {/* Header container */}
      <header className="app-header">
        <div className="header-left">
          <h2>{repoName}</h2>
          {/* User predefined labels button */}
          <button onClick={openModal}>User-Predefined Labels List</button>
        </div>
        <div className="header-right">
          {/* Change repository button */}
          <button onClick={handleChangeRepository}>Change Repository</button>
          {/* Logout button */}
          <button onClick={onLogout}>Logout</button>
        </div>
      </header>

      {/* User predefined labels modal */}
      <UserPredefinedLabelsModal
        isOpen={showModal}
        onClose={closeModal}
        labels={userSuggestedLabels}
        onCreateLabel={handleCreateLabel}
        onDeleteLabel={handleDeleteLabel}
      />
    </>
  )
}
export default Header