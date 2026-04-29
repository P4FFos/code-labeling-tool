// Code viewer props interface
interface CodeViewerProps {
  selectedFile: any;
  selectedLines: number[];
  handleLineClick: (lineNumber: number, event: React.MouseEvent) => void;
  handleLabelCreation: () => void;
  handleSegmentLabelCreation: () => void;
  handleDeselectAll: () => void;
  handleManualLabelClick: () => void;
  labels: any[];
  setShowLabelPanel: (show: boolean) => void;
  showLabelPanel: boolean;
  loadingWholeFile: boolean;
  loadingSegmentFile: boolean;
}
// Code viewer component
function CodeViewer({
  selectedFile,
  selectedLines,
  handleLineClick,
  handleLabelCreation,
  handleSegmentLabelCreation,
  handleDeselectAll,
  handleManualLabelClick,
  labels,
  setShowLabelPanel,
  showLabelPanel,
  loadingWholeFile,
  loadingSegmentFile,
}: CodeViewerProps) {
  // Get all labels for a line
  const getLabelsForLine = (lineNumber: number) => {
    return labels.filter(
      (label) => lineNumber >= label.startLine && lineNumber <= label.endLine
    );
  };

  // Map label type to tag class
  const getTagClass = (created: string) => {
    const tagMap: Record<string, string> = {
      human: "human-label-tag",
      llm: "llm-label-tag",
      "llm-defined": "llm-label-tag",
      "llm-predefined": "llm-predefined-label-tag",
      "user-predefined": "user-predefined-label-tag",
    };
    return tagMap[created] || "llm-label-tag";
  };

  // Checker for markdown file 
  const isMarkdown = selectedFile?.filename.endsWith(".md") ?? false;
    
  function Header ({ disableLabeling }: { disableLabeling: boolean }) {
    const message = disableLabeling 
      ? "Unable to label markdown file."
      : ""
    return (
      <div className="code-header">
        <span>{selectedFile?.filename || "Select a file"}</span>

        <span title={message}>
            {selectedFile && (
            <button className="btn-anlz-whole" disabled={disableLabeling} onClick={handleLabelCreation}>
                {loadingWholeFile ? "Loading..." : "Analyze Whole File (LLM)"}
            </button>
            )}
        </span>
        {/* Analyze segment button */}
        <span title={message}>
            <button className="btn-anlz-segment" disabled={disableLabeling} onClick={handleSegmentLabelCreation}>
            {loadingSegmentFile ? "Loading..." : "Analyze Segment (LLM)"}
            </button>
        </span>
        {/* Create manual label button */}
        <span title={message}>
            <button className="btn-manual-label" disabled={disableLabeling} onClick={handleManualLabelClick}>Create Manual Label</button>
        </span>
        {/* Toggle label panel button */}
        <button
          className="toggle-panel-btn"
          onClick={() => setShowLabelPanel(!showLabelPanel)}
        >
          Toggle Label Panel
        </button>
        {/* Deselect all button */}
        {selectedLines.length > 0 && (
          <button onClick={handleDeselectAll}>Deselect All</button>
        )}
      </div>
    )
  }

  return (
    // Main container for the code viewer
    <main className="code-viewer">
      {/* Code header */}
      <Header disableLabeling={isMarkdown}>
      </Header>
      {/* Code content */}
      <div className="code-content">
        {selectedFile ? (
          <div className="code-lines">
            {selectedFile.content
              .split("\n")
              .map((line: string, index: number) => {
                const lineNumber = index + 1;
                const lineLabels = getLabelsForLine(lineNumber);
                const labelsStartingHere = lineLabels.filter(
                  (l) => l.startLine === lineNumber
                );
                const labelsEndingHere = lineLabels.filter(
                  (l) => l.endLine === lineNumber
                );

                // Find which label to use for background color (human first, then any other)
                let backgroundLabel = null;
                for (let i = 0; i < lineLabels.length; i++) {
                  if (lineLabels[i].created === "human") {
                    backgroundLabel = lineLabels[i];
                    break;
                  }
                }
                if (!backgroundLabel && lineLabels.length > 0) {
                  backgroundLabel = lineLabels[0];
                }

                // Build class name string
                let className = "code-line";
                if (selectedLines.includes(lineNumber)) {
                  className = className + " selected";
                }
                if (backgroundLabel) {
                  className =
                    className + " " + backgroundLabel.created + "-label";
                }
                for (let i = 0; i < labelsStartingHere.length; i++) {
                  className =
                    className +
                    " " +
                    labelsStartingHere[i].created +
                    "-label-start";
                }
                for (let i = 0; i < labelsEndingHere.length; i++) {
                  className =
                    className +
                    " " +
                    labelsEndingHere[i].created +
                    "-label-end";
                }

                return (
                  <div
                    key={index}
                    className={className}
                    onClick={(e) => handleLineClick(lineNumber, e)}
                  >
                    <span className="line-number">{lineNumber}</span>
                    <span className="line-content">{line}</span>
                    {labelsStartingHere.length > 0 && (
                      <div className="labels-container">
                        {labelsStartingHere.map((labelItem, labelIndex) => (
                          
                          <span
                            key={labelIndex}
                            className={`label ${getTagClass(
                              labelItem.created
                            )}`}
                          >
                            <span className="label-wrapper">
                              {labelItem.label}
                            </span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        ) : (
          <p>Select a file to view its content</p>
        )}
      </div>
    </main>
  );
}

export default CodeViewer;
