{
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.faq-questions details').forEach((details) => {
    const summary = details.querySelector('summary');
    const answer = details.querySelector('.faq-answer');
    let transition;

    summary.addEventListener('click', (event) => {
      if (reducedMotion.matches || typeof answer.animate !== 'function') return;
      event.preventDefault();

      const opening = !details.open || details.hasAttribute('data-closing');
      const fromHeight = details.open ? answer.getBoundingClientRect().height : 0;
      const fromOpacity = details.open ? getComputedStyle(answer).opacity : 0;
      transition?.cancel();

      details.open = true;
      details.toggleAttribute('data-closing', !opening);
      const toHeight = opening ? answer.scrollHeight : 0;

      transition = answer.animate(
        [{ height: `${fromHeight}px`, opacity: fromOpacity },
          { height: `${toHeight}px`, opacity: opening ? 1 : 0 }],
        { duration: 300, easing: 'cubic-bezier(0.25, 0.65, 0.35, 1)', fill: 'both' },
      );
      transition.onfinish = () => {
        details.open = opening;
        details.removeAttribute('data-closing');
        transition.cancel();
        transition = undefined;
      };
    });
  });
}
