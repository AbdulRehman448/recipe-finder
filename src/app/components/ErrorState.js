export default function ErrorState({ message, onRetry }) {
  return (
    <div className="text-center py-5">
      <i className="fa-solid fa-wifi fs-1 text-danger mb-3"></i>
      <h4 className="mb-2">Something went wrong</h4>
      <p className="text-secondary mx-auto" style={{ maxWidth: 480 }}>
        {message}
      </p>
      <button type="button" className="btn btn-primary-custom" onClick={onRetry}>
        <i className="fa-solid fa-rotate-right me-2"></i>
        Try again
      </button>
    </div>
  );
}
