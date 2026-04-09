import { useState } from 'react'

interface ManualLabelModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (name: string, description: string) => void
  startLine: number
  endLine: number
  isLoading?: boolean
}

function ManualLabelModal({ isOpen, onClose, onSubmit, startLine, endLine, isLoading = false }: ManualLabelModalProps) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!name.trim()) {
      alert('Label name is required')
      return
    }

    onSubmit(name.trim(), description.trim())
    setName('')
    setDescription('')
  }

  const handleCancel = () => {
    setName('')
    setDescription('')
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={handleCancel}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2>Create Manual Label</h2>
        <form onSubmit={handleSubmit}>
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

          <div className="form-group">
            <label>Line Range</label>
            <div className="line-range-display">
              <input type="number" value={startLine} readOnly />
              <span>to</span>
              <input type="number" value={endLine} readOnly />
            </div>
          </div>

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
