import { Suspense } from "react";
import RecipesView from "../components/RecipesView";
import Loader from "../components/Loader";

export const metadata = { title: "Explore Recipes | Recipe Finder" };

// useSearchParams (used by RecipesView) needs a Suspense boundary.
export default function RecipesPage() {
  return (
    <Suspense
      fallback={
        <div className="container py-5">
          <Loader text="Loading recipes..." />
        </div>
      }
    >
      <RecipesView />
    </Suspense>
  );
}
