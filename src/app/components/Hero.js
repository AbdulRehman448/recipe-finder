import Link from "next/link";
import Image from "next/image";

export default function Hero({ search, onSearchChange, onSubmit, loading }) {
  return (
    <section className="hero-bg">
      <div className="container py-5">
      <div className="row align-items-center py-4">
        <div className="col-lg-7">
          <span
            className="badge rounded-pill px-3 py-2 mb-3"
            style={{ background: "#fff0e7", color: "#e76f32" }}
          >
            <i className="fa-solid fa-utensils me-2"></i>
            YOUR DAILY RECIPE INSPIRATION
          </span>

          <h1 className="display-3 fw-bold mb-4">
            Discover Recipes
            <span style={{ color: "#e76f32" }}> You&apos;ll Love.</span>
          </h1>

          <p className="lead text-secondary mb-4">
            Explore delicious recipes from around the world. Find your next
            favorite meal and bring creativity to your kitchen.
          </p>

          <form
            onSubmit={onSubmit}
            className="d-flex flex-column flex-sm-row gap-2 mb-4"
          >
            <div className="input-group">
              <span className="input-group-text bg-white">
                <i className="fa-solid fa-magnifying-glass"></i>
              </span>

              <input
                type="search"
                className="form-control py-3"
                placeholder="Search recipes..."
                aria-label="Search recipes"
                value={search}
                onChange={(event) => onSearchChange(event.target.value)}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary-custom px-4"
              disabled={loading}
            >
              Search
            </button>
          </form>

          <div className="d-flex flex-wrap gap-3">
            <Link href="/recipes" className="btn btn-primary-custom">
              Explore Recipes
              <i className="fa-solid fa-arrow-right ms-2"></i>
            </Link>

            <Link href="/add-recipe" className="btn btn-outline-dark px-4 py-3">
              <i className="fa-solid fa-plus me-2"></i>
              Add Recipe
            </Link>
          </div>
        </div>

        <div className="col-lg-5 mt-5 mt-lg-0">
          <div className="rounded-4 overflow-hidden shadow-lg">
            <Image
              src="https://cdn.dummyjson.com/recipe-images/1.webp"
              alt="Delicious homemade recipe"
              width={800}
              height={500}
              preload
              className="w-100"
              style={{ height: "380px", objectFit: "cover" }}
            />
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}
