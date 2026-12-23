{
  const wardrobe = document.querySelector('.wardrobe');
  const original = wardrobe.querySelector('.wardrobe-tile');
  const card = document.querySelector('.wardrobe-card');
  const cardImage = card.querySelector('img');
  let activeItem = null;
  let drag = null;
  let dragged = false;
  let panX = 0;
  let panY = 0;
  let pendingX = 0;
  let pendingY = 0;
  let animationFrame = 0;

  for (let row = -1; row <= 1; row += 1) {
    for (let column = -1; column <= 1; column += 1) {
      if (row === 0 && column === 0) continue;
      const tile = original.cloneNode(true);
      tile.setAttribute('aria-hidden', 'true');
      tile.querySelectorAll('button').forEach((button) => { button.tabIndex = -1; });
      tile.style.setProperty('--tile-x', `${column * 100}%`);
      tile.style.setProperty('--tile-y', `${row * 100}%`);
      wardrobe.append(tile);
    }
  }

  function renderPan() {
    const stepX = Math.abs(pendingX) < 0.00015 ? pendingX : pendingX * 0.2;
    const stepY = Math.abs(pendingY) < 0.00015 ? pendingY : pendingY * 0.2;
    pendingX -= stepX;
    pendingY -= stepY;
    setPan(stepX, stepY);
    animationFrame = pendingX || pendingY ? requestAnimationFrame(renderPan) : 0;
  }

  function setPan(deltaX, deltaY) {
    panX += deltaX;
    panY += deltaY;
    panX -= Math.round(panX);
    panY -= Math.round(panY);
    wardrobe.style.setProperty('--pan-x', `${panX * 100}%`);
    wardrobe.style.setProperty('--pan-y', `${panY * 100}%`);
  }

  function panWardrobe(deltaX, deltaY) {
    pendingX += deltaX / original.clientWidth;
    pendingY += deltaY / original.clientHeight;
    if (!animationFrame) animationFrame = requestAnimationFrame(renderPan);
  }

  wardrobe.addEventListener('wheel', (event) => {
    if (event.ctrlKey || !event.cancelable || window.innerWidth <= 740) return;

    const viewportHeight = document.documentElement.clientHeight;
    const bounds = wardrobe.getBoundingClientRect();
    const units = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewportHeight : 1;
    const deltaX = event.deltaX * units;
    const deltaY = event.deltaY * units;

    if (bounds.top > 2 || bounds.bottom < viewportHeight * 0.8) {
      if (bounds.top > 2 && deltaY >= bounds.top && Math.abs(deltaY) >= Math.abs(deltaX)) {
        event.preventDefault();
        window.scrollBy({ top: bounds.top, behavior: 'instant' });
      }
      return;
    }

    event.preventDefault();
    panWardrobe(-deltaX, -deltaY);
  }, { passive: false });

  wardrobe.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || drag) return;

    pendingX = 0;
    pendingY = 0;
    dragged = false;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
  });

  wardrobe.addEventListener('pointermove', (event) => {
    if (drag?.id !== event.pointerId) return;

    if (!dragged) {
      if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 6) return;
      dragged = true;
      wardrobe.setPointerCapture(event.pointerId);
    }
    setPan((event.clientX - drag.x) / original.clientWidth,
      (event.clientY - drag.y) / original.clientHeight);
    drag.x = event.clientX;
    drag.y = event.clientY;
  });

  for (const type of ['pointerup', 'pointercancel', 'pointerleave', 'lostpointercapture']) {
    wardrobe.addEventListener(type, (event) => {
      if (drag?.id === event.pointerId) drag = null;
    });
  }

  wardrobe.addEventListener('click', (event) => {
    const item = event.target.closest('.wardrobe-item');
    if (!item || (dragged && event.detail !== 0)) return;

    const itemBounds = item.getBoundingClientRect();
    cardImage.src = item.dataset.card;
    cardImage.alt = item.getAttribute('aria-label');
    card.showModal();
    window.foundGoal?.('product_open');

    const gutter = 16;
    const left = itemBounds.left + (itemBounds.width - card.offsetWidth) / 2;
    const top = itemBounds.top + (itemBounds.height - card.offsetHeight) / 2;
    const viewport = document.documentElement;
    card.style.left = `${Math.max(gutter, Math.min(left, viewport.clientWidth - card.offsetWidth - gutter))}px`;
    card.style.top = `${Math.max(gutter, Math.min(top, viewport.clientHeight - card.offsetHeight - gutter))}px`;

    activeItem = item;
    activeItem.classList.add('has-open-card');
  });

  card.addEventListener('close', () => {
    activeItem?.classList.remove('has-open-card');
    activeItem = null;
  });

  card.addEventListener('click', (event) => {
    if (event.target === card) card.close();
  });
}
