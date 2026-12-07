"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import api from "../services/api";
import useFavorites from "../hooks/useFavorites";
import RecipeCard from "../components/RecipeCard";
import Loader from "../components/Loader";

export default function FavoritesPage() {
  const { ids } = useFavorites();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isActive = true;

    async function load() {
      try {
        const response = await api.get("/recipes?limit=0");
        if (isActive) setRecipes(response.data.recipes || []);
      } catch (err) {
        console.error("Favorites error:", err);
        if (isActive) setError("Unable to load your favorites. Please try again.");
      } finally {
        if (isActive) setLoading(false);
      }
    }

    load();
    return () => {
      isActive = false;
    };
  }, []);

  const favorites = recipes.filter((r) => ids.includes(r.id));

  return (
    <>
      <section className="page-header">
        <div className="container py-5">
          <h1 className="fw-bold mb-2">
            <i className="fa-solid fa-heart me-2" style={{ color: "#e63946" }}></i>
            My Favorites
          </h1>
          <p className="text-secondary mb-0 fs-5">
            Recipes you&apos;ve saved, stored in this browser.
          </p>
        </div>
      </section>

      <div className="container py-5">
        {loading ? (
          <Loader text="Loading favorites..." />
        ) : error ? (
          <div className="alert alert-danger">{error}</div>
        ) : favorites.length === 0 ? (
          <div className="text-center py-5">
            <i className="fa-regular fa-heart fs-1 text-secondary mb-3"></i>
            <h4>No favorites yet</h4>
            <p className="text-secondary">
              Tap the heart on any recipe to save it here.
            </p>
            <Link href="/recipes" className="btn btn-primary-custom">
              Browse Recipes
            </Link>
          </div>
        ) : (
          <div className="row g-4">
            {favorites.map((recipe) => (
              <div className="col-md-6 col-lg-4" key={recipe.id}>
                <RecipeCard recipe={recipe} />
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
