import { useState, useEffect } from 'react'

// Custom hook for repository and file management
export function useRepository() {
  const URL = import.meta.env.VITE_URL
  // Repository URL input state
  const [repoUrl, setRepoUrl] = useState('')

  // Currently loaded repository state
  const [repositoryId, setRepositoryId] = useState('')
  const [repoName, setRepoName] = useState('')

  // File tree and selection state
  const [files, setFiles] = useState<any[]>([])
  const [selectedFile, setSelectedFile] = useState<any>(null)

  // Loading state for repository parsing
  const [loadingRepo, setLoadingRepo] = useState(false)

  // Store parsing error message
  const [parsingError, setParsingError] = useState('')

  // Fetch files when repository ID changes
  useEffect(() => {
    if (repositoryId) {
      // Fetch all files for the repository
      fetch(`${URL}/api/repository-parsing/${repositoryId}/files`)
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

  // Handle repository URL submission
  const handleSubmit = async (e: any, userId: string) => {
    e.preventDefault()
    setLoadingRepo(true)

    try {
      // Send repository URL to backend for parsing
      const response = await fetch(`${URL}/api/repository-parsing/parse`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: repoUrl, userId }),
      })

      // Handle parsing failure
      if (!response.ok) {
        const error = await response.json().catch()
        throw new Error(error.message || 'Failed to parse repository')
      }

      // Extract repository data and update state
      const data = await response.json()
      setRepoName(data.name)
      setRepositoryId(data.repositoryId)
    } catch (error) {
      setParsingError(error instanceof Error ? error.message : 'Failed to load repository')
      console.error(error)
    } finally {
      setLoadingRepo(false)
    }
  }

  // Load file by ID
  const loadFile = async (fileId: string, onLabelsLoad: (fileId: string) => void) => {
    // Fetch file content from backend
    fetch(`${URL}/api/repository-parsing/files/${fileId}`)
      .then(response => {
        if (!response.ok) throw new Error('Failed to load file')
        return response.json()
      })
      .then(data => {
        // Update selected file state
        setSelectedFile(data)

        // Trigger label loading for this file
        onLabelsLoad(data.id)
      })
      .catch(error => {
        console.error(error)
        alert('Failed to load file')
      })
  }

  // Open repository from history
  const handleOpenRepository = (id: string, name: string) => {
    setRepositoryId(id)
    setRepoName(name)
  }

  // Reset repository state
  const resetRepository = () => {
    setRepositoryId('')
    setRepoName('')
    setFiles([])
    setSelectedFile(null)
    setRepoUrl('')
    setParsingError('')
  }

  // Handle repository deletion
  const handleDeleteRepository = async (repoId: string, repoName: string) => {
    if (!confirm(`Are you sure you want to delete "${repoName}"?`)) {
      return
    }
    try {
      const response = await fetch(`${URL}/api/repository-parsing/${repoId}`, {
        method: 'DELETE',
      })
      if (!response.ok) {
        throw new Error('Failed to delete repository')
      }
      alert(`Repository "${repoName}" deleted successfully!`)
    } catch (error) {
      alert(`Failed to delete "${repoName}" repository.`)
      console.error(error)
    }
  }

  // Return all state and handlers for use in components
  return {
    repoUrl,
    setRepoUrl,
    repositoryId,
    setRepositoryId,
    repoName,
    files,
    selectedFile,
    loadingRepo,
    parsingError,
    handleSubmit,
    loadFile,
    handleOpenRepository,
    resetRepository,
    handleDeleteRepository,
  }
}
