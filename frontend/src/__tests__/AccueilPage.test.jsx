import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, test, expect, vi, beforeEach } from 'vitest';
import AccueilPage from '../pages/dashboard/AccueilPage';

// Mock authStore
vi.mock('@/store/authStore', () => ({
  useAuthStore: vi.fn(),
}));

import { useAuthStore } from '@/store/authStore';

function renderPage(authOverrides = {}) {
  useAuthStore.mockReturnValue({
    user: null,
    activeStore: null,
    ...authOverrides,
  });
  return render(
    <MemoryRouter>
      <AccueilPage />
    </MemoryRouter>
  );
}

beforeEach(() => vi.clearAllMocks());

// ─── Banner ──────────────────────────────────────────────────────────────────

describe('Welcome banner', () => {
  test('shows fallback name when user is null', () => {
    renderPage();
    expect(screen.getByText(/Bienvenue, Utilisateur/i)).toBeInTheDocument();
  });

  test('shows first name from fullName', () => {
    renderPage({ user: { fullName: 'Alice Martin' } });
    expect(screen.getByText(/Bienvenue, Alice/i)).toBeInTheDocument();
  });

  test('shows store name when activeStore is set', () => {
    renderPage({ activeStore: { name: 'Ma Boutique' } });
    expect(screen.getByText('Ma Boutique')).toBeInTheDocument();
  });

  test('shows dash when no active store', () => {
    renderPage();
    expect(screen.getByText('—')).toBeInTheDocument();
  });
});

// ─── Aperçu cards ────────────────────────────────────────────────────────────

describe('Aperçu section', () => {
  test('renders section heading', () => {
    renderPage();
    expect(screen.getByText('Aperçu')).toBeInTheDocument();
  });

  test('renders all 4 overview cards', () => {
    renderPage();
    expect(screen.getByText('Ventes du jour')).toBeInTheDocument();
    expect(screen.getByText('Commandes')).toBeInTheDocument();
    // "Stock" and "Clients" appear in both Aperçu cards and Navigation rapide cards
    expect(screen.getAllByText('Stock').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Clients').length).toBeGreaterThanOrEqual(1);
    // Verify the Aperçu unique value placeholder is rendered
    expect(screen.getByText('À vérifier')).toBeInTheDocument();
    expect(screen.getByText('Aucune vente enregistrée')).toBeInTheDocument();
  });
});

// ─── Quick actions ───────────────────────────────────────────────────────────

describe('Navigation rapide', () => {
  test('renders section heading', () => {
    renderPage();
    expect(screen.getByText('Navigation rapide')).toBeInTheDocument();
  });

  test('renders link to /sales', () => {
    renderPage();
    const link = screen.getByRole('link', { name: /Ventes/i });
    expect(link).toHaveAttribute('href', '/sales');
  });

  test('renders link to /products', () => {
    renderPage();
    const link = screen.getByRole('link', { name: /Produits/i });
    expect(link).toHaveAttribute('href', '/products');
  });

  test('renders link to /settings', () => {
    renderPage();
    const link = screen.getByRole('link', { name: /Paramètres/i });
    expect(link).toHaveAttribute('href', '/settings');
  });
});
