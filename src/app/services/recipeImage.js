export function shouldOptimizeRecipeImage(src) {
  if (typeof src !== "string") return false;

  try {
    const url = new URL(src);
    return (
      url.protocol === "https:" &&
      url.hostname === "cdn.dummyjson.com" &&
      url.pathname.startsWith("/recipe-images/")
    );
  } catch (error) {
    if (error instanceof TypeError) return false;
    throw error;
  }
}
