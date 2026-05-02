import { useState } from 'react'
interface FileExplorerProps {
  files: any[]
  selectedFile: any
  loadFile: (fileId: string) => void
}
// File explorer component
function FileExplorer({ files, selectedFile, loadFile }: FileExplorerProps) {
  const [searchQuery, setSearchQuery] = useState('')
  
  const filteredFiles = files.filter(file => file.filename.toLowerCase().startsWith(searchQuery.toLowerCase()))
  
  return (
    <aside className="file-explorer">
      <h3>Files</h3>
    <input className="search-input"
      type="text" 
      placeholder="Enter file name" 
      value={searchQuery}
      onChange={(e) => setSearchQuery(e.target.value)}
      
    />
      <ul id="file-list">
        {/* List of files */}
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