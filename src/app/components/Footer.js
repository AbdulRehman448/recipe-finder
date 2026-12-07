import Link from "next/link";
import Image from "next/image";

const EXPLORE = [
  { href: "/", label: "Home" },
  { href: "/recipes", label: "All Recipes" },
  { href: "/favorites", label: "My Favorites" },
  { href: "/add-recipe", label: "Add a Recipe" },
];

const CATEGORIES = ["Breakfast", "Lunch", "Dinner", "Dessert", "Snack"];

export default function Footer() {
  return (
    <footer className="site-footer mt-auto">
      {/* Main columns */}
      <div className="container pt-5 pb-4">
        <div className="row g-5">
          <div className="col-lg-4">
            <Link
              href="/"
              className="footer-brand-link mb-4"
              aria-label="Recipe Finder home"
            >
              <Image
                src="/recipe-finder-logo.png"
                alt="Recipe Finder"
                width={920}
                height={408}
                className="footer-brand-logo"
              />
            </Link>

            <p className="footer-description mb-3">
              Discover, cook and manage recipes from around the world. Search by
              name, browse by meal type and keep your favorites in one place.
            </p>

            <Link href="/recipes" className="footer-cta">
              Find your next favorite
              <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
            </Link>
          </div>

          <div className="col-6 col-lg-4">
            <h6 className="footer-heading">Explore</h6>
            <ul className="list-unstyled footer-list">
              {EXPLORE.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-6 col-lg-4">
            <h6 className="footer-heading">Meal Types</h6>
            <ul className="list-unstyled footer-list">
              {CATEGORIES.map((category) => (
                <li key={category}>
                  <Link href={`/recipes?meal=${encodeURIComponent(category)}`}>
                    {category}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="footer-bottom">
        <div className="container py-3 d-flex flex-column flex-md-row justify-content-between align-items-center gap-2">
          <span className="text-white-50 small">
            © {new Date().getFullYear()} RecipeFinder. All rights reserved.
          </span>
          <span className="text-white-50 small">
              Developed By: Abdul Rehman Ali
          </span>
        </div>
      </div>
    </footer>
  );
}
