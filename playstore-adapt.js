/**
 * HandiVie+ — Script d'adaptation Google Play Store (TWA / WebView)
 * 1. Masque ou supprime le bouton "Télécharger" (inutile dans l'app installée via Play Store)
 * 2. Fournit une passerelle propre vers Google Play Billing (à connecter à votre backend/pont natif)
 */
(function () {
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true ||
    document.referrer.includes('android-app://');

  function removeDownloadButtons() {
    const selectors = [
      '[data-action="download"]',
      '#btn-download',
      '#download-app',
      '.btn-download',
      'a[download]'
    ];
    document.querySelectorAll(selectors.join(',')).forEach((el) => {
      el.remove();
    });

    // Retire également tout bouton ou lien dont le libellé visible est exactement "Télécharger"
    document.querySelectorAll('button, a').forEach((el) => {
      const text = (el.textContent || '').trim().toLowerCase();
      if (text === 'télécharger' || text === 'télécharger l’application' || text === "télécharger l'application") {
        if (isStandalone || window.location.hostname.endsWith('github.io')) {
          el.style.display = 'none';
          el.setAttribute('aria-hidden', 'true');
        }
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', removeDownloadButtons);
  } else {
    removeDownloadButtons();
  }

  const observer = new MutationObserver(removeDownloadButtons);
  observer.observe(document.documentElement, { childList: true, subtree: true });

  // Pont d'abonnement : remplacer par l'appel Google Play Billing / Digital Goods API
  window.HandiVieBilling = {
    productId: 'handivie_plus_monthly_2eur',
    async startSubscription() {
      if ('getDigitalGoodsService' in window) {
        try {
          const service = await window.getDigitalGoodsService('https://play.google.com/billing');
          const details = await service.getDetails([this.productId]);
          if (details && details.length > 0) {
            // Déclencher l'achat via PaymentRequest selon votre intégration TWA
            return { ok: true, method: 'play_billing' };
          }
        } catch (err) {
          console.warn('Google Play Billing non disponible dans ce contexte :', err);
        }
      }
      return { ok: false, fallback: 'open_subscription_modal' };
    }
  };
})();
