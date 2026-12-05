export default function FormError({ id, message }) {
  if (!message) {
    return null;
  }

  return (
    <p className="text-xs text-red-400" id={id} role="alert">
      {message}
    </p>
  );
}
