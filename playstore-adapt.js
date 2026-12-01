(function () {
  const SW_URL = '/handiviemieux/sw.js';
  const SW_SCOPE = '/handiviemieux/';
  let isApplying = false;
  let scheduled = false;

  function ensureManifestAndSW() {
    if (!document.querySelector('link[rel="manifest"]')) {
      const link = document.createElement('link');
      link.rel = 'manifest';
      link.href = '/handiviemieux/manifest.json';
      document.head.appendChild(link);
    }

    if ('serviceWorker' in navigator) {
      const registerSW = () => {
        navigator.serviceWorker.register(SW_URL, { scope: SW_SCOPE }).catch((err) => {
          console.warn('[PlayStoreAdapt] SW registration failed:', err);
        });
      };

      if (document.readyState === 'complete') {
        registerSW();
      } else {
        window.addEventListener('load', registerSW, { once: true });
      }
    }
  }

  function isDownloadControl(el) {
    if (!el || !(el instanceof Element)) return false;
    const tag = el.tagName.toLowerCase();
    if (!['button', 'a', 'div', 'span'].includes(tag)) return false;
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

    const isDownloadLabel =
      text === 'télécharger' ||
      text === 'telecharger' ||
      text === "télécharger l'application" ||
      text === 'télécharger l’application' ||
      text === 'installer l’application' ||
      text === "installer l'application" ||
      ariaLabel === 'télécharger' ||
      ariaLabel === 'telecharger';

    return isDownloadLabel && (tag === 'button' || tag === 'a' || el.getAttribute('role') === 'button');
  }

  function cleanSubscriptionDownloadMentions() {
    document.querySelectorAll('li, p, span, div').forEach((el) => {
      if (el.children.length > 0) return;
      const raw = (el.textContent || '').trim();
      const lower = raw.toLowerCase();
      if (lower.includes('application téléchargeable') || lower.includes('fichier html autonome')) {
        const nextText = raw
          .replace(/Application téléchargeable\s*\(fichier HTML autonome\s*&\s*PWA\)/gi, 'Application disponible sur Google Play & PWA')
          .replace(/Application téléchargeable/gi, 'Application disponible sur Google Play')
          .replace(/\(fichier HTML autonome\s*&\s*PWA\)/gi, '(Google Play & PWA)');

        if (nextText !== raw) {
          el.textContent = nextText;
        }
      }
    });
  }

  function runAdaptations() {
    if (isApplying) return;
    isApplying = true;
    try {
      document.querySelectorAll('button, a, [role="button"]').forEach((el) => {
        if (isDownloadControl(el) && el.style.display !== 'none') {
          el.style.setProperty('display', 'none', 'important');
          el.setAttribute('aria-hidden', 'true');
          el.setAttribute('tabindex', '-1');
        }
      });
      cleanSubscriptionDownloadMentions();
    } finally {
      isApplying = false;
    }
  }

  function scheduleAdaptations() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      runAdaptations();
    });
  }

  ensureManifestAndSW();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runAdaptations, { once: true });
  } else {
    runAdaptations();
  }

  const observer = new MutationObserver(() => {
    if (!isApplying) {
      scheduleAdaptations();
    }
  });

  if (document.body) {
    observer.observe(document.body, { childList: true, subtree: true });
  } else {
    document.addEventListener(
      'DOMContentLoaded',
      () => {
        if (document.body) {
          observer.observe(document.body, { childList: true, subtree: true });
        }
      },
      { once: true }
    );
  }
})();
