import {
  Building2,
  Car,
  Heart,
  Home,
  PlusCircle,
  User,
  WalletCards,
  Wrench,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { useAuthStore } from "../../store/authStore.js";

const buyerMenus = [
  { label: "Home", icon: Home, path: "/" },
  { label: "Vehicles", icon: Car, path: "/vehicles" },
  { label: "Care", icon: Wrench, path: "/mechanics" },
  { label: "Finance", icon: WalletCards, path: "/finance" },
  { label: "Saved", icon: Heart, path: "/favorites" },
  { label: "Profile", icon: User, path: "/profile" },
  { label: "Sell", icon: PlusCircle, path: "/seller" },
];

const sellerMenus = [
  { label: "Dashboard", icon: Home, path: "/dashboard" },
  { label: "Inventory", icon: Car, path: "/inventory" },
  { label: "Post", icon: PlusCircle, path: "/seller" },
  { label: "Business", icon: Building2, path: "/business" },
  { label: "Mechanics", icon: Wrench, path: "/mechanics" },
  { label: "Profile", icon: User, path: "/profile" },
];

export default function BottomNav() {
  const user = useAuthStore((state) => state.user);
  const menus = user?.type === "seller" ? sellerMenus : buyerMenus;

  return (
    <nav
      aria-label="Main navigation"
      className="fixed bottom-0 left-0 right-0 z-50 flex justify-around border-t border-slate-800 bg-slate-900 px-2 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
    >
      {menus.map(({ label, icon: Icon, path }) => (
        <NavLink
          end={path === "/"}
          key={path}
          to={path}
          className={({ isActive }) =>
            `flex min-w-0 flex-1 flex-col items-center gap-1 text-[10px] transition ${
              isActive ? "text-blue-400" : "text-slate-400 hover:text-white"
            }`
          }
        >
          <Icon aria-hidden="true" size={20} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
