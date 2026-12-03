export default function Button({ variant = "primary", size, loading, children, className = "", ...rest }) {
  return (
    <button
      type="button"
      {...rest}
      className={`btn btn-${variant} ${size === "sm" ? "btn-sm" : ""} ${className}`}
      disabled={loading || rest.disabled}
    >
      {loading ? "Please wait..." : children}
    </button>
  );
}
