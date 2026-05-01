import LoadingLLM from "../llmLoadingComponent";
import { PanelRightOpen, PanelRightClose, Play } from "lucide-react";
import { useState } from "react";
// Code viewer props interface
interface CodeViewerProps {
  selectedFile: any;
  selectedLines: number[];
  handleLineClick: (lineNumber: number, event: React.MouseEvent) => void;
  handleDeselectAll: () => void;
  labels: any[];
  setShowLabelPanel: (show: boolean) => void;
  showLabelPanel: boolean;
  loadingWholeFile: boolean;
  loadingSegmentFile: boolean;
  onLabelBadgeClick: (labelId: string) => void;
  handleAnalyzeWhole: () => void;
  handleAnalyzeSegment: () => void;
  handleManualLabel: () => void;
}
// Code viewer component
function CodeViewer({
  selectedFile,
  selectedLines,
  handleLineClick,
  handleDeselectAll,
  labels,
  setShowLabelPanel,
  showLabelPanel,
  loadingWholeFile,
  loadingSegmentFile,
  onLabelBadgeClick,
  handleAnalyzeWhole,
  handleAnalyzeSegment,
  handleManualLabel,
}: CodeViewerProps) {
  // Get all labels for a line
  const getLabelsForLine = (lineNumber: number) => {
    return labels.filter(
      (label) => lineNumber >= label.startLine && lineNumber <= label.endLine,
    )
  }
  const [menuOpen, setMenuOpen] = useState(false)
  
  // Map label type to tag class
  const getTagClass = (created: string) => {
    const tagMap: Record<string, string> = {
      human: "human-label-tag",
      llm: "llm-label-tag",
      "llm-defined": "llm-label-tag",
      "llm-predefined": "llm-predefined-label-tag",
      "user-predefined": "user-predefined-label-tag",
    }
    return tagMap[created] || "llm-label-tag"
  }

  // Checker for markdown file 
  const isLabelingDisabled = selectedFile?.filename.endsWith(".md") ?? true;
    
  function CodeHeader ({ disableLabeling }: { disableLabeling: boolean }) {
    return (
      <div className="code-header">
        <span>{selectedFile?.filename || "Select a file"}</span>
        {selectedFile && !disableLabeling && (
          <>
            <div className="action-menu-wrapper">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                title="Run action"
                className="run-button"
              >
                <Play size={18} />
              </button>
              {menuOpen && (
                <div className="action-menu">
                  <button onClick={() => { handleAnalyzeWhole(); setMenuOpen(false); }}>
                    Whole File (LLM)
                  </button>
                  <button onClick={() => { handleAnalyzeSegment(); setMenuOpen(false); }}>
                    Segment (LLM)
                  </button>
                  <button onClick={() => { handleManualLabel(); setMenuOpen(false); }}>
                    Manual Label
                  </button>
                </div>
              )}
            </div>
              <LoadingLLM isLoading={loadingWholeFile || loadingSegmentFile} />
          </>
        )}
        {/* Toggle label panel button */}
        <button
          className="toggle-panel-button"
          onClick={() => setShowLabelPanel(!showLabelPanel)}
          title={showLabelPanel ? "Hide Label Panel" : "Show Label Panel"}
        >
          {showLabelPanel ? <PanelRightClose /> : <PanelRightOpen />}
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
      <CodeHeader disableLabeling={isLabelingDisabled}>
      </CodeHeader>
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
                  (l) => l.startLine === lineNumber,
                );
                const labelsEndingHere = lineLabels.filter(
                  (l) => l.endLine === lineNumber,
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
                if (backgroundLabel) {
                  const isLLMType =
                    backgroundLabel.created === "llm" ||
                    backgroundLabel.created === "llm-predefined" ||
                    backgroundLabel.created === "user-predefined";
                  if (backgroundLabel.approved === false && isLLMType) {
                    className = className + " unconfirmed-label";
                  } else {
                    className =
                      className + " " + backgroundLabel.created + "-label";
                  }
                }
                if (selectedLines.includes(lineNumber)) {
                  className = className + " selected";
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
                            className={`label ${getTagClass(labelItem.created)}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              onLabelBadgeClick(labelItem.id);
                            }}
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
