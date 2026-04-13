import { useState } from 'react'

// Custom hook for managing line selection in the code viewer
export function useLineSelection() {
    // Array of currently selected line numbers
    const [selectedLines, setSelectedLines] = useState<number[]>([])

    // Track the last clicked line for range selection with shift+click
    const [lastClickedLine, setLastClickedLine] = useState<number | null>(null)

    //Handles line click events in the code viewer
    const handleLineClick = (lineNumber: number, event: React.MouseEvent) => {
        // Check if shift key is pressed and we have a previous line to create a range
        if (event.shiftKey && lastClickedLine !== null) {
            // Select range between last clicked and current line
            const start = Math.min(lastClickedLine, lineNumber)
            const end = Math.max(lastClickedLine, lineNumber)

            // Create an array of all line numbers in the range
            const range = Array.from({ length: end - start + 1 }, (_, i) => start + i)
            setSelectedLines(range)
        } else {
            // Toggle single line selection
            setSelectedLines(previousLines =>
                previousLines.includes(lineNumber)
                    ? previousLines.filter(lineNum => lineNum !== lineNumber)
                    : [...previousLines, lineNumber]
            )
        }

        // Update the last clicked line for future range selections
        setLastClickedLine(lineNumber)
    }

    // Clear all selected lines
    const handleDeselectAll = () => {
        setSelectedLines([])
        setLastClickedLine(null)
    }

    // Return state and handlers for use in components
    return {
        selectedLines,
        lastClickedLine,
        handleLineClick,
        handleDeselectAll,
    }
}
