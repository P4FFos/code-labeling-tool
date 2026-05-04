import { useState } from 'react'

// Custom hook for file explorer panel visibility state
export function useFileExplorer() {
  // Track whether the file explorer panel is visible
  const [showFileExplorer, setShowFileExplorer] = useState(true)

  // Hide the file explorer panel
  const closeFileExplorer = () => setShowFileExplorer(false)

  // Return state and handlers for use in components
  return {
    showFileExplorer,
    setShowFileExplorer,
    closeFileExplorer,
  }
}