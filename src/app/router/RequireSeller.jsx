import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuthStore } from "../../store/authStore.js";

export default function RequireSeller() {
  const user = useAuthStore((state) => state.user);
  const location = useLocation();

  if (user?.type !== "seller") {
    return (
      <Navigate
        replace
        to="/login"
        state={{ from: { pathname: location.pathname } }}
      />
    );
  }

  return <Outlet />;
}
