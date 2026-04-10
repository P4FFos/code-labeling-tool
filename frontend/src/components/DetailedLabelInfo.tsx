import { useState } from "react"
interface LabelInfoProps {
    labels: any[]
    onEditLabelPanel: (index: number, updatedLabel: any) => void
    onDeleteLabel: (index: number, onComplete?: () => void) => void
    onAcceptLabel: (index: number, onComplete?: () => void) => void
    onRejectLabel: (index: number, onComplete?: () => void) => void
}


function LabelInfo({ labels, onEditLabelPanel, onDeleteLabel, onAcceptLabel, onRejectLabel }: LabelInfoProps) {
    // States for label editing
    const [editingIndex, setEditingIndex] = useState<number | null>(null)
    const [editedName, setEditedName] = useState('')
    const [editedDescription, setEditedDescription] = useState('')
    const [deletingIndex, setDeletingIndex] = useState<number | null>(null)
    const [savingIndex, setSavingIndex] = useState<number | null>(null)
    const [acceptingIndex, setAcceptingIndex] = useState<number | null>(null)
    const [rejectingIndex, setRejectingIndex] = useState<number | null>(null)

    const handleEditClick = (index: number, label: any) => {
        setEditingIndex(index)
        setEditedName(label.label)
        setEditedDescription(label.description)
    }
    const handleEditSave = async (index: number) => {
        setSavingIndex(index)
        await onEditLabelPanel(index, { label: editedName, description: editedDescription })
        setSavingIndex(null)
        setEditingIndex(null)
        setEditedName('')
        setEditedDescription('')
    }
    const handleEditCancel = () => {
        setEditingIndex(null)
        setEditedName('')
        setEditedDescription('')
    }
    return (
        <aside className="label-panel">
            <h3>Label Information</h3>
            <div className="labels-list">
                {labels.length === 0 ? (
                    <p className="hint">The are currently no labels for this file.</p>
                ) : (
                    labels.map((label, index) => (
                        <div
                            key={index}
                            className="label-item"
                        >
                            {editingIndex === index ? (
                                <>
                                    <input type="text" value={editedName} onChange={(e) => setEditedName(e.target.value)} placeholder="Label Name" />
                                    <textarea value={editedDescription} onChange={(e) => setEditedDescription(e.target.value)} placeholder="Description" />
                                    <p className="label-item-lines">Lines {label.startLine}-{label.endLine}</p>
                                    <button onClick={(e) => { e.stopPropagation(); handleEditSave(index); }} disabled={savingIndex === index}>
                                        {savingIndex === index ? 'Saving...' : 'Save'}
                                    </button>
                                    <button onClick={(e) => { e.stopPropagation(); handleEditCancel(); }} disabled={savingIndex === index}>Cancel</button>
                                </>
                            ) : (
                                <>
                                    <div className="label-item-header">
                                        <strong>{label.label}</strong>
                                        {label.created && <span className={`label-badge ${label.created}`}>{label.created === 'llm' ? 'LLM' : 'Human'}</span>}
                                    </div>
                                    <p className="label-item-lines">Lines {label.startLine}-{label.endLine}</p>
                                    <div className="label-details">
                                        <p className="label-description">
                                            <strong>Description:</strong> {label.description || 'No description provided'}
                                        </p>
                                    </div>
                                    {label.created === 'llm' && label.approved === false ? (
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
                                        <div className="label-actions">
                                            <button className="button-reject" onClick={(e) => {
                                                e.stopPropagation();
                                                setDeletingIndex(index);
                                                onDeleteLabel(index, () => setDeletingIndex(null));
                                            }} disabled={deletingIndex === index}>
                                                {deletingIndex === index ? 'Deleting...' : 'Delete'}
                                            </button>
                                            <button className="button-edit" onClick={(e) => {
                                                e.stopPropagation();
                                                handleEditClick(index, label);
                                            }} disabled={deletingIndex === index}>Edit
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