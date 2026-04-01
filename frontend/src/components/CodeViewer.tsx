interface CodeViewerProps {
  selectedFile: any
  selectedLines: number[]
  handleLineClick: (lineNumber: number, event: React.MouseEvent) => void
}

function CodeViewer({ selectedFile, selectedLines, handleLineClick }: CodeViewerProps) {
  return (
    <main className="code-viewer">
      <div className="code-header">
        <span>{selectedFile?.filename || 'Select a file'}</span>
        {selectedFile && <button>Analyze</button>}
      </div>
      <div className="code-content">
        {selectedFile ? (
          <div className="code-lines">
            {selectedFile.content.split('\n').map((line: string, index: number) => (
              <div
                key={index}
                className={`code-line ${selectedLines.includes(index + 1) ? 'selected' : ''}`}
                onClick={(e) => handleLineClick(index + 1, e)}
              >
                <span className="line-number">{index + 1}</span>
                <span className="line-content">{line}</span>
              </div>
            ))}
          </div>
        ) : (
          <p>Select a file to view its content</p>
        )}
      </div>
    </main>
  )
}

export default CodeViewer