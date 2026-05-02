import { useState } from 'react'
 
export function useFileExplorer() {
  const [showFileExplorer, setShowFileExplorer] = useState(true)
 
  const closeFileExplorer = () => setShowFileExplorer(false)
 
  return {
    showFileExplorer,
    setShowFileExplorer,
    closeFileExplorer,
  }
}