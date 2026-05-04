import LoadingLLM from "../llmLoadingComponent";
import { Play, Plus, Tags, Eraser} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import SystemPredefinedLabelsModal from "./SystemPredefinedLabelsModal";
import UserPredefinedLabelsModal from "./UserPredefinedLabelsModal";
// Code viewer props interface
interface CodeViewerProps {
  selectedFile: any;
  selectedLines: number[];
  handleLineClick: (lineNumber: number, event: React.MouseEvent) => void;
  handleDeselectAll: () => void;
  labels: any[];
  loadingWholeFile: boolean;
  loadingSegmentFile: boolean;
  onLabelBadgeClick: (labelId: string) => void;
  handleAnalyzeWhole: () => void;
  handleAnalyzeSegment: () => void;
  handleManualLabel: () => void;
  userId: string;
  userSuggestedLabels: any[];
  systemPredefinedLabels: string[];
  loadUserSuggestedLabels: (userId: string) => void;
  loadSystemPredefinedLabels: () => void;
  createUserPredefinedLabel: (userId: string, labelName: string) => void;
  deleteUserPredefinedLabel: (userId: string, labelId: string) => void;
}
// Code viewer component
function CodeViewer({
  selectedFile,
  selectedLines,
  handleLineClick,
  handleDeselectAll,
  labels,
  loadingWholeFile,
  loadingSegmentFile,
  onLabelBadgeClick,
  handleAnalyzeWhole,
  handleAnalyzeSegment,
  handleManualLabel,
  userId,
  userSuggestedLabels,
  systemPredefinedLabels,
  loadUserSuggestedLabels,
  loadSystemPredefinedLabels,
  createUserPredefinedLabel,
  deleteUserPredefinedLabel,
}: CodeViewerProps) {
  // Get all labels for a line
  const getLabelsForLine = (lineNumber: number) => {
    return labels.filter(
      (label) => lineNumber >= label.startLine && lineNumber <= label.endLine,
    )
  }
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuOpen) return
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [menuOpen])

  const [labelsMenuOpen, setLabelsMenuOpen] = useState(false)
  const labelsMenuRef = useRef<HTMLDivElement>(null)
  const [showSystemModal, setShowSystemModal] = useState(false)
  const [showUserModal, setShowUserModal] = useState(false)

  useEffect(() => {
    if (labelsMenuOpen || showSystemModal || showUserModal) {
      loadSystemPredefinedLabels()
      loadUserSuggestedLabels(userId)
    }
  }, [labelsMenuOpen, showSystemModal, showUserModal])

  useEffect(() => {
    if (!labelsMenuOpen) return
    const handleClickOutside = (event: MouseEvent) => {
      if (labelsMenuRef.current && !labelsMenuRef.current.contains(event.target as Node)) {
        setLabelsMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [labelsMenuOpen])

  // Map label creation type to CSS tag class for visual styling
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

  return (
    // Main container for the code viewer
    <main className="code-viewer">
      {/* Code header */}
      <div className="code-header">
        <span>{selectedFile ? selectedFile.filename : "Select a file"}</span>
        {selectedFile && !isLabelingDisabled && (
          <>
            <LoadingLLM isLoading={loadingWholeFile || loadingSegmentFile} />
            <div className="action-menu-wrapper" ref={menuRef}>
              {/* Deselect all button */}
              {selectedLines.length > 0 && (
                <button title="Deselect All" className="deselect-button" onClick={handleDeselectAll}> <Eraser size ={18} /> Deselect Line</button>
              )}
              <button
                onClick={handleManualLabel}
                title="Manual Label"
                className="manual-label-btn"
              >
                <Plus size={18} /> Manual label
              </button>
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                title="Run action"
                className="run-button"
              >
                <Play size={18} /> Run analysis
              </button>
              {menuOpen && (
                <div className="action-menu">
                  <button onClick={() => { handleAnalyzeWhole(); setMenuOpen(false); }}>
                    Whole File (LLM)
                  </button>
                  <button onClick={() => { handleAnalyzeSegment(); setMenuOpen(false); }}>
                    Segment (LLM)
                  </button>
                </div>
              )}
            </div>
            <div className="action-menu-wrapper" ref={labelsMenuRef}>
              <button
                onClick={() => setLabelsMenuOpen(!labelsMenuOpen)}
                title="Predefined Labels"
                className="labels-menu-btn"
              >
                <Tags size={18} /> Predefined Labels
              </button>
              {labelsMenuOpen && (
                <div className="labels-dropdown">
                  <div className="labels-dropdown-section">
                    <h4>System Predefined</h4>
                    <button
                      className="labels-view-btn"
                      onClick={() => { setShowSystemModal(true); setLabelsMenuOpen(false); }}
                    >
                      View All ({systemPredefinedLabels.length})
                    </button>
                  </div>
                  <div className="labels-dropdown-section">
                    <h4>User Predefined</h4>
                    <button
                      className="labels-view-btn"
                      onClick={() => { setShowUserModal(true); setLabelsMenuOpen(false); }}
                    >
                      View All ({userSuggestedLabels.length})
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
      {/* Code content */}
      <div className="code-content">
        {selectedFile ? (
          <div className="code-lines">
            {/* Render each line of the file with labels and styling */}
            {selectedFile.content
              .split("\n")
              .map((line: string, index: number) => {
                const lineNumber = index + 1;
                // Get all labels that span this line
                const lineLabels = getLabelsForLine(lineNumber);
                // Labels that start on this line (for border-top styling)
                const labelsStartingHere = lineLabels.filter(
                  (l) => l.startLine === lineNumber,
                );
                // Labels that end on this line (for border-bottom styling)
                const labelsEndingHere = lineLabels.filter(
                  (l) => l.endLine === lineNumber,
                );

                // Determine background color priority: human labels first, then any other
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
                  // Unconfirmed LLM labels get a different background style
                  if (backgroundLabel.approved === false && isLLMType) {
                    className =
                      className + " " + backgroundLabel.created + "-label-unconfirmed";
                  } else {
                    className =
                      className + " " + backgroundLabel.created + "-label";
                  }
                }
                // Add selected state if line is in current selection
                if (selectedLines.includes(lineNumber)) {
                  className = className + " selected";
                }
                // Add start-border classes for labels beginning on this line
                for (let i = 0; i < labelsStartingHere.length; i++) {
                  className =
                    className +
                    " " +
                    labelsStartingHere[i].created +
                    "-label-start";
                }
                // Add end-border classes for labels ending on this line
                for (let i = 0; i < labelsEndingHere.length; i++) {
                  className =
                    className +
                    " " +
                    labelsEndingHere[i].created +
                    "-label-end";
                }

                // Render the line with line number, content, and label badges
                return (
                  <div
                    key={index}
                    className={className}
                    onClick={(e) => handleLineClick(lineNumber, e)}
                  >
                    <span className="line-number">{lineNumber}</span>
                    <span className="line-content">{line}</span>
                    {/* Render label badges for labels starting on this line */}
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
        ) : null}
      </div>
      <SystemPredefinedLabelsModal
        isOpen={showSystemModal}
        onClose={() => setShowSystemModal(false)}
        labels={systemPredefinedLabels}
      />
      <UserPredefinedLabelsModal
        isOpen={showUserModal}
        onClose={() => setShowUserModal(false)}
        labels={userSuggestedLabels}
        onCreateLabel={(name: string) => createUserPredefinedLabel(userId, name)}
        onDeleteLabel={(id: string) => deleteUserPredefinedLabel(userId, id)}
      />
    </main>
  );
}

export default CodeViewer;
