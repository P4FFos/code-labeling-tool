interface CodeViewerProps {
  selectedFile: any
  selectedLines: number[]
  handleLineClick: (lineNumber: number, event: React.MouseEvent) => void
  handleLabelCreation: () => void
  handleSegmentLabelCreation: () => void
  handleDeselectAll: () => void
  labels: any[]
}

function CodeViewer({ selectedFile, selectedLines, handleLineClick, handleLabelCreation, handleSegmentLabelCreation, handleDeselectAll, labels }: CodeViewerProps) {
  const getLabelForLine = (lineNumber: number) => {
    return labels.find(label => lineNumber >= label.startLine && lineNumber <= label.endLine)
  }

  return (
    <main className="code-viewer">
      <div className="code-header">
        <span>{selectedFile?.filename || 'Select a file'}</span>
        {selectedFile && <button onClick={handleLabelCreation}>Analyze Whole File</button>}
        <button onClick={handleSegmentLabelCreation}>Analyze Segment</button>
        {selectedLines.length > 0 && <button onClick={handleDeselectAll}>Deselect All</button>}
      </div>
      <div className="code-content">
        {selectedFile ? (
          <div className="code-lines">
            {selectedFile.content.split('\n').map((line: string, index: number) => {
              const lineNumber = index + 1
              const label = getLabelForLine(lineNumber)
              const prevLabel = getLabelForLine(lineNumber - 1)

              return (
                <div
                  key={index}
                  className={`code-line 
                    ${selectedLines.includes(lineNumber) ? 'selected' : ''} 
                    ${label ? 'labeled' : ''} 
                    ${label?.isSegment ? 'segment-labeled' : ''}
                    ${label && prevLabel && label !== prevLabel ? 'label-boundary' : ''}`}
                  onClick={(e) => handleLineClick(lineNumber, e)}
                >
                  <span className="line-number">{lineNumber}</span>
                  <span className="line-content">{line}</span>
                  {label && lineNumber === label.startLine && (
                    <span className="label">
                      <button className="label-button">{label.label}</button>
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        ) : (
          <p>Select a file to view its content</p>
        )}
      </div>
    </main>
  )
}

export default CodeViewer