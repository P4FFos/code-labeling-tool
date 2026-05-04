import { useState } from "react";
import { X } from "lucide-react";

// Modal props interface
interface UserPredefinedLabelsModalProps {
  isOpen: boolean;
  onClose: () => void;
  labels: any[];
  onCreateLabel: (labelName: string) => void;
  onDeleteLabel: (labelId: string) => void;
}

// User predefined labels modal component
function UserPredefinedLabelsModal({
  isOpen,
  onClose,
  labels,
  onCreateLabel,
  onDeleteLabel,
}: UserPredefinedLabelsModalProps) {
  const [newLabelText, setNewLabelText] = useState("");

  // Check if modal is open
  if (!isOpen) return null;

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Check if name is empty
    if (!newLabelText.trim()) {
      alert("Label name is required");
      return;
    }

    // Submit the form
    onCreateLabel(newLabelText.trim());
    setNewLabelText("");
  };

  // Handle cancellation
  const handleCancel = () => {
    setNewLabelText("");
    onClose();
  };

  return (
    // Modal overlay
    <div className="modal-overlay" onClick={(e) => { e.stopPropagation(); handleCancel(); }}>
      {/* Modal content */}
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2>Manage User-Predefined Labels</h2>

        {/* Add new label form */}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="labelName">Add New Label</label>
            <div className = "label-name-input">
              <input
                id="labelName"
                type="text"
                value={newLabelText}
                onChange={(e) => setNewLabelText(e.target.value)}
                placeholder="Enter label name"
                autoFocus
              />
              <button type="submit" className="button-submit">
                Add
              </button>
            </div>
          </div>
        </form>

        {/* Existing labels list */}
        <div className="form-group">
          <label>Your Labels</label>
          <div className="labels-list">
            {labels.length === 0 ? (
              <div className="empty-message">
                No labels yet. Add your first label above!
              </div>
            ) : (
              labels.map((label) => (
                <div key={label.id} className="label-item">
                  <span>{label.label}</span>
                  <button
                    type="button"
                    onClick={() => onDeleteLabel(label.id)}
                    className="icon-button"
                    title="Delete label"
                  >
                    <X size={16} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Modal actions */}
        <div className="modal-actions">
          <button
            type="button"
            onClick={handleCancel}
            className="button-cancel"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default UserPredefinedLabelsModal;
