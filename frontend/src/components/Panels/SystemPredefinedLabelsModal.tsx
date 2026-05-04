// Props for the system predefined labels modal
interface SystemPredefinedLabelsModalProps {
  isOpen: boolean;
  onClose: () => void;
  labels: string[];
}

// Convert snake_case enum value to Title Case for display
function formatLabel(raw: string): string {
  return raw
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

// Modal displaying system predefined labels available for LLM analysis
function SystemPredefinedLabelsModal({
  isOpen,
  onClose,
  labels,
}: SystemPredefinedLabelsModalProps) {
  // Don't render if modal is closed
  if (!isOpen) return null;

  return (
    // Modal overlay - closes modal when clicked
    <div className="modal-overlay" onClick={onClose}>
      {/* Modal content */}
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2>System Predefined Labels</h2>

        {/* Labels list section */}
        <div className="form-group">
          <label>Available Labels ({labels.length})</label>
          <div className="labels-list">
            {labels.length === 0 ? (
              <div className="empty-message">Loading...</div>
            ) : (
              labels.map((label) => (
                <div key={label} className="label-item">
                  <span>{formatLabel(label)}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Modal actions */}
        <div className="modal-actions">
          <button type="button" onClick={onClose} className="button-cancel">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default SystemPredefinedLabelsModal;
