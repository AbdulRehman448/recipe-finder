export default function Loader({ text = "Loading..." }) {
  return (
    <div className="text-center py-5">
      <div
        className="spinner-border"
        style={{ color: "#e76f32" }}
        role="status"
      ></div>
      <p className="text-secondary mt-3 mb-0">{text}</p>
    </div>
  );
}
