interface FileExplorerProps {
  files: any[]
  selectedFile: any
  loadFile: (fileId: string) => void
}

function FileExplorer({ files, selectedFile, loadFile }: FileExplorerProps) {
  return (
    <aside className="file-explorer">
      <h3>Files</h3>
      <ul>
        {files.map((file) => (
          <li
            key={file.id}
            onClick={() => loadFile(file.id)}
            className={selectedFile?.id === file.id ? 'active' : ''}
          >
            {file.filename}
          </li>
        ))}
      </ul>
    </aside>
  )
}
export default FileExplorer 