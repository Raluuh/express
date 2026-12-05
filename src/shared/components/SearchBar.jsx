import { Search } from "lucide-react";

export default function SearchBar({ value, onChange }) {
  return (
    <label className="flex items-center gap-3 rounded-2xl bg-slate-900 px-4 py-3 text-slate-400">
      <Search aria-hidden="true" size={20} />
      <span className="sr-only">Search vehicles</span>
      <input
        className="min-w-0 flex-1 bg-transparent text-white outline-none placeholder:text-slate-500"
        onChange={onChange}
        placeholder="Search vehicles..."
        type="search"
        value={value}
      />
    </label>
  );
}
