interface FileExplorerProps {
  files: any[]
  selectedFile: any
  loadFile: (fileId: string) => void
}
// File explorer component
function FileExplorer({ files, selectedFile, loadFile }: FileExplorerProps) {
  return (
    <aside className="file-explorer">
      <h3>Files</h3>
      <ul>
        {/* List of files */}
        {files.map((file) => (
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