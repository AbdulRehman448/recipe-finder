"use client";

import Link from "next/link";
import Image from "next/image";
import Rating from "./Rating";
import { shouldOptimizeRecipeImage } from "../services/recipeImage";
import useFavorites from "../hooks/useFavorites";
import { useToast } from "./ToastProvider";

const DIFFICULTY_BADGE = {
  Easy: "bg-success-subtle text-success-emphasis",
  Medium: "bg-warning-subtle text-warning-emphasis",
  Hard: "bg-danger-subtle text-danger-emphasis",
};

// onDelete is optional: when provided, Update/Delete actions are shown.
export default function RecipeCard({ recipe, onDelete, deleting = false }) {
  const { isFavorite, toggle } = useFavorites();
  const notify = useToast();
  const favorite = isFavorite(recipe.id);

  function handleFavorite() {
    const added = toggle(recipe.id);
    notify(
      added
        ? `Added "${recipe.name}" to favorites`
        : `Removed "${recipe.name}" from favorites`,
      added ? "success" : "info"
    );
  }

  return (
    <div className="card recipe-card h-100 border-0 shadow-sm rounded-4 overflow-hidden">
      <div className="position-relative">
        <Link href={`/recipes/${recipe.id}`}>
          <Image
            src={recipe.image}
            alt={recipe.name}
            width={640}
            height={440}
            unoptimized={!shouldOptimizeRecipeImage(recipe.image)}
            className="card-img-top"
            style={{ height: "220px", objectFit: "cover" }}
          />
        </Link>

        <button
          type="button"
          className={`fav-btn ${favorite ? "active" : ""}`}
          onClick={handleFavorite}
          aria-pressed={favorite}
          aria-label={favorite ? "Remove from favorites" : "Add to favorites"}
        >
          <i className={`${favorite ? "fa-solid" : "fa-regular"} fa-heart`}></i>
        </button>
      </div>

      <div className="card-body p-4 d-flex flex-column">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <span className="badge bg-light text-dark">{recipe.cuisine}</span>
          <span
            className={`badge ${
              DIFFICULTY_BADGE[recipe.difficulty] || "bg-light text-dark"
            }`}
          >
            {recipe.difficulty}
          </span>
        </div>

        <h5 className="fw-bold mb-2">{recipe.name}</h5>

        <div className="d-flex justify-content-between align-items-center small mb-3">
          <Rating value={recipe.rating} />
          <span className="text-secondary">
            <i className="fa-regular fa-clock me-1"></i>
            {recipe.cookTimeMinutes} min
          </span>
        </div>

        <div className="mt-auto d-flex gap-2">
          <Link
            href={`/recipes/${recipe.id}`}
            className="btn btn-primary-custom flex-grow-1"
          >
            View Details
          </Link>

          {onDelete && (
            <>
              <Link
                href={`/update-recipe/${recipe.id}`}
                className="btn btn-outline-secondary"
                aria-label={`Update ${recipe.name}`}
                title="Update"
              >
                <i className="fa-solid fa-pen-to-square"></i>
              </Link>

              <button
                type="button"
                className="btn btn-outline-danger"
                onClick={() => onDelete(recipe)}
                disabled={deleting}
                aria-label={`Delete ${recipe.name}`}
                title="Delete"
              >
                {deleting ? (
                  <span className="spinner-border spinner-border-sm"></span>
                ) : (
                  <i className="fa-solid fa-trash"></i>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
