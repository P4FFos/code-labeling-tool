import { useEffect, useState } from "react";

const messages = [
  "Analyzing the segments...",
  "Consulting the llm...",
  "Writing description...",
  "Almost there...",
  "Polishing the response..."
];

export default function LoadingLLM({ isLoading } : {isLoading : boolean}) {
  const [currentMessage, setCurrentMessage] = useState(messages[0]);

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
    }, 10000); // 10 seconds

    return () => clearInterval(interval);
  }, [isLoading]);

  if (!isLoading) return null;

  return (
    <div className="flex items-center gap-2">
      <div className="spinner-sm" />
      <span className="text-sm text-gray-500">{currentMessage}</span>
    </div>
  );
}