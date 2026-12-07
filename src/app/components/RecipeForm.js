"use client";

import { useState } from "react";
import Link from "next/link";

const splitLines = (text) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

// Converts an API recipe into the string-based values the form edits.
export function recipeToFormValues(recipe) {
  return {
    name: recipe.name ?? "",
    cuisine: recipe.cuisine ?? "",
    difficulty: recipe.difficulty ?? "Easy",
    ingredients: (recipe.ingredients || []).join("\n"),
    instructions: (recipe.instructions || []).join("\n"),
    prepTimeMinutes: recipe.prepTimeMinutes ?? 10,
    cookTimeMinutes: recipe.cookTimeMinutes ?? 20,
    servings: recipe.servings ?? 2,
    image: recipe.image ?? "",
  };
}

const EMPTY_VALUES = {
  name: "",
  cuisine: "",
  difficulty: "Easy",
  ingredients: "",
  instructions: "",
  prepTimeMinutes: 10,
  cookTimeMinutes: 20,
  servings: 2,
  image: "",
};

/**
 * Shared by Add and Update pages.
 * onSubmit receives a clean API payload. It is only called when validation passes.
 * An empty image is omitted from the payload so callers decide the default.
 */
export default function RecipeForm({
  initialValues = EMPTY_VALUES,
  onSubmit,
  submitting,
  serverError,
  submitLabel,
  submittingLabel,
  submitIcon = "fa-plus",
  cancelHref = "/recipes",
}) {
  const [values, setValues] = useState(initialValues);
  const [validationError, setValidationError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    setValidationError("");

    const name = values.name.trim();
    const cuisine = values.cuisine.trim();
    const ingredients = splitLines(values.ingredients);
    const instructions = splitLines(values.instructions);

    if (!name || !cuisine || ingredients.length === 0 || instructions.length === 0) {
      setValidationError("Please complete all required fields.");
      return;
    }

    const prepTimeMinutes = Number(values.prepTimeMinutes);
    const cookTimeMinutes = Number(values.cookTimeMinutes);
    const servings = Number(values.servings);

    if (
      !Number.isInteger(prepTimeMinutes) || prepTimeMinutes < 0 ||
      !Number.isInteger(cookTimeMinutes) || cookTimeMinutes < 0 ||
      !Number.isInteger(servings) || servings < 1
    ) {
      setValidationError("Enter valid preparation time, cooking time, and servings.");
      return;
    }

    const payload = {
      name,
      cuisine,
      difficulty: values.difficulty,
      ingredients,
      instructions,
      prepTimeMinutes,
      cookTimeMinutes,
      servings,
    };

    const image = values.image.trim();
    if (image) payload.image = image;

    onSubmit(payload);
  }

  const error = validationError || serverError;

  return (
    <form onSubmit={handleSubmit}>
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      <div className="mb-3">
        <label htmlFor="name" className="form-label fw-semibold">
          Recipe Name *
        </label>
        <input
          id="name"
          type="text"
          name="name"
          className="form-control py-2"
          placeholder="Enter recipe name"
          value={values.name}
          onChange={handleChange}
          maxLength={100}
          required
        />
      </div>

      <div className="row g-3 mb-3">
        <div className="col-md-6">
          <label htmlFor="cuisine" className="form-label fw-semibold">
            Cuisine *
          </label>
          <input
            id="cuisine"
            type="text"
            name="cuisine"
            className="form-control py-2"
            placeholder="e.g. Italian, Pakistani, Chinese"
            value={values.cuisine}
            onChange={handleChange}
            maxLength={60}
            required
          />
        </div>

        <div className="col-md-6">
          <label htmlFor="difficulty" className="form-label fw-semibold">
            Difficulty *
          </label>
          <select
            id="difficulty"
            name="difficulty"
            className="form-select py-2"
            value={values.difficulty}
            onChange={handleChange}
          >
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>
      </div>

      <div className="mb-3">
        <label htmlFor="ingredients" className="form-label fw-semibold">
          Ingredients *
        </label>
        <textarea
          id="ingredients"
          name="ingredients"
          className="form-control"
          rows="5"
          placeholder={"Enter one ingredient per line:\n2 cups flour\n1 cup milk\n2 eggs"}
          value={values.ingredients}
          onChange={handleChange}
          required
        ></textarea>
        <small className="text-secondary">One ingredient per line.</small>
      </div>

      <div className="mb-3">
        <label htmlFor="instructions" className="form-label fw-semibold">
          Cooking Instructions *
        </label>
        <textarea
          id="instructions"
          name="instructions"
          className="form-control"
          rows="6"
          placeholder={"Enter each step on a separate line:\nPrepare the ingredients.\nMix everything together.\nCook until ready."}
          value={values.instructions}
          onChange={handleChange}
          required
        ></textarea>
        <small className="text-secondary">One step per line.</small>
      </div>

      <div className="row g-3 mb-3">
        <div className="col-md-4">
          <label htmlFor="prepTimeMinutes" className="form-label fw-semibold">
            Prep Time (min)
          </label>
          <input
            id="prepTimeMinutes"
            type="number"
            name="prepTimeMinutes"
            className="form-control py-2"
            min="0"
            step="1"
            value={values.prepTimeMinutes}
            onChange={handleChange}
            required
          />
        </div>

        <div className="col-md-4">
          <label htmlFor="cookTimeMinutes" className="form-label fw-semibold">
            Cooking Time (min)
          </label>
          <input
            id="cookTimeMinutes"
            type="number"
            name="cookTimeMinutes"
            className="form-control py-2"
            min="0"
            step="1"
            value={values.cookTimeMinutes}
            onChange={handleChange}
            required
          />
        </div>

        <div className="col-md-4">
          <label htmlFor="servings" className="form-label fw-semibold">
            Servings
          </label>
          <input
            id="servings"
            type="number"
            name="servings"
            className="form-control py-2"
            min="1"
            step="1"
            value={values.servings}
            onChange={handleChange}
            required
          />
        </div>
      </div>

      <div className="mb-4">
        <label htmlFor="image" className="form-label fw-semibold">
          Recipe Image URL (optional)
        </label>
        <input
          id="image"
          type="url"
          name="image"
          className="form-control py-2"
          placeholder="https://example.com/recipe.jpg"
          value={values.image}
          onChange={handleChange}
        />
      </div>

      <div className="d-flex flex-wrap gap-3">
        <button
          type="submit"
          className="btn btn-primary-custom"
          disabled={submitting}
        >
          {submitting ? (
            <>
              <span className="spinner-border spinner-border-sm me-2"></span>
              {submittingLabel}
            </>
          ) : (
            <>
              <i className={`fa-solid ${submitIcon} me-2`}></i>
              {submitLabel}
            </>
          )}
        </button>

        <Link href={cancelHref} className="btn btn-outline-secondary px-4 py-3">
          Cancel
        </Link>
      </div>
    </form>
  );
}
