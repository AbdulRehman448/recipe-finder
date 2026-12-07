export default function CategoryFilter({ categories, active, onSelect, disabled }) {
  const all = ["All", ...categories];

  return (
    <div className="d-flex flex-wrap gap-2">
      {all.map((category) => (
        <button
          key={category}
          type="button"
          disabled={disabled}
          aria-pressed={active === category}
          className={`btn category-filter-button ${
            active === category ? "btn-primary-custom" : "btn-outline-secondary"
          }`}
          onClick={() => onSelect(category)}
        >
          {category === "All" ? "All Recipes" : category}
        </button>
      ))}
    </div>
  );
}
