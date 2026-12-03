export default function FormField({ label, required, error, className = "", children }) {
  return (
    <label className={`field ${className}`}>
      <span>{label}{required && " *"}</span>
      {children}
      {error && <em>{error}</em>}
    </label>
  );
}
