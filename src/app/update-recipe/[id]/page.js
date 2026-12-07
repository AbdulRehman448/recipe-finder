"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import api from "../../services/api";
import RecipeForm, { recipeToFormValues } from "../../components/RecipeForm";
import Loader from "../../components/Loader";
import { useToast } from "../../components/ToastProvider";

export default function UpdateRecipePage() {
  const { id } = useParams();
  const router = useRouter();
  const notify = useToast();

  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // Fetch existing recipe to prefill the form
  useEffect(() => {
    if (!id) return;
    let isActive = true;

    async function fetchRecipe() {
      try {
        setLoading(true);
        setLoadError("");

        const response = await api.get(`/recipes/${id}`);
        if (isActive) setRecipe(response.data);
      } catch (err) {
        console.error("Load recipe error:", err);
        if (isActive) {
          setLoadError(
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

  async function handleSubmit(payload) {
    try {
      setSubmitting(true);
      setSubmitError("");

      await api.put(`/recipes/${id}`, payload);

      notify(
        "Recipe updated! DummyJSON only simulates updates, so reloading shows the original data."
      );
      router.push(`/recipes/${id}`);
    } catch (err) {
      console.error("Update recipe error:", err);
      setSubmitError(
        err.response?.data?.message ||
          "Unable to update recipe. Please try again."
      );
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="container py-5">
        <Loader text="Loading recipe..." />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="container py-5 text-center">
        <i className="fa-solid fa-circle-exclamation fs-1 text-danger mb-3"></i>
        <h3>{loadError}</h3>
        <Link href="/recipes" className="btn btn-primary-custom mt-3">
          Back to Recipes
        </Link>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="mb-4">
        <Link href={`/recipes/${id}`} className="text-secondary">
          <i className="fa-solid fa-arrow-left me-2"></i>
          Back to Recipe
        </Link>
      </div>

      <div className="row justify-content-center">
        <div className="col-lg-9 col-xl-8">
          <div className="bg-white rounded-4 shadow-sm p-4 p-md-5">
            <div className="mb-4">
              <span
                className="badge rounded-pill px-3 py-2 mb-3"
                style={{ background: "#fff0e7", color: "#e76f32" }}
              >
                <i className="fa-solid fa-pen-to-square me-2"></i>
                UPDATE RECIPE
              </span>

              <h1 className="fw-bold">Update Recipe</h1>
              <p className="text-secondary mb-0">
                Edit the details of &ldquo;{recipe.name}&rdquo;.
              </p>
            </div>

            <RecipeForm
              key={recipe.id}
              initialValues={recipeToFormValues(recipe)}
              onSubmit={handleSubmit}
              submitting={submitting}
              serverError={submitError}
              submitLabel="Save Changes"
              submittingLabel="Saving..."
              submitIcon="fa-floppy-disk"
              cancelHref={`/recipes/${id}`}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
