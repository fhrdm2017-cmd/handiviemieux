/**
 * HandiVie+ v2 — Script d'adaptation Google Play Store
 * - Supprime/masque uniquement le bouton / lien "Télécharger"
 * - Conserve l'intégralité des fonctionnalités (Parler & Écouter, Pass Prioritaire,
 *   Pilulier & Jour, Lecteur FALC, Calme & Temps, Loisirs & Jeux, Sport & Santé,
 *   20 Aides, GPS & Lieux PMR, Urgence ICE, accessibilité & langues)
 * - Enregistre le Service Worker et injecte le lien manifest si absent
 */
(function () {
  function ensureManifestAndSW() {
    if (!document.querySelector('link[rel="manifest"]')) {
      const link = document.createElement('link');
      link.rel = 'manifest';
      link.href = 'manifest.json';
      document.head.appendChild(link);
    }

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/handiviemieux/sw.js', { scope: '/handiviemieux/' }).catch(() => {});
      });
    }
  }

  function isDownloadControl(el) {
    if (!el || !(el instanceof Element)) return false;
    const tag = el.tagName.toLowerCase();
    if (!['button', 'a', 'div', 'span'].includes(tag)) return false;

    // Éviter de toucher aux grands conteneurs
    if (el.children.length > 2) return false;

    const id = (el.id || '').toLowerCase();
    const cls = (typeof el.className === 'string' ? el.className : '').toLowerCase();
    const dataAction = (el.getAttribute('data-action') || '').toLowerCase();
    const ariaLabel = (el.getAttribute('aria-label') || '').toLowerCase();
    const text = (el.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();

    if (
      dataAction.includes('download') ||
      id.includes('download') ||
      id.includes('telecharger') ||
      cls.includes('btn-download') ||
      cls.includes('download-btn') ||
      el.hasAttribute('download')
    ) {
      return true;
    }

    // Correspondance ciblée sur le bouton "Télécharger" / "Télécharger l'application" (sans toucher à "2,00 €/mois")
    const isExactOrShortDownloadLabel =
      text === 'télécharger' ||
      text === 'telecharger' ||
      text === "télécharger l'application" ||
      text === 'télécharger l’application' ||
      text === 'installer l’application' ||
      text === "installer l'application" ||
      ariaLabel === 'télécharger' ||
      ariaLabel === 'telecharger';

    if (isExactOrShortDownloadLabel && (tag === 'button' || tag === 'a' || el.getAttribute('role') === 'button')) {
      return true;
    }

    return false;
  }

  function hideDownloadControls() {
    document.querySelectorAll('button, a, [role="button"]').forEach((el) => {
      if (isDownloadControl(el)) {
        el.style.setProperty('display', 'none', 'important');
        el.setAttribute('aria-hidden', 'true');
        el.setAttribute('tabindex', '-1');
      }
    });
  }

  ensureManifestAndSW();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', hideDownloadControls);
  } else {
    hideDownloadControls();
  }

  const observer = new MutationObserver(() => {
    hideDownloadControls();
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });

  // Passerelle d'abonnement prête pour Google Play Billing
  window.HandiViePlay = {
    sku: 'handivie_plus_2eur_month',
    priceEurPerMonth: 2.0,
    isAndroidWrapper: () =>
      document.referrer.includes('android-app://') ||
      window.matchMedia('(display-mode: standalone)').matches
  };
})();
