(() => {
  const endpoint = 'https://script.google.com/macros/s/AKfycbyyt3l5Fu18GiPFUNanfIlQUp4X25IW1zjlICbP86slnHhDkNsios1I_7ywH8Bi1UppXQ/exec';
  const hosts = new Set(['gaaffiliated.com', 'www.gaaffiliated.com']);
  if (!hosts.has(location.hostname)) return;

  const activityKey = 'ga-visit-last-activity';
  const visitTimeout = 30 * 60 * 1000;

  function recordVisit() {
    if (document.visibilityState !== 'visible' || document.prerendering) return;
    document.removeEventListener('visibilitychange', recordVisit);
    document.removeEventListener('prerenderingchange', recordVisit);

    const now = Date.now();
    let previousActivity = 0;
    try {
      previousActivity = Number(localStorage.getItem(activityKey));
      localStorage.setItem(activityKey, String(now));
    } catch {
      // Restricted browser storage still permits an alert for this page.
    }

    if (previousActivity > 0 && now - previousActivity < visitTimeout) return;

    const body = new URLSearchParams({
      page: location.pathname,
      visit: crypto.randomUUID(),
    });
    fetch(endpoint, {
      method: 'POST',
      body,
      mode: 'no-cors',
      credentials: 'omit',
      keepalive: true,
      referrerPolicy: 'no-referrer',
    }).catch(() => {
      try {
        if (localStorage.getItem(activityKey) === String(now)) {
          localStorage.removeItem(activityKey);
        }
      } catch {
        // The alert must never interfere with the page.
      }
    });
  }

  document.addEventListener('visibilitychange', recordVisit);
  document.addEventListener('prerenderingchange', recordVisit);
  recordVisit();
})();
