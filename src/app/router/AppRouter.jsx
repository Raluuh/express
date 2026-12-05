import { Route, Routes } from "react-router-dom";
import BusinessPage from "../../modules/business/pages/BusinessPage.jsx";
import StaffPage from "../../modules/business/pages/StaffPage.jsx";
import LeadDashboard from "../../modules/crm/pages/LeadDashboard.jsx";
import EditVehiclePage from "../../modules/seller/pages/EditVehiclePage.jsx";
import LoginPage from "../../modules/auth/pages/LoginPage.jsx";
import RegisterPage from "../../modules/auth/pages/RegisterPage.jsx";
import MainLayout from "../layouts/MainLayout.jsx";
import RequirePermission from "./RequirePermission.jsx";
import RequireSeller from "./RequireSeller.jsx";
import DiscoverPage from "../../modules/marketplace/pages/DiscoverPage.jsx";
import VehiclesPage from "../../modules/vehicles/pages/VehiclesPage.jsx";
import VehicleDetailsPage from "../../modules/vehicles/pages/VehicleDetailsPage.jsx";
import MechanicsPage from "../../modules/mechanics/pages/MechanicsPage.jsx";
import ProfilePage from "../../modules/profile/pages/ProfilePage.jsx";
import BudgetPage from "../../modules/budget/pages/BudgetPage.jsx";
import FavouritesPage from "../../modules/favourites/pages/FavouritesPage.jsx";
import SellerPage from "../../modules/seller/pages/SellerPage.jsx";
import InventoryPage from "../../modules/seller/pages/InventoryPage.jsx";
import SellerDashboardPage from "../../modules/seller/pages/SellerDashboardPage.jsx";
import InspectionPage from "../../modules/inspections/pages/InspectionPage.jsx";
import InspectionReportPage from "../../modules/inspections/pages/InspectionReportPage.jsx";
import PrequalificationPage from "../../modules/finance/pages/PrequalificationPage.jsx";
import TestDriveDashboard from "../../modules/testdrive/pages/TestDriveDashboard.jsx";

export default function AppRouter() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<DiscoverPage />} />
        <Route path="vehicles" element={<VehiclesPage />} />
        <Route path="vehicles/:id" element={<VehicleDetailsPage />} />
        <Route path="mechanics" element={<MechanicsPage />} />
        <Route path="budget" element={<BudgetPage />} />
        <Route path="finance" element={<PrequalificationPage />} />
        <Route path="favorites" element={<FavouritesPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route element={<RequireSeller />}>
          <Route element={<RequirePermission permission="inventory" />}>
            <Route path="dashboard" element={<SellerDashboardPage />} />
            <Route path="seller" element={<SellerPage />} />
            <Route path="inventory" element={<InventoryPage />} />
            <Route path="edit-vehicle/:id" element={<EditVehiclePage />} />
          </Route>
          <Route element={<RequirePermission permission="business" />}>
            <Route path="business" element={<BusinessPage />} />
          </Route>
          <Route element={<RequirePermission permission="staff" />}>
            <Route path="staff" element={<StaffPage />} />
          </Route>
          <Route element={<RequirePermission permission="inspection" />}>
            <Route path="inspections" element={<InspectionPage />} />
            <Route
              path="inspection/:id"
              element={<InspectionReportPage />}
            />
          </Route>
          <Route element={<RequirePermission permission="crm" />}>
            <Route path="crm" element={<LeadDashboard />} />
            <Route path="leads" element={<LeadDashboard />} />
          </Route>
          <Route element={<RequirePermission permission="testdrive" />}>
            <Route path="test-drives" element={<TestDriveDashboard />} />
          </Route>
        </Route>
        <Route
          path="*"
          element={
            <section className="mx-auto max-w-6xl px-6 py-20">
              <h1 className="text-3xl font-bold">Page not found</h1>
              <p className="mt-3 text-slate-400">
                The page you requested does not exist.
              </p>
            </section>
          }
        />
      </Route>
    </Routes>
  );
}
