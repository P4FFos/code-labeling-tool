import { useState } from 'react'

// Props for the file explorer panel
interface FileExplorerProps {
  files: any[]
  selectedFile: any
  loadFile: (fileId: string) => void
}
// File explorer component
function FileExplorer({ files, selectedFile, loadFile }: FileExplorerProps) {
  // Search query for filtering files
  const [searchQuery, setSearchQuery] = useState('')

  // Filter files based on search query 
  const filteredFiles = files.filter(file => file.filename.toLowerCase().startsWith(searchQuery.toLowerCase()))

  return (
    <aside className="file-explorer">
      <h3>Files</h3>
      {/* Search input for filtering files */}
      <input className="search-input"
        type="text"
        placeholder="Enter file name"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
      />
      <ul id="file-list">
        {/* List of filtered files */}
        {filteredFiles.map((file) => (
          <li
            key={file.id}
            onClick={() => loadFile(file.id)}
            className={selectedFile?.id === file.id ? 'active' : ''}
          >
            {/* File name */}
            {file.filename}
          </li>
        ))}
      </ul>
    </aside>
  )
}

export default FileExplorer