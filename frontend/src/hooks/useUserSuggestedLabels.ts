import { useState } from "react";

// Custom hook for managing user-defined and system predefined labels
export function useUserSuggestedLabels() {
  const URL = import.meta.env.VITE_URL;

  // User-created predefined labels
  const [userSuggestedLabels, setUserSuggestedLabels] = useState<any[]>([]);

  // System-level predefined labels
  const [systemPredefinedLabels, setSystemPredefinedLabels] = useState<string[]>([]);

  // Fetch user predefined labels from backend
  const loadUserSuggestedLabels = async (userId: string) => {
    fetch(`${URL}/api/labels/user-predefined/list/${userId}`)
      .then((response) => {
        if (!response.ok)
          throw new Error("Failed to fetch user suggested labels");
        return response.json();
      })
      .then((data) => {
        setUserSuggestedLabels(data);
      })
      .catch((error) => {
        console.error(error);
        alert("Failed to load user suggested labels");
      });
  };

  // Fetch system predefined labels from backend
  const loadSystemPredefinedLabels = async () => {
    fetch(`${URL}/api/labels/predefined/system`)
      .then((response) => {
        if (!response.ok)
          throw new Error("Failed to fetch system predefined labels");
        return response.json();
      })
      .then((data) => {
        setSystemPredefinedLabels(data);
      })
      .catch((error) => {
        console.error(error);
        alert("Failed to load system predefined labels");
      });
  };

  // Create a new user predefined label
  const createUserPredefinedLabel = async (
    userId: string,
    labelName: string
  ) => {
    try {
      const response = await fetch(`${URL}/api/labels/user-predefined/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: userId,
          label: labelName,
        }),
      });

      if (!response.ok) throw new Error("Failed to create label");

      const newLabel = await response.json();

      setUserSuggestedLabels((prev) => [...prev, newLabel]);
    } catch (error) {
      console.error(error);
      alert("Failed to create predefined label");
    }
  };
  // Delete a user predefined label
  const deleteUserPredefinedLabel = async (userId: string, labelId: string) => {
    try {
      const response = await fetch(
        `${URL}/api/labels/user-predefined/${userId}/label/${labelId}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) throw new Error("Failed to delete label");

      setUserSuggestedLabels((prev) =>
        prev.filter((label) => label.id !== labelId)
      );
    } catch (error) {
      console.error(error);
      alert("Failed to delete predefined label");
    }
  };

  // Return state and handlers for use in components
  return {
    userSuggestedLabels,
    systemPredefinedLabels,
    loadUserSuggestedLabels,
    loadSystemPredefinedLabels,
    createUserPredefinedLabel,
    deleteUserPredefinedLabel,
  };
}
