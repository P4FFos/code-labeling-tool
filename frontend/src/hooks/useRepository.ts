import { useState, useEffect } from 'react'

// Custom hook for repository and file management
export function useRepository() {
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

    // Fetch files when repository ID changes
    useEffect(() => {
        if (repositoryId) {
            // Fetch all files for the repository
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

    // Handle repository URL submission
    const handleSubmit = async (e: any, userId: string) => {
        e.preventDefault()
        setLoadingRepo(true)

        try {
            // Send repository URL to backend for parsing
            const response = await fetch('http://localhost:3000/api/repository-parsing/parse', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url: repoUrl, userId }),
            })

            // Handle parsing failure
            if (!response.ok) throw new Error('Failed to parse repository')

            // Extract repository data and update state
            const data = await response.json()
            setRepoName(data.name)
            setRepositoryId(data.repositoryId)
        } catch (error) {
            alert('Failed to load repository')
            console.error(error)
        } finally {
            setLoadingRepo(false)
        }
    }

    // Load file by ID
    const loadFile = async (fileId: string, onLabelsLoad: (fileId: string) => void) => {
        // Fetch file content from backend
        fetch(`http://localhost:3000/api/repository-parsing/files/${fileId}`)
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
        handleSubmit,
        loadFile,
        handleOpenRepository,
        resetRepository,
    }
}
