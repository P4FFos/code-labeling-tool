import { useState } from "react";

export function useUserSuggestedLabels() {
  const URL = import.meta.env.VITE_URL;
  const [userSuggestedLabels, setUserSuggestedLabels] = useState<any[]>([]);
  const [systemPredefinedLabels, setSystemPredefinedLabels] = useState<string[]>([]);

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

  return {
    userSuggestedLabels,
    systemPredefinedLabels,
    loadUserSuggestedLabels,
    loadSystemPredefinedLabels,
    createUserPredefinedLabel,
    deleteUserPredefinedLabel,
  };
}
