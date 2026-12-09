import { ArrowRight, Boxes, Package, Receipt, Settings, ShoppingBag, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';

const quickActions = [
  { key: 'sales', label: 'Ventes', path: '/sales', icon: Receipt, tone: 'from-emerald-600 to-teal-500' },
  { key: 'products', label: 'Produits', path: '/products', icon: Package, tone: 'from-violet-600 to-indigo-500' },
  { key: 'customers', label: 'Clients', path: '/customers', icon: Users, tone: 'from-amber-500 to-orange-500' },
  { key: 'stock', label: 'Stock', path: '/stock', icon: Boxes, tone: 'from-fuchsia-600 to-pink-500' },
  { key: 'purchases', label: 'Achats', path: '/purchases', icon: ShoppingBag, tone: 'from-rose-600 to-red-500' },
  { key: 'settings', label: 'Paramètres', path: '/settings', icon: Settings, tone: 'from-slate-700 to-slate-500' },
];

const overviewCards = [
  { label: 'Ventes du jour', value: '0', hint: 'Aucune vente enregistrée', accent: 'bg-sky-50 text-sky-700' },
  { label: 'Commandes', value: '0', hint: 'Suivi en temps réel', accent: 'bg-violet-50 text-violet-700' },
  { label: 'Stock', value: 'À vérifier', hint: 'Produits à contrôler', accent: 'bg-amber-50 text-amber-700' },
  { label: 'Clients', value: '0', hint: 'Base clients', accent: 'bg-emerald-50 text-emerald-700' },
];

export default function AccueilPage() {
  const { activeStore, user } = useAuthStore();
  const firstName = user?.fullName?.split(' ')[0] || 'Utilisateur';

  return (
    <div className="space-y-6">
      {/* Bannière de bienvenue */}
      <div className="rounded-[28px] bg-gradient-to-br from-brand-700 via-brand-600 to-sky-600 p-6 text-white shadow-[0_20px_45px_rgba(15,94,156,0.22)]">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm text-brand-100">Bienvenue, {firstName}</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">Accueil</h1>
          </div>
          <div className="inline-flex max-w-[200px] items-center truncate rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-sm text-brand-50 backdrop-blur-sm">
            {activeStore?.name || '—'}
          </div>
        </div>
      </div>

      {/* Aperçu rapide */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-800">Aperçu</h2>
          <span className="text-xs uppercase tracking-[0.12em] text-slate-400">Aujourd'hui</span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {overviewCards.map((card) => (
            <div key={card.label} className={`rounded-2xl p-4 ${card.accent}`}>
              <p className="text-xs font-semibold uppercase tracking-wide opacity-70">{card.label}</p>
              <p className="mt-1 text-2xl font-extrabold">{card.value}</p>
              <p className="mt-1 truncate text-[11px] opacity-60">{card.hint}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Navigation rapide */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-800">Navigation rapide</h2>
          <span className="text-xs uppercase tracking-[0.12em] text-slate-400">Modules</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {quickActions.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.key}
                to={item.path}
                className={`group relative overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br ${item.tone} p-[1px] shadow-[0_16px_30px_rgba(15,23,42,0.08)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_rgba(15,23,42,0.12)]`}
              >
                <div className="flex h-full min-h-[140px] flex-col justify-between rounded-[15px] bg-white/95 p-4 backdrop-blur-sm">
                  <div className="flex items-center justify-between">
                    <div className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${item.tone} text-white`}>
                      <Icon size={20} />
                    </div>
                    <ArrowRight size={16} className="text-slate-400 transition group-hover:text-slate-700" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.12em] text-slate-400">Module</p>
                    <h3 className="mt-1 truncate text-base font-semibold text-slate-800">{item.label}</h3>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
