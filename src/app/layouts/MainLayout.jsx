import { Outlet } from "react-router-dom";
import BottomNav from "../../shared/components/BottomNav.jsx";
import CurrencySwitcher from "../../shared/components/CurrencySwitcher.jsx";

export default function MainLayout() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto flex max-w-7xl justify-end px-6 pt-3">
        <CurrencySwitcher />
      </div>
      <main className="pb-24">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  );
}
