const ITEMS = (total, average, topRated) => [
  { icon: "fa-book-open", value: total, label: "Total Recipes" },
  { icon: "fa-star", value: `${average} / 5`, label: "Average Rating" },
  { icon: "fa-award", value: topRated, label: "Highly Recommended" },
];

export default function Stats({ total, average, topRated }) {
  return (
    <section className="container pb-5">
      <div className="row g-3">
        {ITEMS(total, average, topRated).map((item) => (
          <div className="col-md-4" key={item.label}>
            <div className="bg-white rounded-4 shadow-sm p-4 text-center h-100">
              <i
                className={`fa-solid ${item.icon} fs-2 mb-2`}
                style={{ color: "#e76f32" }}
              ></i>
              <h2 className="fw-bold mb-1">{item.value}</h2>
              <p className="text-secondary mb-0">{item.label}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
