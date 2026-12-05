export default function Header({ title, subtitle }) {
  return (
    <header className="mb-8">
      <h1 className="text-4xl font-black">{title}</h1>
      {subtitle && <p className="mt-2 text-slate-400">{subtitle}</p>}
    </header>
  );
}
