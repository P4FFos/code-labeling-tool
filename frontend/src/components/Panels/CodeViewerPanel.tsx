// Code viewer props interface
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
// Code viewer component
function CodeViewer({ selectedFile, selectedLines, handleLineClick, handleLabelCreation, handleSegmentLabelCreation, handleDeselectAll, handleManualLabelClick, labels, setShowLabelPanel, showLabelPanel, loadingWholeFile, loadingSegmentFile }: CodeViewerProps) {
  // Get all labels for a line 
  const getLabelsForLine = (lineNumber: number) => {
    return labels.filter(label => lineNumber >= label.startLine && lineNumber <= label.endLine)
  }

  // Get the primary label to display 
  const getLabelForLine = (lineNumber: number) => {
    return labels.find(label => lineNumber >= label.startLine && lineNumber <= label.endLine)
  }

  return (
    // Main container for the code viewer
    <main className="code-viewer">
      {/* Code header */}
      <div className="code-header">
        <span>{selectedFile?.filename || 'Select a file'}</span>
        {selectedFile && (
          <button onClick={handleLabelCreation}>
            {loadingWholeFile ? 'Loading...' : 'Analyze Whole File (LLM)'}
          </button>
        )}
        {/* Analyze segment button */}
        <button onClick={handleSegmentLabelCreation}>
          {loadingSegmentFile ? 'Loading...' : 'Analyze Segment (LLM)'}
        </button>
        {/* Create manual label button */}
        <button onClick={handleManualLabelClick}>Create Manual Label</button>
        {/* Toggle label panel button */}
        <button className="toggle-panel-btn" onClick={() => setShowLabelPanel(!showLabelPanel)}>Toggle Label Panel</button>
        {/* Deselect all button */}
        {selectedLines.length > 0 && <button onClick={handleDeselectAll}>Deselect All</button>}
      </div>
      {/* Code content */}
      <div className="code-content">
        {selectedFile ? (
          <div className="code-lines">
            {selectedFile.content.split('\n').map((line: string, index: number) => {
              const lineNumber = index + 1
              const lineLabels = getLabelsForLine(lineNumber)
              const label = getLabelForLine(lineNumber)

              // Determine label type for styling
              const hasManual = lineLabels.some(labelItem => labelItem.created === 'manual' || labelItem.created === 'human')
              const hasLLM = lineLabels.some(labelItem => labelItem.created === 'llm')
              const isOverlapping = lineLabels.length > 1

              // Get labels that start or end at this line
              const labelsStartingHere = lineLabels.filter(labelItem => labelItem.startLine === lineNumber)
              const labelsEndingHere = lineLabels.filter(labelItem => labelItem.endLine === lineNumber)

              // Remove duplicate label names (keep only one if same name)
              const uniqueLabels: any[] = []
              const seenLabelNames = new Set<string>()

              // Get unique labels starting at this line
              for (const labelItem of labelsStartingHere) {
                if (!seenLabelNames.has(labelItem.label)) {
                  uniqueLabels.push(labelItem)
                  seenLabelNames.add(labelItem.label)
                }
              }

              //When labels are overlapping, prefer manual
              const labelsToShow = isOverlapping
                ? (uniqueLabels.filter(labelItem => labelItem.created === 'manual' || labelItem.created === 'human').length > 0
                  ? uniqueLabels.filter(labelItem => labelItem.created === 'manual' || labelItem.created === 'human')
                  : uniqueLabels)
                : uniqueLabels
              return (
                //Return the line
                <div
                  key={index}
                  className={`code-line 
                    ${selectedLines.includes(lineNumber) ? 'selected' : ''} 
                    ${label ? 'labeled' : ''} 
                    ${hasManual && !hasLLM ? 'manual-label' : ''}
                    ${hasLLM && !hasManual ? 'llm-label' : ''}
                    ${isOverlapping ? 'overlapping-label' : ''}
                    ${labelsStartingHere.some(l => l.created === 'manual' || l.created === 'human') ? 'manual-label-start' : ''}
                    ${labelsStartingHere.some(l => l.created === 'llm') ? 'llm-label-start' : ''}
                    ${labelsEndingHere.some(l => l.created === 'manual' || l.created === 'human') ? 'manual-label-end' : ''}
                    ${labelsEndingHere.some(l => l.created === 'llm') ? 'llm-label-end' : ''}`}
                  onClick={(e) => handleLineClick(lineNumber, e)}
                >
                  {/* Return the line number */}
                  <span className="line-number">{lineNumber}</span>
                  {/* Return the line content */}
                  <span className="line-content">{line}</span>
                  {/* Return the labels */}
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