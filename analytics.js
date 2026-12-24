{
  const counterId = 115218076;
  const preferenceKey = 'found-analytics-preference';
  let preference = null;
  let metrikaStarted = false;

  try {
    preference = localStorage.getItem(preferenceKey);
  } catch {
    // Choice can still be applied to the current page.
  }

  function startMetrika() {
    if (metrikaStarted || !/^https?:$/.test(location.protocol)) return;

    metrikaStarted = true;
    window[`disableYaCounter${counterId}`] = false;
    if (!window.ym) {
      window.ym = function () {
        (window.ym.a = window.ym.a || []).push(arguments);
      };
      window.ym.l = Date.now();

      const script = document.createElement('script');
      script.async = true;
      script.src = `https://mc.yandex.ru/metrika/tag.js?id=${counterId}`;
      document.head.append(script);
    }

    window.ym(counterId, 'init', {
      ssr: true,
      webvisor: true,
      clickmap: true,
      ecommerce: 'dataLayer',
      referrer: document.referrer,
      url: location.href,
      accurateTrackBounce: true,
      trackLinks: true,
    });
  }

  window.foundGoal = (goal) => {
    if (preference === 'accepted' && metrikaStarted && typeof window.ym === 'function') {
      try {
        window.ym(counterId, 'reachGoal', goal);
      } catch {
        // Analytics must not interrupt site interactions.
      }
    }
  };

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-goal]');
    if (link) window.foundGoal(link.dataset.goal);
  });

  document.querySelectorAll('.faq-questions details').forEach((details) => {
    details.addEventListener('toggle', () => {
      if (details.open && !details.hasAttribute('data-closing')) window.foundGoal('faq_open');
    });
  });

  document.querySelector('.signup-form')?.addEventListener('focusin', (event) => {
    if (event.target.matches('input[name="name"], input[name="email"]')) {
      if (preference === 'accepted' && metrikaStarted && !event.currentTarget.dataset.goalStarted) {
        event.currentTarget.dataset.goalStarted = 'true';
        window.foundGoal('signup_start');
      }
    }
  });

  const lastPassport = document.querySelector('.passport-page:last-child');
  if (lastPassport && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && preference === 'accepted' && metrikaStarted) {
        window.foundGoal('passports_complete');
        observer.disconnect();
      }
    }, { threshold: 0.6 });
    observer.observe(lastPassport);
  }

  const notice = document.createElement('aside');
  notice.className = 'analytics-notice';
  notice.setAttribute('aria-label', 'Уведомление об аналитике сайта');
  notice.innerHTML = `
    <div class="analytics-notice-copy">
      <p>Мы используем Яндекс Метрику и&nbsp;cookie, чтобы сделать Found удобнее.</p>
      <a href="privacy.html">Политика конфиденциальности</a>
    </div>
    <div class="analytics-notice-actions">
      <button class="analytics-decline" type="button">Отклонить</button>
      <button class="analytics-accept" type="button">Согласен</button>
    </div>
  `;
  const isReload = performance.getEntriesByType('navigation')[0]?.type === 'reload';
  notice.hidden = !isReload && (preference === 'accepted' || preference === 'declined');
  document.body.append(notice);

  function chooseAnalytics(accepted) {
    preference = accepted ? 'accepted' : 'declined';
    try {
      localStorage.setItem(preferenceKey, preference);
    } catch {
      // Apply the choice for this page when browser storage is unavailable.
    }
    notice.hidden = true;
    if (accepted) {
      startMetrika();
    } else {
      window[`disableYaCounter${counterId}`] = true;
      if (metrikaStarted) {
        window.ym(counterId, 'destruct');
        metrikaStarted = false;
      }
    }
  }

  notice.querySelector('.analytics-accept').addEventListener('click', () => chooseAnalytics(true));
  notice.querySelector('.analytics-decline').addEventListener('click', () => chooseAnalytics(false));
  document.querySelectorAll('[data-analytics-settings]').forEach((button) => {
    button.addEventListener('click', () => {
      notice.hidden = false;
      notice.querySelector('.analytics-accept').focus();
    });
  });

  if (preference === 'accepted') {
    startMetrika();
  }
}
