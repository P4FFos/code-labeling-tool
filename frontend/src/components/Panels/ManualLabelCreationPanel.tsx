import { useState } from 'react'
// Manual label modal props interface
interface ManualLabelModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (name: string, description: string) => void
  startLine: number
  endLine: number
  isLoading?: boolean
}
// Manual label modal component
function ManualLabelModal({ isOpen, onClose, onSubmit, startLine, endLine, isLoading = false }: ManualLabelModalProps) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  // Check if modal is open
  if (!isOpen) return null
  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Check if name is empty
    if (!name.trim()) {
      alert('Label name is required')
      return
    }
    // Submit the form
    onSubmit(name.trim(), description.trim())
    setName('')
    setDescription('')
  }
  // Handle cancellation
  const handleCancel = () => {
    setName('')
    setDescription('')
    onClose()
  }

  return (
    // Modal overlay
    <div className="modal-overlay" onClick={handleCancel}>
      {/* Modal content */}
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2>Create Manual Label</h2>
        <form onSubmit={handleSubmit}>
          {/* Label name */}
          <div className="form-group">
            <label htmlFor="labelName">Label Name *</label>
            <input
              id="labelName"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter label name"
              autoFocus
            />
          </div>

          {/* Label description */}
          <div className="form-group">
            <label htmlFor="labelDescription">Description</label>
            <textarea
              id="labelDescription"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter description (optional)"
              rows={4}
            />
          </div>

          {/* Line range */}
          <div className="form-group">
            <label>Line Range</label>
            <div className="line-range-display">
              <input type="number" value={startLine} readOnly />
              <span>to</span>
              <input type="number" value={endLine} readOnly />
            </div>
          </div>

          {/* Modal actions */}
          <div className="modal-actions">
            <button type="button" onClick={handleCancel} className="button-cancel" disabled={isLoading}>
              Cancel
            </button>
            <button type="submit" className="button-submit" disabled={isLoading}>
              {isLoading ? 'Creating...' : 'Create Label'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ManualLabelModal
