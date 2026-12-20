const route = document.querySelector('.about-route');
const desktopRoute = route.querySelector('.route-line:not(.route-line-mobile)');
const mobileRoute = route.querySelector('.route-line-mobile');
const phoneRoute = window.matchMedia('(max-width: 740px)');
const hanger = route.querySelector('.route-hanger');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let frame = 0;

function updateRoute() {
  frame = 0;
  const line = phoneRoute.matches ? mobileRoute : desktopRoute;
  const path = line.querySelector('path');
  const viewBox = line.viewBox.baseVal;
  const length = path.getTotalLength();
  if (reducedMotion.matches) {
    path.removeAttribute('style');
    hanger.removeAttribute('style');
    return;
  }

  const bounds = route.getBoundingClientRect();
  const viewportHeight = document.documentElement.clientHeight;
  const entryDistance = Math.min(bounds.height, viewportHeight);
  const entry = (viewportHeight - bounds.top) / entryDistance;
  const lineProgress = Math.max(0, Math.min(1, (entry - 0.28) / (0.98 - 0.28)));
  const hangerProgress = Math.max(0, Math.min(1, (entry - 0.42) / (1.35 - 0.42)));
  const point = path.getPointAtLength(length * hangerProgress);
  path.style.strokeDasharray = 1;
  path.style.strokeDashoffset = 1 - lineProgress;
  hanger.style.left = `${100 * (point.x - viewBox.x) / viewBox.width}%`;
  hanger.style.top = `${100 * (point.y - viewBox.y) / viewBox.height}%`;
  hanger.style.opacity = Math.min(1, hangerProgress * 30);
}

function scheduleRoute() {
  if (!frame) frame = requestAnimationFrame(updateRoute);
}

window.addEventListener('scroll', scheduleRoute, { passive: true });
window.addEventListener('resize', scheduleRoute);
reducedMotion.addEventListener('change', scheduleRoute);
scheduleRoute();

const aboutCopy = document.querySelector('.about-copy');

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;

    aboutCopy.classList.remove('is-waiting');
    aboutCopy.classList.add('has-entered');
    route.classList.replace('is-waiting', 'has-entered');
    observer.disconnect();
  }, { threshold: 0.3 });

  aboutCopy.classList.add('is-waiting');
  route.classList.add('is-waiting');
  observer.observe(aboutCopy.querySelector('p'));
  const routeObserver = new IntersectionObserver(([entry]) => {
    if (!phoneRoute.matches || !entry.isIntersecting) return;
    route.classList.replace('is-waiting', 'has-entered');
    routeObserver.disconnect();
  }, { threshold: 0.1 });
  routeObserver.observe(route);

}

const siteHeader = document.querySelector('.site-header');
const firstScreen = document.querySelector('.hero');

if ('IntersectionObserver' in window) {
  const headerObserver = new IntersectionObserver(([entry]) => {
    siteHeader.classList.toggle('is-docked', !entry.isIntersecting);
  }, { rootMargin: '-120px 0px 0px 0px' });
  headerObserver.observe(firstScreen);
}

