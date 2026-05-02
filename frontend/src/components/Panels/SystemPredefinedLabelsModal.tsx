interface SystemPredefinedLabelsModalProps {
  isOpen: boolean;
  onClose: () => void;
  labels: string[];
}

function SystemPredefinedLabelsModal({
  isOpen,
  onClose,
  labels,
}: SystemPredefinedLabelsModalProps) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2>System Predefined Labels</h2>

        <div className="form-group">
          <label>Available Labels ({labels.length})</label>
          <div className="labels-list">
            {labels.length === 0 ? (
              <div className="empty-message">Loading...</div>
            ) : (
              labels.map((label) => (
                <div key={label} className="label-item">
                  <span>{label}</span>
                </div>
              ))
            )}
          </div>
        </div>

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
