interface CodeViewerProps {
  selectedFile: any
  selectedLines: number[]
  handleLineClick: (lineNumber: number, event: React.MouseEvent) => void
  handleLabelCreation: () => void
  handleSegmentLabelCreation: () => void
  handleDeselectAll: () => void
  handleManualLabelClick: () => void
  labels: any[]
  setShowLabelPanel: (show: boolean) => void
  showLabelPanel: boolean
  loadingWholeFile: boolean
  loadingSegmentFile: boolean
}

function CodeViewer({ selectedFile, selectedLines, handleLineClick, handleLabelCreation, handleSegmentLabelCreation, handleDeselectAll, handleManualLabelClick, labels, setShowLabelPanel, showLabelPanel, loadingWholeFile, loadingSegmentFile }: CodeViewerProps) {
  // Get all labels for a line (to support overlapping)
  const getLabelsForLine = (lineNumber: number) => {
    return labels.filter(label => lineNumber >= label.startLine && lineNumber <= label.endLine)
  }

  // Get the primary label to display (first one)
  const getLabelForLine = (lineNumber: number) => {
    return labels.find(label => lineNumber >= label.startLine && lineNumber <= label.endLine)
  }

  return (
    <main className="code-viewer">
      <div className="code-header">
        <span>{selectedFile?.filename || 'Select a file'}</span>
        {selectedFile && (
          <button onClick={handleLabelCreation}>
            {loadingWholeFile ? 'Loading...' : 'Analyze Whole File (LLM)'}
          </button>
        )}

        <button onClick={handleSegmentLabelCreation}>
          {loadingSegmentFile ? 'Loading...' : 'Analyze Segment (LLM)'}
        </button>

        <button onClick={handleManualLabelClick}>Create Manual Label</button>
        <button className="toggle-panel-btn" onClick={() => setShowLabelPanel(!showLabelPanel)}>Toggle Label Panel</button>
        {selectedLines.length > 0 && <button onClick={handleDeselectAll}>Deselect All</button>}

      </div>
      <div className="code-content">
        {selectedFile ? (
          <div className="code-lines">
            {selectedFile.content.split('\n').map((line: string, index: number) => {
              const lineNumber = index + 1
              const lineLabels = getLabelsForLine(lineNumber)
              const label = getLabelForLine(lineNumber)
              const prevLabel = getLabelForLine(lineNumber - 1)

              // Determine label type for styling
              const hasManual = lineLabels.some(labelItem => labelItem.created === 'manual' || labelItem.created === 'human')
              const hasLLM = lineLabels.some(labelItem => labelItem.created === 'llm')
              const isOverlapping = lineLabels.length > 1

              // Get labels that start at this line
              const labelsStartingHere = lineLabels.filter(labelItem => labelItem.startLine === lineNumber)
              const labelsEndingOnPrevLine = labels.filter(labelItem => labelItem.endLine === lineNumber - 1)

              // Remove duplicate label names (keep only one if same name)
              const uniqueLabels: any[] = []
              const seenLabelNames = new Set<string>()

              for (const labelItem of labelsStartingHere) {
                if (!seenLabelNames.has(labelItem.label)) {
                  uniqueLabels.push(labelItem)
                  seenLabelNames.add(labelItem.label)
                }
              }

              // Show labels: when overlapping, prefer manual; if no manual, show unique LLM
              const labelsToShow = isOverlapping
                ? (uniqueLabels.filter(labelItem => labelItem.created === 'manual' || labelItem.created === 'human').length > 0
                  ? uniqueLabels.filter(labelItem => labelItem.created === 'manual' || labelItem.created === 'human')
                  : uniqueLabels)
                : uniqueLabels

              return (
                <div
                  key={index}
                  className={`code-line 
                    ${selectedLines.includes(lineNumber) ? 'selected' : ''} 
                    ${label ? 'labeled' : ''} 
                    ${hasManual && !hasLLM ? 'manual-label' : ''}
                    ${hasLLM && !hasManual ? 'llm-label' : ''}
                    ${isOverlapping ? 'overlapping-label' : ''}
                    ${(labelsStartingHere.length > 0 || labelsEndingOnPrevLine.length > 0) ? 'label-boundary' : ''}`}
                  onClick={(e) => handleLineClick(lineNumber, e)}
                >
                  <span className="line-number">{lineNumber}</span>
                  <span className="line-content">{line}</span>
                  {labelsToShow.length > 0 && (
                    <div className="labels-container">
                      {labelsToShow.map((labelItem, labelIndex) => (
                        <span key={labelIndex} className={`label ${labelItem.created === 'manual' || labelItem.created === 'human' ? 'manual-label-tag' : 'llm-label-tag'}`}>
                          {labelItem.label}
                        </span>
                      ))}
                    </div>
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