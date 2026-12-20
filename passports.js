const passports = document.querySelector('.passports');
const passportFrame = passports.querySelector('.passports-frame');
const wideScreen = window.matchMedia('(min-width: 741px)');
const gallery = passports.querySelector('.passport-gallery');
const copy = document.querySelector('.passports-copy');
const descriptions = copy.querySelector('.passport-descriptions');
const [defaultDescription, collectionDescription] = descriptions.children;
const lastPage = gallery.children.length - 1;
const previousButton = passports.querySelector('.passport-prev');
const nextButton = passports.querySelector('.passport-next');
const passportCount = passports.querySelector('.passport-count');
const reducedPassportMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let updateFrame = 0;

function currentPassport() {
  return Math.round(gallery.scrollLeft / gallery.clientWidth);
}

function updatePassportDescription() {
  const index = Math.max(0, Math.min(lastPage, currentPassport()));
  previousButton.disabled = index === 0;
  nextButton.disabled = index === lastPage;
  const count = `${index + 1}/${lastPage + 1}`;
  if (passportCount.textContent !== count) passportCount.textContent = count;
  const showCollection = index === lastPage;
  if (descriptions.classList.contains('shows-collection') === showCollection) return;

  descriptions.classList.toggle('shows-collection', showCollection);
  defaultDescription.setAttribute('aria-hidden', String(showCollection));
  collectionDescription.setAttribute('aria-hidden', String(!showCollection));
}

gallery.addEventListener('scroll', updatePassportDescription, { passive: true });
window.addEventListener('pageshow', updatePassportDescription);

function scrollRange() {
  const offset = parseFloat(getComputedStyle(passportFrame).top);
  return {
    position: offset - passports.getBoundingClientRect().top,
    distance: passports.offsetHeight - passportFrame.offsetHeight,
  };
}

function updateGalleryFromPage() {
  updateFrame = 0;
  if (!wideScreen.matches) return;
  const { position, distance } = scrollRange();
  if (distance <= 0) return;
  const progress = Math.max(0, Math.min(1, position / distance));
  gallery.scrollLeft = progress * (gallery.scrollWidth - gallery.clientWidth);
  updatePassportDescription();
}

function scheduleGalleryUpdate() {
  if (wideScreen.matches && !updateFrame) {
    updateFrame = requestAnimationFrame(updateGalleryFromPage);
  }
}

function showPassport(index) {
  const behavior = reducedPassportMotion.matches ? 'instant' : 'smooth';
  if (wideScreen.matches) {
    const { position, distance } = scrollRange();
    window.scrollBy({ top: distance * index / lastPage - position, behavior });
  } else {
    gallery.scrollTo({ left: index * gallery.clientWidth, behavior });
  }
}

passports.classList.add('is-scroll-linked');
window.addEventListener('scroll', scheduleGalleryUpdate, { passive: true });
window.addEventListener('resize', scheduleGalleryUpdate);
window.addEventListener('pageshow', scheduleGalleryUpdate);
scheduleGalleryUpdate();

passports.addEventListener('wheel', (event) => {
  if (event.ctrlKey || !wideScreen.matches) return;
  if (!event.shiftKey && Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;

  const { position, distance } = scrollRange();
  if (position < -1 || position > distance + 1) return;

  const delta = event.deltaX || event.deltaY;
  const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? passportFrame.clientHeight : 1;
  event.preventDefault();
  window.scrollBy({ top: delta * unit, behavior: 'instant' });
}, { passive: false });

previousButton.addEventListener('click', () => showPassport(Math.max(0, currentPassport() - 1)));
nextButton.addEventListener('click', () => showPassport(Math.min(lastPage, currentPassport() + 1)));
window.addEventListener('resize', updatePassportDescription);
updatePassportDescription();

gallery.addEventListener('keydown', (event) => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;

  event.preventDefault();
  const next = currentPassport() + (event.key === 'ArrowRight' ? 1 : -1);
  showPassport(Math.max(0, Math.min(lastPage, next)));
});

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;

    copy.classList.replace('is-waiting', 'has-entered');
    observer.disconnect();
  }, { threshold: 0.2 });

  copy.classList.add('is-waiting');
  observer.observe(gallery);
}
