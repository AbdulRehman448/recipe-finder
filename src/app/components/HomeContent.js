"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import api from "../services/api";
import Hero from "./Hero";
import Stats from "./Stats";
import CategoryFilter from "./CategoryFilter";
import RecipeCard from "./RecipeCard";
import Loader from "./Loader";

export default function HomeContent() {
  const [allRecipes, setAllRecipes] = useState([]);

  // results === null -> no active search/filter. Otherwise { label, items }.
  const [results, setResults] = useState(null);
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [resultsLoading, setResultsLoading] = useState(false);
  const [error, setError] = useState("");

  // Ignore responses from superseded search/filter requests.
  const requestId = useRef(0);

  useEffect(() => {
    let isActive = true;

    async function loadHomeData() {
      try {
        // limit=0 returns every recipe
        const response = await api.get("/recipes?limit=0");

        if (!isActive) return;

        setAllRecipes(response.data.recipes || []);
      } catch (err) {
        console.error("Homepage API error:", err);
        if (isActive) {
          setError(
            "Unable to load homepage data. Please check your connection and try again."
          );
        }
      } finally {
        if (isActive) setLoading(false);
      }
    }

    loadHomeData();
    return () => {
      isActive = false;
    };
  }, []);

  const stats = useMemo(() => {
    const total = allRecipes.length;
    const sum = allRecipes.reduce((acc, r) => acc + (Number(r.rating) || 0), 0);

    return {
      total,
      average: total ? (sum / total).toFixed(1) : "0.0",
      topRated: allRecipes.filter((r) => Number(r.rating) > 4.5).length,
    };
  }, [allRecipes]);

  // DummyJSON has no meal-types endpoint, so derive categories from the data.
  const mealTypes = useMemo(
    () => [...new Set(allRecipes.flatMap((r) => r.mealType || []))].sort(),
    [allRecipes]
  );

  // Featured = top 3 by rating across ALL recipes (independent of filters).
  const featured = useMemo(
    () =>
      [...allRecipes]
        .sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0))
        .slice(0, 3),
    [allRecipes]
  );

  function clearResults() {
    requestId.current += 1;
    setResults(null);
    setActiveCategory("All");
    setResultsLoading(false);
    setError("");
  }

  async function runQuery(url, label, category) {
    const current = ++requestId.current;

    try {
      setResultsLoading(true);
      setError("");
      setActiveCategory(category);

      const response = await api.get(url);
      if (current !== requestId.current) return;

      setResults({ label, items: response.data.recipes || [] });
    } catch (err) {
      console.error("Recipe query error:", err);
      if (current === requestId.current) {
        setError("Unable to load recipes. Please try again.");
      }
    } finally {
      if (current === requestId.current) setResultsLoading(false);
    }
  }

  function handleSearch(event) {
    event.preventDefault();
    const query = search.trim();

    if (!query) {
      clearResults();
      return;
    }

    runQuery(
      `/recipes/search?q=${encodeURIComponent(query)}`,
      `Search results for "${query}"`,
      "Search"
    );
  }

  function handleCategory(category) {
    setSearch("");

    if (category === "All") {
      clearResults();
      return;
    }

    runQuery(
      `/recipes/meal-type/${encodeURIComponent(category)}`,
      `${category} recipes`,
      category
    );
  }

  return (
    <>
      <Hero
        search={search}
        onSearchChange={setSearch}
        onSubmit={handleSearch}
        loading={resultsLoading}
      />

      {!loading && !error && allRecipes.length > 0 && (
        <Stats
          total={stats.total}
          average={stats.average}
          topRated={stats.topRated}
        />
      )}

      <section className="container pb-5">
        <div className="mb-4">
          <h2 className="section-title">Explore Categories</h2>
          <p className="section-subtitle">
            Find something delicious for every meal.
          </p>
        </div>

        <CategoryFilter
          categories={mealTypes}
          active={activeCategory}
          onSelect={handleCategory}
          disabled={loading}
        />
      </section>

      {/* Search / category results */}
      {(results || resultsLoading) && (
        <section className="container pb-5">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2 className="section-title">{results?.label ?? "Loading..."}</h2>

            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={() => {
                setSearch("");
                clearResults();
              }}
            >
              <i className="fa-solid fa-xmark me-1"></i>
              Clear
            </button>
          </div>

          {resultsLoading ? (
            <Loader text="Loading recipes..." />
          ) : results.items.length === 0 ? (
            <div className="alert alert-info">
              No recipes found. Try another search or category.
            </div>
          ) : (
            <div className="row g-4">
              {results.items.map((recipe) => (
                <div className="col-md-6 col-lg-4" key={recipe.id}>
                  <RecipeCard recipe={recipe} />
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Featured */}
      <section className="container pb-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="section-title">Featured Recipes</h2>
            <p className="section-subtitle">
              Our highest-rated recipes.
            </p>
          </div>

          <Link
            href="/recipes"
            className="fw-semibold d-none d-sm-inline"
            style={{ color: "#e76f32" }}
          >
            View All <i className="fa-solid fa-arrow-right ms-1"></i>
          </Link>
        </div>

        {loading ? (
          <Loader text="Loading recipes..." />
        ) : error && allRecipes.length === 0 ? (
          <div className="alert alert-danger">{error}</div>
        ) : (
          <div className="row g-4">
            {featured.map((recipe) => (
              <div className="col-md-6 col-lg-4" key={recipe.id}>
                <RecipeCard recipe={recipe} />
              </div>
            ))}
          </div>
        )}

        {error && allRecipes.length > 0 && (
          <div className="alert alert-danger mt-4">{error}</div>
        )}
      </section>

    </>
  );
}
