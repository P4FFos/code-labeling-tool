import { useState } from 'react'

// Custom hook for LLM analysis operations
export function useLLM() {
  const URL = import.meta.env.VITE_URL || import.meta.env.VITE_LLM_URL;
  // Loading state for whole file analysis
  const [loadingWholeFile, setLoadingWholeFile] = useState(false)

  // Loading state for segment analysis
  const [loadingSegmentFile, setLoadingSegmentFile] = useState(false)

  // Handle whole file LLM analysis
  const handleLabelCreation = async (
    selectedFile: any,
    onLabelsAdd: (labels: any[]) => void,
    labelType: 'llm-defined' | 'llm-predefined' | 'user-predefined' = 'llm-defined',
    userId?: string
  ) => {
    if (!selectedFile) {
      alert('No file selected')
      return
    }

    setLoadingWholeFile(true)

    try {
      const requestBody: any = {
        fileId: selectedFile.id,
        analyzeWholeFile: true,
        labelType
      }

      if (labelType === 'user-predefined' && userId) {
        requestBody.userId = userId
      }

      const response = await fetch(`${URL}/api/llm/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      })
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Unknown error' }))
        throw new Error(errorData.message || 'Failed to analyze file')
      }
      const data = await response.json()
      const formattedLabels = data.labels.map((label: any) => ({
        ...label,
        startLine: label.segment.startLine,
        endLine: label.segment.endLine,
      }))
      onLabelsAdd(formattedLabels)
      alert('File analyzed successfully!')
    } catch (error: any) {
      alert('Failed to analyze file: ' + (error.message || 'Unknown error'))
      console.error('LLM Analysis Error:', error)
    } finally {
      setLoadingWholeFile(false)
    }
  }

  // Handle segment LLM analysis
  const handleSegmentLabelCreation = async (
    selectedFile: any,
    selectedLines: number[],
    onLabelsAdd: (labels: any[]) => void,
    onDeselectAll: () => void,
    labelType: 'llm-defined' | 'llm-predefined' | 'user-predefined' = 'llm-defined',
    userId?: string
  ) => {
    if (!selectedFile) {
      alert('No file selected')
      return
    }
    if (selectedLines.length === 0) {
      alert('Please select lines first')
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

    setLoadingSegmentFile(true)

    try {
      const requestBody: any = {
        fileId: selectedFile.id,
        analyzeWholeFile: false,
        startLine,
        endLine,
        labelType
      }

      if (labelType === 'user-predefined' && userId) {
        requestBody.userId = userId
      }

      const response = await fetch(`${URL}/api/llm/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      })
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Unknown error' }))
        throw new Error(errorData.message || 'Failed to analyze segment')
      }
      const data = await response.json()
      const formattedLabels = data.labels.map((label: any) => ({
        ...label,
        startLine: label.segment.startLine,
        endLine: label.segment.endLine,
      }))
      onLabelsAdd(formattedLabels)
      onDeselectAll()
      alert('Segment analyzed successfully!')
    } catch (error: any) {
      alert('Failed to analyze segment: ' + (error.message || 'Unknown error'))
      console.error('LLM Segment Analysis Error:', error)
    } finally {
      setLoadingSegmentFile(false)
    }
  }

  // Return state and handlers for use in components
  return {
    loadingWholeFile,
    loadingSegmentFile,
    handleLabelCreation,
    handleSegmentLabelCreation,
  }
}
