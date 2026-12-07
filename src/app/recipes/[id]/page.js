"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import api from "../../services/api";
import { shouldOptimizeRecipeImage } from "../../services/recipeImage";
import Rating from "../../components/Rating";
import Loader from "../../components/Loader";
import useFavorites from "../../hooks/useFavorites";
import { useToast } from "../../components/ToastProvider";

export default function RecipeDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const notify = useToast();
  const { isFavorite, toggle } = useFavorites();

  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    let isActive = true;

    async function fetchRecipe() {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/recipes/${id}`);
        if (isActive) setRecipe(response.data);
      } catch (err) {
        console.error("Recipe details error:", err);
        if (isActive) {
          setError(
            err.response?.status === 404
              ? "Recipe not found."
              : "Unable to load recipe. Please try again."
          );
        }
      } finally {
        if (isActive) setLoading(false);
      }
    }

    fetchRecipe();
    return () => {
      isActive = false;
    };
  }, [id]);

  async function handleDelete() {
    if (!window.confirm(`Are you sure you want to delete "${recipe.name}"?`)) {
      return;
    }

    try {
      setDeleting(true);
      await api.delete(`/recipes/${id}`);

      notify(`Deleted "${recipe.name}"`);
      router.push("/recipes");
    } catch (err) {
      console.error("Delete recipe error:", err);
      notify("Unable to delete recipe. Please try again.", "danger");
      setDeleting(false);
    }
  }

  function handleFavorite() {
    const added = toggle(recipe.id);
    notify(
      added ? "Added to favorites" : "Removed from favorites",
      added ? "success" : "info"
    );
  }

  if (loading) {
    return (
      <div className="container py-5">
        <Loader text="Loading recipe details..." />
      </div>
    );
  }

  if (error || !recipe) {
    return (
      <div className="container py-5 text-center">
        <i className="fa-solid fa-circle-exclamation fs-1 text-danger mb-3"></i>
        <h3>{error || "Recipe not found."}</h3>
        <Link href="/recipes" className="btn btn-primary-custom mt-3">
          Back to Recipes
        </Link>
      </div>
    );
  }

  const isHighlyRecommended = Number(recipe.rating) > 4.5;
  const favorite = isFavorite(recipe.id);

  const facts = [
    { icon: "fa-regular fa-clock", value: `${recipe.cookTimeMinutes} min`, label: "Cooking Time" },
    { icon: "fa-solid fa-hourglass-half", value: `${recipe.prepTimeMinutes} min`, label: "Prep Time" },
    { icon: "fa-solid fa-users", value: recipe.servings, label: "Servings" },
    { icon: "fa-solid fa-fire", value: recipe.caloriesPerServing, label: "Calories / Serving" },
  ];

  return (
    <div className="container py-5">
      {/* Breadcrumb */}
      <nav aria-label="breadcrumb" className="mb-4">
        <ol className="breadcrumb mb-0">
          <li className="breadcrumb-item">
            <Link href="/">Home</Link>
          </li>
          <li className="breadcrumb-item">
            <Link href="/recipes">Recipes</Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            {recipe.name}
          </li>
        </ol>
      </nav>

      <div className="row g-5">
        <div className="col-lg-6">
          <div className="rounded-4 overflow-hidden shadow">
            <Image
              src={recipe.image}
              alt={recipe.name}
              width={960}
              height={640}
              loading="eager"
              unoptimized={!shouldOptimizeRecipeImage(recipe.image)}
              className="w-100"
              style={{ height: "460px", objectFit: "cover" }}
            />
          </div>
        </div>

        <div className="col-lg-6">
          <div className="d-flex flex-wrap gap-2 mb-3">
            <span className="badge bg-light text-dark px-3 py-2">{recipe.cuisine}</span>
            <span className="badge bg-light text-dark px-3 py-2">{recipe.difficulty}</span>
            {(recipe.mealType || []).map((m) => (
              <span key={m} className="badge bg-light text-dark px-3 py-2">{m}</span>
            ))}
          </div>

          <h1 className="display-5 fw-bold mb-3">{recipe.name}</h1>

          <div className="d-flex flex-wrap align-items-center gap-3 mb-4">
            <Rating value={recipe.rating} count={recipe.reviewCount || 0} />

            {/* Required logic: rating > 4.5 */}
            <span
              className={`badge px-3 py-2 ${
                isHighlyRecommended ? "bg-success" : "bg-secondary"
              }`}
            >
              <i
                className={`fa-solid ${
                  isHighlyRecommended ? "fa-award" : "fa-utensils"
                } me-1`}
              ></i>
              {isHighlyRecommended ? "Highly Recommended" : "Standard Recipe"}
            </span>
          </div>

          <div className="row g-3 mb-4">
            {facts.map((fact) => (
              <div className="col-6" key={fact.label}>
                <div className="bg-white shadow-sm rounded-3 p-3 h-100">
                  <i
                    className={`${fact.icon} fs-4 mb-2`}
                    style={{ color: "var(--primary)" }}
                  ></i>
                  <h6 className="fw-bold mb-0">{fact.value}</h6>
                  <small className="text-secondary">{fact.label}</small>
                </div>
              </div>
            ))}
          </div>

          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              className={`btn px-4 py-3 ${
                favorite ? "btn-danger" : "btn-outline-danger"
              }`}
              onClick={handleFavorite}
              aria-pressed={favorite}
            >
              <i className={`${favorite ? "fa-solid" : "fa-regular"} fa-heart me-2`}></i>
              {favorite ? "Saved" : "Save"}
            </button>

            <Link
              href={`/update-recipe/${recipe.id}`}
              className="btn btn-primary-custom"
            >
              <i className="fa-solid fa-pen-to-square me-2"></i>
              Update
            </Link>

            <button
              type="button"
              className="btn btn-outline-secondary px-4 py-3"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2"></span>
                  Deleting...
                </>
              ) : (
                <>
                  <i className="fa-solid fa-trash me-2"></i>
                  Delete
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="row g-4 mt-4">
        <div className="col-lg-5">
          <div className="bg-white rounded-4 shadow-sm p-4 h-100">
            <h2 className="h3 fw-bold mb-4">
              <i
                className="fa-solid fa-basket-shopping me-2"
                style={{ color: "var(--primary)" }}
              ></i>
              Ingredients
            </h2>

            <ul className="list-group list-group-flush">
              {(recipe.ingredients || []).map((ingredient, index) => (
                <li key={index} className="list-group-item py-3 px-0">
                  <i
                    className="fa-solid fa-circle-check me-2"
                    style={{ color: "var(--primary)" }}
                  ></i>
                  {ingredient}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="bg-white rounded-4 shadow-sm p-4 h-100">
            <h2 className="h3 fw-bold mb-4">
              <i
                className="fa-solid fa-list-ol me-2"
                style={{ color: "var(--primary)" }}
              ></i>
              Instructions
            </h2>

            <div className="d-flex flex-column gap-3">
              {(recipe.instructions || []).map((step, index) => (
                <div className="d-flex gap-3" key={index}>
                  <div className="step-number">{index + 1}</div>
                  <p className="mb-0 pt-1 text-secondary">{step}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {(recipe.tags || []).length > 0 && (
        <div className="mt-4 d-flex flex-wrap align-items-center gap-2">
          <strong className="me-1">Tags:</strong>
          {recipe.tags.map((tag) => (
            <span key={tag} className="badge rounded-pill text-bg-light border">
              #{tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
