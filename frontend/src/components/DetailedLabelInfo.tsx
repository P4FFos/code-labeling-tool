interface LabelInfoProps {
    selectedLines: number[]
}
function LabelInfo({ selectedLines }: LabelInfoProps) {
    return (
        <aside className="label-panel">
            <h3>Labels</h3>
            <p>Selected lines: {selectedLines.join(', ')}</p>
        </aside>
    )
}
export default LabelInfo