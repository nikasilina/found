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
  notice.hidden = true;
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
  } else if (preference !== 'declined') {
    notice.hidden = false;
  }
}
