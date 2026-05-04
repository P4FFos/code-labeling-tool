import { useState, useRef, useEffect } from "react"
// Label info component
interface LabelInfoProps {
    labels: any[]
    onEditLabelPanel: (index: number, updatedLabel: any) => void
    onDeleteLabel: (index: number, onComplete?: () => void) => void
    onAcceptLabel: (index: number, onComplete?: () => void) => void
    onRejectLabel: (index: number, onComplete?: () => void) => void
    selectedLabelId: string | null
}
// Label info component
function LabelInfo({ labels, onEditLabelPanel, onDeleteLabel, onAcceptLabel, onRejectLabel, selectedLabelId }: LabelInfoProps) {
    // States for label editing
    const [editingIndex, setEditingIndex] = useState<number | null>(null)
    const [editedName, setEditedName] = useState('')
    const [editedDescription, setEditedDescription] = useState('')
    const [deletingIndex, setDeletingIndex] = useState<number | null>(null)
    const [savingIndex, setSavingIndex] = useState<number | null>(null)
    const [acceptingIndex, setAcceptingIndex] = useState<number | null>(null)
    const [rejectingIndex, setRejectingIndex] = useState<number | null>(null)
    const selectedLabelRef = useRef<HTMLDivElement>(null)

    // Scroll selected label into view when label ID changes
    useEffect(() => {
        if (selectedLabelId && selectedLabelRef.current) {
            selectedLabelRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
        }
    }, [selectedLabelId])
    // Handle edit button click
    const handleEditClick = (index: number, label: any) => {
        setEditingIndex(index)
        setEditedName(label.label)
        setEditedDescription(label.description)
    }
    // Handle save button click
    const handleEditSave = async (index: number) => {
        setSavingIndex(index)
        await onEditLabelPanel(index, { label: editedName, description: editedDescription })
        setSavingIndex(null)
        setEditingIndex(null)
        setEditedName('')
        setEditedDescription('')
    }
    // Handle cancel button click
    const handleEditCancel = () => {
        setEditingIndex(null)
        setEditedName('')
        setEditedDescription('')
    }
    // Get badge text for label type
    const getBadgeText = (created: string) => {
        if (created === 'llm') return 'LLM'
        if (created === 'llm-predefined') return 'LLM-def'
        if (created === 'user-predefined') return 'User-def'
        if (created === 'human') return 'Human'
        return ''
    }
    // Check if label needs approval
    const needsApproval = (label: any) => {
        const isLLMType = label.created === 'llm' || label.created === 'llm-predefined' || label.created === 'user-predefined'
        const notApproved = label.approved === false
        return isLLMType && notApproved
    }
    return (
        // Label panel
        <aside className="label-panel">
            <h3 id="label-info-panel-title">Label Information</h3>
            {/* Labels list */}
            <div className="labels-list">
                {/* No labels message */}
                {labels.length === 0 ? (
                    <p className="hint">The are currently no labels for this file.</p>
                ) : (
                    // Labels list
                    labels.map((label: any, index: number) => (
                        <div
                            key={index}
                            ref={label.id === selectedLabelId ? selectedLabelRef : null}
                            className={`label-item ${label.created ?? ''} ${label.id === selectedLabelId ? 'selected' : ''} ${editingIndex === index ? 'editing' : ''}`}
                        >
                            {/* Edit label */}
                            {editingIndex === index ? (
                                <div className="label-edit-form">
                                    <div className="form-group">
                                        <label>Label Name</label>
                                        <input type="text" value={editedName} onChange={(e) => setEditedName(e.target.value)} placeholder="Label Name" />
                                    </div>
                                    <div className="form-group">
                                        <label>Description</label>
                                        <textarea value={editedDescription} onChange={(e) => setEditedDescription(e.target.value)} placeholder="Description" />
                                    </div>
                                    <div className="label-actions">
                                        <button onClick={(e) => { e.stopPropagation(); handleEditSave(index); }} disabled={savingIndex === index}>
                                            {savingIndex === index ? 'Saving...' : 'Save'}
                                        </button>
                                        <button onClick={(e) => { e.stopPropagation(); handleEditCancel(); }} disabled={savingIndex === index}>Cancel</button>
                                    </div>
                                </div>
                            ) : (
                                // Label item
                                <>
                                    {/* Label header */}
                                    <div className="label-item-header">
                                        <strong>{label.label}</strong>
                                        {label.created && (
                                            <span className={`label-badge ${label.created}`}>
                                                {getBadgeText(label.created)}
                                            </span>
                                        )}
                                    </div>
                                    {/* Label details */}
                                    <div className="label-details">
                                        <p className="label-description">
                                            <strong>Description:</strong> {label.description || 'No description provided'}
                                        </p>
                                    </div>
                                    {/* Label actions */}
                                    {needsApproval(label) ? (
                                        <div className="label-actions">
                                            <button className="button-confirm" onClick={(e) => {
                                                e.stopPropagation();
                                                setAcceptingIndex(index);
                                                onAcceptLabel(index, () => setAcceptingIndex(null));
                                            }}
                                                disabled={acceptingIndex === index}>
                                                {acceptingIndex === index ? 'Confirming...' : 'Confirm'}
                                            </button>
                                            <button className="button-reject" onClick={(e) => {
                                                e.stopPropagation();
                                                setRejectingIndex(index);
                                                onRejectLabel(index, () => setRejectingIndex(null));
                                            }} disabled={rejectingIndex === index}>
                                                {rejectingIndex === index ? 'Rejecting...' : 'Reject'}
                                            </button>
                                        </div>
                                    ) : (
                                        // Label actions
                                        <div className="label-actions">
                                            <button className="button-edit" onClick={(e) => {
                                                e.stopPropagation();
                                                handleEditClick(index, label);
                                            }} disabled={deletingIndex === index}>Edit
                                            </button>
                                            <button className="button-reject" onClick={(e) => {
                                                e.stopPropagation();
                                                setDeletingIndex(index);
                                                onDeleteLabel(index, () => setDeletingIndex(null));
                                            }} disabled={deletingIndex === index}>
                                                {deletingIndex === index ? 'Deleting...' : 'Delete'}
                                            </button>
                                            
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    ))
                )}
            </div>
        </aside>
    )
}
export default LabelInfo