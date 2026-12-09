import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../../../state/auth_state.dart';

class AccueilPage extends StatelessWidget {
  const AccueilPage({super.key});

  @override
  Widget build(BuildContext context) {
    final activeStore = context.watch<AuthState>().activeStore;
    final firstName =
        context.watch<AuthState>().user?.fullName.split(' ').first ??
            'Utilisateur';

    const quickActions = <_QuickActionData>[
      _QuickActionData(
          'Accueil', Icons.home_rounded, '/workspace', Colors.blue),
      _QuickActionData('Tableau de bord', Icons.dashboard_rounded,
          '/workspace/dashboard', Colors.indigo),
      _QuickActionData('Produits', Icons.inventory_2_rounded,
          '/workspace/products', Colors.deepPurple),
      _QuickActionData('Ventes', Icons.receipt_long_rounded, '/workspace/sales',
          Colors.green),
      _QuickActionData('Clients', Icons.people_alt_rounded,
          '/workspace/customers', Colors.orange),
      _QuickActionData(
          'Stock', Icons.warehouse_rounded, '/workspace/stock', Colors.pink),
      _QuickActionData('Achats', Icons.shopping_bag_rounded,
          '/workspace/purchases', Colors.red),
      _QuickActionData('Paramètres', Icons.settings_rounded,
          '/workspace/settings', Colors.blueGrey),
    ];

    const summaryCards = <_SummaryCardData>[
      _SummaryCardData('Ventes du jour', '0', 'Aucune vente enregistrée',
          Color(0xFFEAF3FF), Colors.blue),
      _SummaryCardData('Commandes', '0', 'Suivi en temps réel',
          Color(0xFFE9E7FF), Colors.indigo),
      _SummaryCardData('Stock', 'À vérifier', 'Produits à contrôler',
          Color(0xFFFFF3E0), Colors.orange),
      _SummaryCardData(
          'Clients', '0', 'Base clientèle', Color(0xFFEAFBF1), Colors.green),
    ];

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Container(
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(28),
            gradient: const LinearGradient(
              colors: [Color(0xFF082C48), Color(0xFF0F5E9C), Color(0xFF3B82F6)],
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
            ),
            boxShadow: [
              BoxShadow(
                color: Colors.blue.withValues(alpha: 0.22),
                blurRadius: 22,
                offset: const Offset(0, 14),
              ),
            ],
          ),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Bienvenue, $firstName',
                      style: const TextStyle(
                        color: Colors.white70,
                        fontSize: 14,
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                    const SizedBox(height: 8),
                    const Text(
                      'ACCUEIL',
                      style: TextStyle(
                        color: Colors.white,
                        fontSize: 30,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ],
                ),
              ),
              Flexible(
                child: Container(
                padding:
                    const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                decoration: BoxDecoration(
                  color: Colors.white.withValues(alpha: 0.12),
                  borderRadius: BorderRadius.circular(999),
                  border: Border.all(color: Colors.white.withValues(alpha: 0.18)),
                ),
                child: Text(
                  activeStore?.name ?? 'Boutique',
                  overflow: TextOverflow.ellipsis,
                  maxLines: 1,
                  style: const TextStyle(
                    color: Colors.white,
                    fontSize: 12,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 22),
        const Text(
          'Aperçu',
          style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700),
        ),
        const SizedBox(height: 12),
        GridView.builder(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          itemCount: summaryCards.length,
          gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
            crossAxisCount: 2,
            crossAxisSpacing: 10,
            mainAxisSpacing: 10,
            childAspectRatio: 1.6,
          ),
          itemBuilder: (context, index) {
            final card = summaryCards[index];
            return Container(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
              decoration: BoxDecoration(
                color: card.badgeColor,
                borderRadius: BorderRadius.circular(16),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    card.label,
                    style: TextStyle(
                      fontSize: 11,
                      fontWeight: FontWeight.w600,
                      color: card.iconColor,
                    ),
                  ),
                  Text(
                    card.value,
                    style: TextStyle(
                      fontSize: 22,
                      fontWeight: FontWeight.w800,
                      color: card.iconColor,
                    ),
                  ),
                  Text(
                    card.subtitle,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      fontSize: 10,
                      color: card.iconColor.withValues(alpha: 0.7),
                    ),
                  ),
                ],
              ),
            );
          },
        ),
        const SizedBox(height: 22),
        const Text(
          'Navigation rapide',
          style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700),
        ),
        const SizedBox(height: 12),
        GridView.builder(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          itemCount: quickActions.length,
          gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
            crossAxisCount: 2,
            crossAxisSpacing: 12,
            mainAxisSpacing: 12,
            childAspectRatio: 0.9,
          ),
          itemBuilder: (context, index) {
            final action = quickActions[index];
            return Material(
              color: Colors.transparent,
              child: InkWell(
                borderRadius: BorderRadius.circular(22),
                onTap: () => context.go(action.path),
                child: Ink(
                  decoration: BoxDecoration(
                    borderRadius: BorderRadius.circular(22),
                    border: Border.all(color: Colors.grey.shade200),
                    color: Colors.white,
                    boxShadow: [
                      BoxShadow(
                        color: Colors.black.withValues(alpha: 0.04),
                        blurRadius: 10,
                        offset: const Offset(0, 8),
                      ),
                    ],
                  ),
                  child: Padding(
                    padding: const EdgeInsets.all(14),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Container(
                              width: 46,
                              height: 46,
                              decoration: BoxDecoration(
                                borderRadius: BorderRadius.circular(16),
                                gradient: LinearGradient(
                                  colors: [
                                    action.color.withValues(alpha: 0.9),
                                    action.color
                                  ],
                                  begin: Alignment.topLeft,
                                  end: Alignment.bottomRight,
                                ),
                              ),
                              child: Icon(action.icon,
                                  color: Colors.white, size: 22),
                            ),
                            const Icon(Icons.arrow_forward_rounded,
                                color: Colors.grey),
                          ],
                        ),
                        const SizedBox(height: 18),
                        Text(
                          action.label,
                          maxLines: 2,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                            fontWeight: FontWeight.w700,
                            fontSize: 16,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            );
          },
        ),
      ],
    );
  }
}

class _QuickActionData {
  const _QuickActionData(this.label, this.icon, this.path, this.color);

  final String label;
  final IconData icon;
  final String path;
  final Color color;
}

class _SummaryCardData {
  const _SummaryCardData(
      this.label, this.value, this.subtitle, this.badgeColor, this.iconColor);

  final String label;
  final String value;
  final String subtitle;
  final Color badgeColor;
  final Color iconColor;
}
