import { useState } from 'react'

// Custom hook for label management (CRUD operations)
export function useLabels() {
  const URL = import.meta.env.VITE_URL
  // Array of labels for the currently selected file
  const [labels, setLabels] = useState<any[]>([])

  // UI state for label panel visibility
  const [showLabelPanel, setShowLabelPanel] = useState(true)

  // UI state for manual label creation modal
  const [showManualModal, setShowManualModal] = useState(false)

  // Loading state for manual label creation
  const [isCreatingManualLabel, setIsCreatingManualLabel] = useState(false)

  // State for label selection
  const [selectedLabelId, setSelectedLabelId] = useState<string | null>(null)

  // Load labels for a specific file
  const loadLabelsForFile = async (fileId: string) => {
    setSelectedLabelId(null)
    // Fetch labels for this specific file only
    fetch(`${URL}/api/labels/file/${fileId}`)
      .then(response => {
        if (!response.ok) throw new Error('Failed to fetch labels')
        return response.json()
      })
      .then(data => {
        // Format labels to extract line numbers from segments
        const formattedLabels = data.map((label: any) => ({
          ...label,
          startLine: label.segment?.startLine,
          endLine: label.segment?.endLine,
        }))
        // Update labels state with formatted data
        setLabels(formattedLabels)
      })
      .catch(error => {
        console.error(error)
        alert('Failed to load labels')
      })
  }
  
  // Close label panel
  const closeLabelPanel = () => {
    setShowLabelPanel(false)
    setSelectedLabelId(null)
  }

  // Validate selection and open manual label creation modal
  const handleManualLabelClick = (
    selectedFile: any,
    selectedLines: number[],
    labels: any[]
  ) => {
    // Validate file selection
    if (!selectedFile) {
      alert('No file selected')
      return
    }

    // Validate line selection
    if (selectedLines.length === 0) {
      alert('Please select lines to create a manual label')
      return
    }

    // Calculate selection range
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

  // Handle manual label creation submission
  const handleManualLabelSubmit = async (
    name: string,
    description: string,
    selectedFile: any,
    selectedLines: number[],
    onDeselectAll: () => void
  ) => {
    // Validate label name
    if (!name || name.trim() === '') {
      alert('Label name cannot be empty')
      return
    }

    // Calculate line range
    const startLine = Math.min(...selectedLines)
    const endLine = Math.max(...selectedLines)

    setIsCreatingManualLabel(true)

    try {
      // Send label creation request to backend
      const response = await fetch(`${URL}/api/labels/create`, {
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

      // Handle creation failure
      if (!response.ok) throw new Error('Failed to create label')

      // Extract and format the new label
      const newLabel = await response.json()
      const formattedLabel = {
        ...newLabel,
        startLine: newLabel.segment.startLine,
        endLine: newLabel.segment.endLine,
        description: description,
        created: newLabel.created || 'manual'
      }

      // Add new label to state
      setLabels(previousLabels => [...previousLabels, formattedLabel])

      // Close modal and clear selection
      setShowManualModal(false)
      onDeselectAll()
    } catch (error) {
      alert('Failed to create manual label')
      console.error(error)
    } finally {
      setIsCreatingManualLabel(false)
    }
  }

  // Handle label editing
  const handleLabelEdit = async (index: number, updatedLabel: any) => {
    const label = labels[index]

    // Validate label exists
    if (!label || !label.id) {
      alert('Cannot update label without ID')
      return
    }

    // Validate label name
    if (!updatedLabel.label || updatedLabel.label.trim() === '') {
      alert('Label name cannot be empty')
      return
    }

    try {
      // Send update request to backend
      const response = await fetch(`${URL}/api/labels/${label.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          label: updatedLabel.label,
          description: updatedLabel.description
        })
      })

      // Handle update failure
      if (!response.ok) throw new Error('Failed to update label')

      // Update label in local state
      const newLabels = [...labels]
      newLabels[index] = { ...newLabels[index], ...updatedLabel }
      setLabels(newLabels)
    } catch (error) {
      alert('Failed to update label')
      console.error(error)
    }
  }

  // Handle label deletion
  const handleLabelDelete = async (index: number, onComplete?: () => void) => {
    const label = labels[index]

    // Validate label exists
    if (!label || !label.id) {
      alert('Cannot delete label without ID')
      if (onComplete) onComplete()
      return
    }

    // Confirm deletion with user
    if (!confirm(`Are you sure you want to delete the label "${label.label}"?`)) {
      if (onComplete) onComplete()
      return
    }

    try {
      // Send deletion request to backend
      const response = await fetch(`${URL}/api/labels/${label.id}`, {
        method: 'DELETE',
      })

      // Handle deletion failure
      if (!response.ok) throw new Error('Failed to delete label')

      // Remove label from local state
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

  // Handle accepting LLM-suggested label
  const handleLLMLabelAccept = async (index: number, onComplete?: () => void) => {
    const label = labels[index]

    // Validate label exists
    if (!label || !label.id) {
      alert('Cannot accept label without ID')
      return
    }

    try {
      // Send accept request to backend
      const response = await fetch(`${URL}/api/labels/suggested/${label.id}/accept`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          label: label.label,
          description: label.description
        })
      })

      // Handle accept failure
      if (!response.ok) throw new Error('Failed to accept label')

      // Extract and format the accepted label
      const acceptedLabel = await response.json()
      const formattedLabel = {
        ...acceptedLabel,
        startLine: acceptedLabel.segment?.startLine ?? label.startLine,
        endLine: acceptedLabel.segment?.endLine ?? label.endLine
      }

      // Update label in local state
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

  // Handle rejecting LLM-suggested label
  const handleLLMLabelReject = async (index: number, onComplete?: () => void) => {
    const label = labels[index]

    // Validate label exists
    if (!label || !label.id) {
      alert('Cannot reject label without ID')
      if (onComplete) onComplete()
      return
    }

    try {
      // Send reject (delete) request to backend
      const response = await fetch(`${URL}/api/labels/suggested/${label.id}/reject`, {
        method: 'DELETE',
      })

      // Handle reject failure
      if (!response.ok) throw new Error('Failed to reject label')

      // Remove label from local state
      const newLabels = [...labels]
      newLabels.splice(index, 1)
      setLabels(newLabels)
      alert('Label rejected successfully!')
    } catch (error) {
      alert('Failed to reject label')
      console.error(error)
    } finally {
      // Always call completion callback to reset loading state
      if (onComplete) onComplete()
    }
  }

  // Add multiple labels (used after LLM analysis)
  const addLabels = (newLabels: any[]) => {
    setLabels(previousLabels => [...previousLabels.filter(labels => labels.created === 'human'), ...newLabels])
  }

  // Clear all labels (used when switching files or repositories)
  const clearLabels = () => {
    setLabels([])
  }

  // Return all state and handlers for use in components
  return {
    labels,
    showLabelPanel,
    setShowLabelPanel,
    showManualModal,
    setShowManualModal,
    isCreatingManualLabel,
    loadLabelsForFile,
    handleManualLabelClick,
    handleManualLabelSubmit,
    handleLabelEdit,
    handleLabelDelete,
    handleLLMLabelAccept,
    handleLLMLabelReject,
    addLabels,
    clearLabels,
    setSelectedLabelId,
    selectedLabelId,
    closeLabelPanel,
  }
}
