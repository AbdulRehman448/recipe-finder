"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import api from "../services/api";
import RecipeCard from "./RecipeCard";
import Loader from "./Loader";
import { useToast } from "./ToastProvider";

const SORTS = {
  default: { label: "Default order", fn: null },
  rating: { label: "Highest rated", fn: (a, b) => b.rating - a.rating },
  name: { label: "Name (A–Z)", fn: (a, b) => a.name.localeCompare(b.name) },
  time: {
    label: "Quickest to cook",
    fn: (a, b) => a.cookTimeMinutes - b.cookTimeMinutes,
  },
};

export default function RecipesView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const notify = useToast();

  // The meal type lives in the URL so footer links and refreshes work.
  const meal = searchParams.get("meal") || "All";

  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const [query, setQuery] = useState("");
  const [difficulty, setDifficulty] = useState("All");
  const [sort, setSort] = useState("default");

  useEffect(() => {
    let isActive = true;

    async function fetchRecipes() {
      try {
        const response = await api.get("/recipes?limit=0"); // all recipes
        if (isActive) setRecipes(response.data.recipes || []);
      } catch (err) {
        console.error("Recipes page error:", err);
        if (isActive) setError("Unable to load recipes. Please try again.");
      } finally {
        if (isActive) setLoading(false);
      }
    }

    fetchRecipes();
    return () => {
      isActive = false;
    };
  }, []);

  const mealTypes = useMemo(
    () => [...new Set(recipes.flatMap((r) => r.mealType || []))].sort(),
    [recipes]
  );

  function setMeal(value) {
    router.replace(
      value === "All" ? pathname : `${pathname}?meal=${encodeURIComponent(value)}`,
      { scroll: false }
    );
  }

  async function handleDelete(recipe) {
    if (!window.confirm(`Are you sure you want to delete "${recipe.name}"?`)) {
      return;
    }

    try {
      setDeletingId(recipe.id);
      await api.delete(`/recipes/${recipe.id}`);

      // DummyJSON only simulates deletion, so remove it locally.
      setRecipes((previous) => previous.filter((r) => r.id !== recipe.id));
      notify(`Deleted "${recipe.name}"`);
    } catch (err) {
      console.error("Delete recipe error:", err);
      notify(`Unable to delete "${recipe.name}". Please try again.`, "danger");
    } finally {
      setDeletingId(null);
    }
  }

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();

    const filtered = recipes.filter(
      (r) =>
        (meal === "All" || (r.mealType || []).includes(meal)) &&
        (difficulty === "All" || r.difficulty === difficulty) &&
        (!q ||
          r.name.toLowerCase().includes(q) ||
          r.cuisine.toLowerCase().includes(q))
    );

    const compare = SORTS[sort]?.fn;
    return compare ? [...filtered].sort(compare) : filtered;
  }, [recipes, query, difficulty, meal, sort]);

  const hasFilters = query || difficulty !== "All" || meal !== "All" || sort !== "default";

  function resetFilters() {
    setQuery("");
    setDifficulty("All");
    setSort("default");
    setMeal("All");
  }

  return (
    <>
      <section className="page-header">
        <div className="container py-5">
          <h1 className="fw-bold mb-2">Explore Recipes</h1>
          <p className="text-secondary mb-0 fs-5">
            Search, filter and sort every recipe in the collection.
          </p>
        </div>
      </section>

      <div className="container py-5">
        {loading ? (
          <Loader text="Loading recipes..." />
        ) : (
          <>
            <div className="filter-bar bg-white rounded-4 shadow-sm p-3 mb-4">
              <div className="row g-2">
                <div className="col-lg-4">
                  <div className="input-group">
                    <span className="input-group-text bg-white">
                      <i className="fa-solid fa-magnifying-glass"></i>
                    </span>
                    <input
                      type="search"
                      className="form-control"
                      placeholder="Search by name or cuisine..."
                      aria-label="Search recipes"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                  </div>
                </div>

                <div className="col-6 col-lg-3">
                  <select
                    className="form-select"
                    aria-label="Filter by meal type"
                    value={meal}
                    onChange={(e) => setMeal(e.target.value)}
                  >
                    <option value="All">All meal types</option>
                    {mealTypes.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-6 col-lg-2">
                  <select
                    className="form-select"
                    aria-label="Filter by difficulty"
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                  >
                    <option value="All">Any difficulty</option>
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>

                <div className="col-12 col-lg-3">
                  <select
                    className="form-select"
                    aria-label="Sort recipes"
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                  >
                    {Object.entries(SORTS).map(([key, { label }]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            <div className="d-flex justify-content-between align-items-center mb-3">
              <p className="text-secondary mb-0">
                Showing <strong>{visible.length}</strong> of {recipes.length} recipes
              </p>

              {hasFilters && (
                <button
                  type="button"
                  className="btn btn-link text-decoration-none p-0"
                  style={{ color: "var(--primary)" }}
                  onClick={resetFilters}
                >
                  <i className="fa-solid fa-rotate-left me-1"></i>
                  Reset filters
                </button>
              )}
            </div>

            {visible.length === 0 ? (
              <div className="text-center py-5">
                <i className="fa-regular fa-face-frown fs-1 text-secondary mb-3"></i>
                <h4>No recipes match your filters</h4>
                <button
                  type="button"
                  className="btn btn-primary-custom mt-2"
                  onClick={resetFilters}
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="row g-4">
                {visible.map((recipe) => (
                  <div className="col-md-6 col-lg-4" key={recipe.id}>
                    <RecipeCard
                      recipe={recipe}
                      onDelete={handleDelete}
                      deleting={deletingId === recipe.id}
                    />
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
