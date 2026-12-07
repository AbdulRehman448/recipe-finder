"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import api from "../services/api";
import RecipeForm from "../components/RecipeForm";
import { useToast } from "../components/ToastProvider";

const DEFAULT_IMAGE = "https://cdn.dummyjson.com/recipe-images/1.webp";

export default function AddRecipePage() {
  const router = useRouter();
  const notify = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(payload) {
    try {
      setSubmitting(true);
      setError("");

      await api.post("/recipes/add", {
        ...payload,
        image: payload.image || DEFAULT_IMAGE,
      });

      notify(
        "Recipe submitted! DummyJSON only simulates adding, so it won't appear in the list."
      );
      router.push("/recipes");
    } catch (err) {
      console.error("Add recipe error:", err);
      setError(
        err.response?.data?.message || "Unable to add recipe. Please try again."
      );
      setSubmitting(false);
    }
  }

  return (
    <div className="container py-5">
      <div className="mb-4">
        <Link href="/recipes" className="text-secondary">
          <i className="fa-solid fa-arrow-left me-2"></i>
          Back to Recipes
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
                <i className="fa-solid fa-plus me-2"></i>
                CREATE RECIPE
              </span>

              <h1 className="fw-bold">Add a New Recipe</h1>
              <p className="text-secondary mb-0">
                Share your favorite recipe by providing its details below.
              </p>
            </div>

            <RecipeForm
              onSubmit={handleSubmit}
              submitting={submitting}
              serverError={error}
              submitLabel="Add Recipe"
              submittingLabel="Adding Recipe..."
              submitIcon="fa-plus"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
