const footerImage = document.querySelector('.footer-image');

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;

    footerImage.classList.replace('is-waiting', 'has-entered');
    observer.disconnect();
  }, { threshold: 0.3 });

  footerImage.classList.add('is-waiting');
  observer.observe(footerImage);
}

{
  const signupForm = document.querySelector('.signup-form');
  const signupStatus = signupForm.querySelector('.signup-status');
  const signupName = signupForm.elements.namedItem('name');
  const signupEmail = signupForm.elements.namedItem('email');
  const signupButton = signupForm.querySelector('button[type="submit"]');
  const signupConsent = signupForm.elements.namedItem('consent');
  const signupDelete = signupForm.querySelector('.signup-delete');
  const storageKey = 'found-early-access-draft';

  try {
    const draft = JSON.parse(localStorage.getItem(storageKey));
    if (draft && typeof draft.name === 'string' && typeof draft.email === 'string') {
      signupName.value = draft.name;
      signupEmail.value = draft.email;
      signupDelete.hidden = false;
    }
  } catch {
    // The form still accepts input when browser storage is unavailable.
  }

  signupButton.disabled = false;
  signupName.addEventListener('input', () => signupName.setCustomValidity(''));
  signupForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!signupForm.reportValidity() || !signupConsent.checked) return;
    const name = signupName.value.trim();
    if (!name) {
      signupName.setCustomValidity('Укажи своё имя.');
      signupName.reportValidity();
      return;
    }

    try {
      localStorage.setItem(storageKey, JSON.stringify({ name, email: signupEmail.value.trim(), consentAt: new Date().toISOString() }));
      signupStatus.textContent = 'Данные сохранены в этом браузере.';
      signupDelete.hidden = false;
    } catch {
      signupStatus.textContent = 'Сохранение в этом браузере недоступно.';
    }
  });
  signupDelete.addEventListener('click', () => {
    try {
      localStorage.removeItem(storageKey);
      signupForm.reset();
      signupDelete.hidden = true;
      signupStatus.textContent = 'Сохранённые данные удалены.';
    } catch {
      signupStatus.textContent = 'Не удалось удалить данные. Проверь настройки хранилища браузера.';
    }
  });
}

{
  const siteFooter = document.querySelector('.site-footer');
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const mobileViewport = window.matchMedia('(max-width: 740px)');

  function updateBrowserColor() {
    const footerVisible = mobileViewport.matches
      && siteFooter.getBoundingClientRect().top < window.innerHeight;
    document.documentElement.classList.toggle('footer-is-visible', footerVisible);
    const color = footerVisible ? '#2c2c2c' : '#f2efe8';
    if (themeColor.content !== color) themeColor.content = color;
  }

  window.addEventListener('scroll', updateBrowserColor, { passive: true });
  window.addEventListener('resize', updateBrowserColor);
  window.addEventListener('pageshow', updateBrowserColor);
  updateBrowserColor();
}
