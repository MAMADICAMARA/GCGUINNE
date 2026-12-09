import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { ChevronLeft, Menu, Store, X } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { getNavForRole } from '@/routes/navigation';
import PlanStatusBanner from '@/components/PlanStatusBanner';
import DownloadAppBanner from '@/components/DownloadAppBanner';
import VoidReturnPermissionSync from '@/components/VoidReturnPermissionSync';
import EditPricePermissionSync from '@/components/EditPricePermissionSync';
import AddProductPermissionSync from '@/components/AddProductPermissionSync';
import ManageStockPermissionSync from '@/components/ManageStockPermissionSync';
import ManageSuppliersPermissionSync from '@/components/ManageSuppliersPermissionSync';
import ManagePurchasesPermissionSync from '@/components/ManagePurchasesPermissionSync';

export default function DashboardLayout() {
  const {
    user,
    activeStore,
    stores,
    logout,
    canVoidReturn,
    canAddProduct,
    canManageStock,
    canManageSuppliers,
    canManagePurchases,
  } = useAuthStore();
  const navItems = getNavForRole(
    activeStore?.roleCode,
    canVoidReturn,
    canAddProduct,
    canManageStock,
    canManageSuppliers,
    canManagePurchases
  );
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  // Repart d'un logo "valide" à chaque changement (changement de boutique,
  // ou logo mis à jour depuis Paramètres) — sinon un échec de chargement
  // sur une boutique resterait figé même après avoir changé de boutique.
  useEffect(() => {
    setLogoFailed(false);
  }, [activeStore?.logoUrl]);

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Fond semi-transparent visible uniquement sur mobile, quand le menu est ouvert */}
      {isMenuOpen && (
        <div
          className="fixed inset-0 bg-slate-950/45 backdrop-blur-sm z-30 md:hidden"
          onClick={() => setIsMenuOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 right-0 z-40 w-60 h-screen shrink-0 bg-brand-700 text-white flex flex-col border-l border-white/10 shadow-2xl md:border-l-0
          transform transition-transform duration-200 ease-in-out
          md:sticky md:left-0 md:right-auto md:top-0 md:self-start md:translate-x-0 md:shadow-none
          ${isMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="px-5 py-5 border-b border-white/10 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-11 w-11 shrink-0 rounded-lg bg-white/10 flex items-center justify-center overflow-hidden">
              {activeStore?.logoUrl && !logoFailed ? (
                <img
                  src={activeStore.logoUrl}
                  alt=""
                  className="h-full w-full object-cover"
                  onError={() => setLogoFailed(true)}
                />
              ) : (
                <Store size={20} className="text-brand-100" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-sm text-brand-100">Boutique active</p>
              <p className="font-semibold truncate">{activeStore?.name || '—'}</p>
              {stores.length > 1 && (
                <Link
                  to="/account/store"
                  className="mt-1 inline-block text-xs text-brand-100 hover:text-white underline"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Changer de boutique
                </Link>
              )}
            </div>
          </div>
          {/* Bouton fermer, visible uniquement sur mobile */}
          <button
            onClick={() => setIsMenuOpen(false)}
            className="md:hidden shrink-0 text-brand-100 hover:text-white"
            aria-label="Fermer le menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.key}
              to={item.path}
              onClick={() => setIsMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-white text-brand-700 shadow-sm'
                    : 'text-brand-100 hover:bg-white/10'
                }`
              }
            >
              <item.icon size={17} className="shrink-0" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="px-5 py-4 border-t border-white/10">
          <Link
            to="/account"
            className="inline-flex items-center gap-1 text-xs text-brand-100 hover:text-white underline mb-2"
            onClick={() => setIsMenuOpen(false)}
          >
            <ChevronLeft size={14} /> Mon compte
          </Link>
          <p className="text-sm font-medium">{user?.fullName}</p>
          <p className="text-xs text-brand-100">{activeStore?.roleCode}</p>
          <button
            onClick={logout}
            className="mt-2 text-xs text-brand-100 hover:text-white underline"
          >
            Se déconnecter
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        {/* Barre supérieure mobile avec bouton hamburger */}
        <header className="md:hidden flex items-center justify-between gap-3 px-4 py-3 bg-white border-b border-slate-200">
          <p className="font-semibold text-slate-800 truncate">
            {activeStore?.name || '—'}
          </p>
          <button
            onClick={() => setIsMenuOpen(true)}
            className="shrink-0 text-slate-700"
            aria-label="Ouvrir le menu"
          >
            <Menu size={24} />
          </button>
        </header>

        <main className="flex-1 p-4 md:p-6 overflow-y-auto">
          <VoidReturnPermissionSync roleCode={activeStore?.roleCode} />
          <EditPricePermissionSync roleCode={activeStore?.roleCode} />
          <AddProductPermissionSync roleCode={activeStore?.roleCode} />
          <ManageStockPermissionSync roleCode={activeStore?.roleCode} />
          <ManageSuppliersPermissionSync roleCode={activeStore?.roleCode} />
          <ManagePurchasesPermissionSync roleCode={activeStore?.roleCode} />
          <PlanStatusBanner roleCode={activeStore?.roleCode} />
          <DownloadAppBanner />
          <Outlet />
        </main>
      </div>
    </div>
  );
}