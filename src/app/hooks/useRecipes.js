"use client";

import { useCallback, useEffect, useState } from "react";
import { describeError, fetchAllRecipes } from "../services/api";

export default function useRecipes() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isActive = true;

    fetchAllRecipes({ force: attempt > 0 })
      .then((list) => {
        if (isActive) setRecipes(list);
      })
      .catch((err) => {
        console.error("Failed to load recipes:", err);
        if (isActive) setError(describeError(err));
      })
      .finally(() => {
        if (isActive) setLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [attempt]);

  const reload = useCallback(() => {
    setLoading(true);
    setError("");
    setAttempt((n) => n + 1);
  }, []);

  return { recipes, setRecipes, loading, error, reload };
}
