import { useEffect, useState } from "react";
import { useUserSuggestedLabels } from "../../hooks/useUserSuggestedLabels";
import UserPredefinedLabelsModal from "./UserPredefinedLabelsModal";

// Modal props interface
interface LLMAnalyzeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAnalyze: (
    labelType: "llm-defined" | "llm-predefined" | "user-predefined"
  ) => void;
  analysisType: "whole" | "segment";
  userId: string;
}

// LLM Analyze modal component
function LLMAnalyzeModal({
  isOpen,
  onClose,
  onAnalyze,
  analysisType,
  userId,
}: LLMAnalyzeModalProps) {
  const [selectedMode, setSelectedMode] = useState<
    "llm-defined" | "llm-predefined" | "user-predefined"
  >("llm-defined");
  const [showLabelsModal, setShowLabelsModal] = useState(false);

  const {
    userSuggestedLabels,
    loadUserSuggestedLabels,
    createUserPredefinedLabel,
    deleteUserPredefinedLabel,
  } = useUserSuggestedLabels();

  // Load user-suggested labels when modal opens
  useEffect(() => {
    if (isOpen) loadUserSuggestedLabels(userId);
  }, [isOpen, userId]);

  // Check if modal is open
  if (!isOpen) return null;

  // Handle analyze button click
  const handleAnalyze = () => {
    const modeText =
      selectedMode === "llm-defined"
        ? "Regular"
        : selectedMode === "llm-predefined"
        ? "System Predefined Labels"
        : "User Predefined Labels";

    const confirmMessage = `Start ${
      analysisType === "whole" ? "whole file" : "segment"
    } analysis with ${modeText}?`;

    if (confirm(confirmMessage)) {
      onAnalyze(selectedMode);
      onClose();
    }
  };

  return (
    // Modal overlay
    <div className="modal-overlay" onClick={onClose}>
      {/* Modal content */}
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2>Select Label Mode</h2>

        {/* Mode selection */}
        <label className={`llm-mode-card ${selectedMode === "llm-defined" ? "selected" : ""}`}>
          <div className="llm-mode-card-content">
            <div className="llm-mode-card-title">Regular</div>
            <p className="llm-mode-card-description">
              LLM generates custom labels based on code analysis
            </p>
          </div>
          <input
            type="radio"
            name="labelMode"
            value="llm-defined"
            checked={selectedMode === "llm-defined"}
            onChange={(e) => setSelectedMode(e.target.value as any)}
            className="llm-mode-card-radio"
          />
        </label>

        <label className={`llm-mode-card ${selectedMode === "llm-predefined" ? "selected" : ""}`}>
          <div className="llm-mode-card-content">
            <div className="llm-mode-card-title">System Predefined Labels</div>
            <p className="llm-mode-card-description">
              LLM selects from predefined system labels
            </p>
          </div>
          <input
            type="radio"
            name="labelMode"
            value="llm-predefined"
            checked={selectedMode === "llm-predefined"}
            onChange={(e) => setSelectedMode(e.target.value as any)}
            className="llm-mode-card-radio"
          />
        </label>

        <label className={`llm-mode-card ${selectedMode === "user-predefined" ? "selected" : ""}`}>
          <div className="llm-mode-card-content">
            <div className="llm-mode-card-title">User Predefined Labels</div>
            <p className="llm-mode-card-description">
              LLM selects from your custom labels
            </p>
          </div>
          <input
            type="radio"
            name="labelMode"
            value="user-predefined"
            checked={selectedMode === "user-predefined"}
            onChange={(e) => setSelectedMode(e.target.value as any)}
            className="llm-mode-card-radio"
          />
        </label>

        {/* Manage user-predefined labels (only shown when mode selected) */}
        {selectedMode === "user-predefined" && (
          <button
            type="button"
            className="manage-labels-button"
            onClick={() => setShowLabelsModal(true)}
          >
            Manage Labels ({userSuggestedLabels.length})
          </button>
        )}

        {/* Modal actions */}
        <div className="modal-actions">
          <button type="button" onClick={onClose} className="button-cancel">
            Cancel
          </button>
          <button
            type="button"
            onClick={handleAnalyze}
            className="button-submit"
          >
            Analyze
          </button>
        </div>
      </div>

      {/* Nested modal: manage user-predefined labels */}
      <UserPredefinedLabelsModal
        isOpen={showLabelsModal}
        onClose={() => setShowLabelsModal(false)}
        labels={userSuggestedLabels}
        onCreateLabel={(name: string) => createUserPredefinedLabel(userId, name)}
        onDeleteLabel={(id: string) => deleteUserPredefinedLabel(userId, id)}
      />
    </div>
  );
}

export default LLMAnalyzeModal;
