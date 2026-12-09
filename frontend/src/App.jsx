import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import AuthLayout from '@/layouts/AuthLayout';
import AccountLayout from '@/layouts/AccountLayout';
import DashboardLayout from '@/layouts/DashboardLayout';
import AdminLayout from '@/layouts/AdminLayout';
import ProtectedRoute from '@/routes/ProtectedRoute';
import RequireStoreRoute from '@/routes/RequireStoreRoute';
import RequireSuperAdminRoute from '@/routes/RequireSuperAdminRoute';

import LoginPage from '@/pages/auth/LoginPage';
import RegisterPage from '@/pages/auth/RegisterPage';
import VerifyEmailPage from '@/pages/auth/VerifyEmailPage';
import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage';

import AccountHomePage from '@/pages/account/AccountHomePage';
import MyStorePage from '@/pages/account/MyStorePage';
import SupervisePage from '@/pages/account/SupervisePage';
import SupervisedStoreDetailPage from '@/pages/account/SupervisedStoreDetailPage';
import ProfilePage from '@/pages/account/ProfilePage';
import AccountSettingsPage from '@/pages/account/AccountSettingsPage';

import AccueilPage from '@/pages/dashboard/AccueilPage';
import DashboardPage from '@/pages/dashboard/DashboardPage';
import PosPage from '@/pages/pos/PosPage';
import CashDrawerHistoryPage from '@/pages/cashDrawers/CashDrawerHistoryPage';
import ProductsPage from '@/pages/products/ProductsPage';
import StockPage from '@/pages/stock/StockPage';
import SalesHistoryPage from '@/pages/sales/SalesHistoryPage';
import SalesReportPage from '@/pages/reports/SalesReportPage';
import CustomersPage from '@/pages/customers/CustomersPage';
import SuppliersPage from '@/pages/suppliers/SuppliersPage';
import SupplierStorefrontPage from '@/pages/suppliers/SupplierStorefrontPage';
import PurchasesPage from '@/pages/purchases/PurchasesPage';
import NotesPage from '@/pages/notes/NotesPage';
import EmployeesPage from '@/pages/employees/EmployeesPage';
import AuditLogPage from '@/pages/audit-log/AuditLogPage';
import SettingsPage from '@/pages/settings/SettingsPage';
import SubscriptionPlansPage from '@/pages/settings/SubscriptionPlansPage';
import ContactPage from '@/pages/contact/ContactPage';

import AdminDashboardPage from '@/pages/admin/AdminDashboardPage';
import AdminStoresPage from '@/pages/admin/AdminStoresPage';
import AdminUsersPage from '@/pages/admin/AdminUsersPage';
import AdminAuditLogPage from '@/pages/admin/AdminAuditLogPage';
import AdminPlansPage from '@/pages/admin/AdminPlansPage';
import AdminPaymentRequestsPage from '@/pages/admin/AdminPaymentRequestsPage';
import AdminStoreTypesPage from '@/pages/admin/AdminStoreTypesPage';
import AdminContactMessagesPage from '@/pages/admin/AdminContactMessagesPage';
import AdminMarketplacePage from '@/pages/admin/AdminMarketplacePage';
import AdminAppVersionsPage from '@/pages/admin/AdminAppVersionsPage';

import MarketplaceLayout from '@/pages/marketplace/MarketplaceLayout';
import MarketplacePage from '@/pages/marketplace/MarketplacePage';
import MarketplaceProductPage from '@/pages/marketplace/MarketplaceProductPage';
import DownloadPage from '@/pages/download/DownloadPage';
import RootRedirect from '@/routes/RootRedirect';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Authentification */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        </Route>

        {/* MARCHÉ public — atteignable sans connexion, uniquement quand
            l'interrupteur plateforme est activé (§5/§9). Route publique,
            volontairement hors de ProtectedRoute (un visiteur anonyme ne
            doit jamais être redirigé vers /login pour la voir). Mais un
            utilisateur déjà connecté qui y navigue garde son volet latéral
            (MarketplaceLayout bascule sur AccountLayout dans ce cas). */}
        <Route element={<MarketplaceLayout />}>
          <Route path="/marche" element={<MarketplacePage />} />
          <Route path="/marche/produits/:id" element={<MarketplaceProductPage />} />
        </Route>

        {/* Page publique de téléchargement de l'app mobile (§9 du cahier des
            charges "Système de notification de mise à jour", décidé en
            conversation) — jamais derrière ProtectedRoute : le navigateur
            externe ouvert depuis l'app n'a aucune session, et ce lien doit
            rester partageable (WhatsApp) sans compte. */}
        <Route path="/telecharger" element={<DownloadPage />} />

        {/* Espace COMPTE — nécessite une session, PAS de boutique active.
            C'est ici que l'utilisateur atterrit après connexion/inscription. */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AccountLayout />}>
            <Route path="/account" element={<AccountHomePage />} />
            <Route path="/account/store" element={<MyStorePage />} />
            <Route path="/account/supervise" element={<SupervisePage />} />
            <Route path="/account/supervise/:storeId" element={<SupervisedStoreDetailPage />} />
            <Route path="/account/profile" element={<ProfilePage />} />
            <Route path="/account/settings" element={<AccountSettingsPage />} />
            <Route path="/account/contact" element={<ContactPage />} />
          </Route>
        </Route>

        {/* Espace BOUTIQUE — nécessite une boutique active. Atteint depuis
            "Ma Boutique" en cliquant sur "Ouvrir" ou juste après création. */}
        <Route element={<RequireStoreRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/accueil" element={<AccueilPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/pos" element={<PosPage />} />
            <Route path="/cash-drawers" element={<CashDrawerHistoryPage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/stock" element={<StockPage />} />
            <Route path="/sales" element={<SalesHistoryPage />} />
            <Route path="/reports/sales" element={<SalesReportPage />} />
            <Route path="/customers" element={<CustomersPage />} />
            <Route path="/suppliers" element={<SuppliersPage />} />
            <Route path="/suppliers/:storeId/order" element={<SupplierStorefrontPage />} />
            <Route path="/purchases" element={<PurchasesPage />} />
            <Route path="/notes" element={<NotesPage />} />
            <Route path="/employees" element={<EmployeesPage />} />
            <Route path="/audit-log" element={<AuditLogPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/settings/plans" element={<SubscriptionPlansPage />} />
            <Route path="/contact" element={<ContactPage />} />
          </Route>
        </Route>

        {/* Espace SUPER ADMIN — plateforme entière, tous clients confondus
            (§3.1 du cahier des charges). N'exige PAS de boutique active. */}
        <Route element={<RequireSuperAdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin/stores" element={<AdminStoresPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/audit-log" element={<AdminAuditLogPage />} />
            <Route path="/admin/plans" element={<AdminPlansPage />} />
            <Route path="/admin/payment-requests" element={<AdminPaymentRequestsPage />} />
            <Route path="/admin/store-types" element={<AdminStoreTypesPage />} />
            <Route path="/admin/contact-messages" element={<AdminContactMessagesPage />} />
            <Route path="/admin/marketplace" element={<AdminMarketplacePage />} />
            <Route path="/admin/app-versions" element={<AdminAppVersionsPage />} />
          </Route>
        </Route>

        <Route path="/" element={<RootRedirect />} />
        <Route path="*" element={<Navigate to="/account" replace />} />
      </Routes>
    </BrowserRouter>
  );
}