function centerStepNumbers() {
  const digits = document.querySelectorAll('.step-number > span');
  const context = document.createElement('canvas').getContext('2d');
  if (!context || !digits.length) return;

  const first = digits[0];
  const style = getComputedStyle(first);
  context.font = `${style.fontSize} ${style.fontFamily}`;

  const baseline = document.createElement('span');
  baseline.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
  first.append(baseline);
  const baselineFromCenter = baseline.getBoundingClientRect().top
    - first.getBoundingClientRect().top - first.offsetHeight / 2;
  baseline.remove();

  digits.forEach((digit) => {
    const metrics = context.measureText(digit.textContent);
    if (!Number.isFinite(metrics.actualBoundingBoxAscent)) return;
    const x = (metrics.width + metrics.actualBoundingBoxLeft - metrics.actualBoundingBoxRight) / 2;
    const y = (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2 - baselineFromCenter;
    digit.style.translate = `${x}px ${y}px`;
  });
}

if (document.fonts) document.fonts.ready.then(centerStepNumbers);

const sidebarMedia = window.matchMedia('(min-width: 741px)');
const sidebarIntro = document.querySelector('.intro-copy');
const sidebarTitle = document.querySelector('#about-title');
const sidebarFind = document.querySelector('#find-title');
const findScreen = document.querySelector('.find');
const sidebarPanel = document.querySelector('.intro');
const passportScreen = document.querySelector('.passports');
const passportSidebarCopy = passportScreen.querySelector('.passports-copy');
const passportTitle = document.querySelector('#passports-title');
const faqScreen = document.querySelector('.faq');
const faqQuestions = faqScreen.querySelector('.faq-questions');
const faqAuthenticity = faqQuestions.children[2];
const faqPricing = faqQuestions.children[3];
const faqBackdrop = document.querySelector('.passport-backdrop-photo');
const faqTitle = document.querySelector('#faq-title');
const signupScreen = document.querySelector('.signup');
const signupCopy = signupScreen.querySelector('.signup-copy');
const signupTitle = signupScreen.querySelector('h2');
const sidebarTrack = document.querySelector('.sidebar-track');
const faqStickers = faqScreen.querySelector('.faq-stickers');
const pinnedStickers = passportScreen.querySelector('.passport-stickers');
const flightStickers = [...faqStickers.querySelectorAll('.faq-drop')];
const pinnedPositions = [...pinnedStickers.children].map((sticker) => ({
  x: parseFloat(sticker.style.getPropertyValue('--x')) / 100,
  y: parseFloat(sticker.style.getPropertyValue('--y')) / 100,
}));
const stickerMotion = window.matchMedia('(prefers-reduced-motion: no-preference)');

let sidebarFrame = 0;

function alignSidebarDescriptions() {
  for (const [heading, container] of [
    [passportTitle, passportSidebarCopy],
    [signupTitle, signupCopy],
  ]) {
    const titleText = document.createRange();
    titleText.selectNodeContents(heading);
    const titleWidth = titleText.getBoundingClientRect().width;
    if (titleWidth > 0) {
      container.style.setProperty('--description-width', `${titleWidth}px`);
    }
  }
}

function updateSidebarLayout() {
  if (sidebarMedia.matches) {
    sidebarTrack.append(sidebarPanel);
    sidebarPanel.append(signupCopy);
    faqQuestions.insertBefore(faqAuthenticity, faqPricing);
  } else {
    firstScreen.prepend(sidebarPanel);
    signupScreen.prepend(signupCopy);
    faqQuestions.insertBefore(faqPricing, faqAuthenticity);
  }
  alignSidebarDescriptions();
  scheduleSidebarUpdate();
}

function updateSidebar() {
  sidebarFrame = 0;
  const center = window.innerHeight * 0.5;
  const showSidebarTitle = sidebarMedia.matches
    && firstScreen.getBoundingClientRect().bottom <= center;
  const showFind = showSidebarTitle && findScreen.getBoundingClientRect().top <= center;
  const passportBounds = passportScreen.getBoundingClientRect();
  const reachedPassports = sidebarMedia.matches && passportBounds.top <= center;
  const faqBounds = faqScreen.getBoundingClientRect();
  const showFaq = sidebarMedia.matches && faqBounds.top <= center && faqBounds.bottom > center;
  const signupBounds = signupScreen.getBoundingClientRect();
  const showSignup = sidebarMedia.matches && signupBounds.top <= center && signupBounds.bottom > 0;
  sidebarTitle.classList.toggle('is-in-sidebar', showSidebarTitle && !showFind);
  sidebarPanel.classList.toggle('is-about-photo', (showSidebarTitle && !showFind)
    || (reachedPassports && faqBounds.top > center) || showSignup);
  sidebarFind.classList.toggle('is-in-sidebar', showFind && !reachedPassports);
  sidebarPanel.classList.toggle('is-milk', sidebarMedia.matches
    && faqBounds.top <= window.innerHeight * 0.72 && signupBounds.top > center);
  passportSidebarCopy.classList.toggle('is-in-sidebar', reachedPassports && faqBounds.top > center);
  faqTitle.classList.toggle('is-in-sidebar', showFaq);

  signupCopy.classList.toggle('is-in-sidebar', showSignup);

  if (showSignup || (!sidebarMedia.matches && signupTitle.getBoundingClientRect().top <= center)) {
    signupTitle.classList.replace('is-waiting', 'has-entered');
  }
  if ((reachedPassports && faqBounds.top > center)
    || (!sidebarMedia.matches && passportTitle.getBoundingClientRect().top <= center)) {
    passportTitle.classList.replace('is-waiting', 'has-entered');
  }
  if (showFaq || (!sidebarMedia.matches && faqTitle.getBoundingClientRect().top <= center)) {
    faqTitle.classList.replace('is-waiting', 'has-entered');
  }

  const fall = Math.max(0, Math.min(1, (window.innerHeight - faqBounds.top) / (window.innerHeight * 0.78)));
  faqStickers.style.setProperty('--fall', fall * fall);
  faqBackdrop.style.setProperty('--faq-photo-opacity', String(fall));
  faqBackdrop.style.setProperty('--faq-photo-shift', `${(1 - fall) * 28}px`);
  const detached = sidebarMedia.matches && stickerMotion.matches && fall > 0;
  pinnedStickers.classList.toggle('is-detached', detached);
  faqStickers.classList.toggle('stickers-landed', fall === 1);
  faqStickers.style.setProperty('--fall-visibility', detached ? 'visible' : 'hidden');
  if (detached) {
    const sheet = pinnedStickers.getBoundingClientRect();
    faqStickers.style.setProperty('--sticker-size', sheet.width * 0.12102 + 'px');
    if (fall < 1) {
      flightStickers.forEach((sticker, index) => {
        const { x, y } = pinnedPositions[index];
        sticker.style.setProperty('--from-x', sheet.left - faqBounds.left + sheet.width * x + 'px');
        sticker.style.setProperty('--from-y', sheet.top - faqBounds.top + sheet.height * y + 'px');
      });
    }
  }
  if (showFind || (!sidebarMedia.matches && sidebarFind.getBoundingClientRect().top <= center)) {
    sidebarFind.classList.replace('is-waiting', 'has-entered');
  }
  sidebarIntro.toggleAttribute('inert', showSidebarTitle);
  sidebarIntro.setAttribute('aria-hidden', String(showSidebarTitle));
}

function scheduleSidebarUpdate() {
  if (!sidebarFrame) sidebarFrame = requestAnimationFrame(updateSidebar);
}

window.addEventListener('scroll', scheduleSidebarUpdate, { passive: true });
window.addEventListener('resize', scheduleSidebarUpdate);
window.addEventListener('resize', alignSidebarDescriptions);
if (document.fonts) document.fonts.ready.then(alignSidebarDescriptions);
sidebarMedia.addEventListener('change', updateSidebarLayout);
window.addEventListener('pageshow', scheduleSidebarUpdate);
stickerMotion.addEventListener('change', scheduleSidebarUpdate);
[sidebarFind, passportTitle, faqTitle, signupTitle].forEach((heading) => heading.classList.add('is-waiting'));
updateSidebarLayout();
updateSidebar();
