import { useEffect, useState } from "react";

// Rotating loading messages displayed during LLM analysis
const messages = [
  "Analyzing the segments...",
  "Consulting the llm...",
  "Writing description...",
  "Almost there...",
  "Polishing the response..."
];

// Loading indicator component for LLM analysis operations
export default function LoadingLLM({ isLoading } : {isLoading : boolean}) {
  // Current message displayed to the user
  const [currentMessage, setCurrentMessage] = useState(messages[0]);

  // Rotate through messages every 5 seconds while loading is active
  useEffect(() => {
    if (!isLoading) return;

    const interval = setInterval(() => {
      setCurrentMessage(prev => {
        let next;
        do {
          next = messages[Math.floor(Math.random() * messages.length)];
        } while (next === prev); // avoid repeating same message
        return next;
      });
    }, 5000); // 5 seconds

    return () => clearInterval(interval);
  }, [isLoading]);

  // Don't render anything if not loading
  if (!isLoading) return null;

  // Render loading spinner with current message
  return (
    <div className="loading-llm">
      <div className="spinner-sm" />
      <span>{currentMessage}</span>
    </div>
  );
}
