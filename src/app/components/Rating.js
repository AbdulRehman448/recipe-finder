export default function Rating({ value, count }) {
  const v = Number(value) || 0;

  return (
    <span className="d-inline-flex align-items-center gap-1 text-warning">
      {[1, 2, 3, 4, 5].map((i) => (
        <i
          key={i}
          className={
            v >= i - 0.25
              ? "fa-solid fa-star"
              : v >= i - 0.75
              ? "fa-solid fa-star-half-stroke"
              : "fa-regular fa-star"
          }
        ></i>
      ))}
      <span className="fw-semibold text-dark ms-1">{v.toFixed(1)}</span>
      {count !== undefined && (
        <span className="text-secondary small">({count})</span>
      )}
    </span>
  );
}
