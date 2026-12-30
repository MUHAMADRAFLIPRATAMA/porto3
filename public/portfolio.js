(() => {
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.nav-toggle');

  if (header && toggle) {
    const closeMenu = () => {
      header.classList.remove('nav-open');
      toggle.setAttribute('aria-expanded', 'false');
    };

    toggle.addEventListener('click', () => {
      const isOpen = header.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', String(isOpen));
    });

    header.querySelectorAll('.nav-links a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });

    document.addEventListener('click', (event) => {
      if (!header.contains(event.target)) closeMenu();
    });
  }

  const stage = document.querySelector('.identity-stage');
  const rotor = stage?.querySelector('.identity-rotor');
  const card = stage?.querySelector('.identity-card');
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointerQuery = window.matchMedia('(pointer: fine)');

  if (stage && rotor && card) {
    let spinTimer;
    let highlightTimer;

    const resetCard = () => {
      card.style.setProperty('--yaw', '0deg');
      card.style.setProperty('--pitch', '0deg');
      card.style.setProperty('--foil-opacity', '0');
    };

    const updateCard = (event) => {
      const stageBounds = stage.getBoundingClientRect();
      const cardBounds = card.getBoundingClientRect();
      const stageX = Math.max(0, Math.min(1, (event.clientX - stageBounds.left) / stageBounds.width));
      const stageY = Math.max(0, Math.min(1, (event.clientY - stageBounds.top) / stageBounds.height));
      const foilX = Math.max(0, Math.min(100, ((event.clientX - cardBounds.left) / cardBounds.width) * 100));
      const foilY = Math.max(0, Math.min(100, ((event.clientY - cardBounds.top) / cardBounds.height) * 100));

      card.style.setProperty('--yaw', `${(stageX - 0.5) * 10}deg`);
      card.style.setProperty('--pitch', `${(stageY - 0.5) * -8}deg`);
      card.style.setProperty('--foil-x', `${foilX}%`);
      card.style.setProperty('--foil-y', `${foilY}%`);
      card.style.setProperty('--foil-opacity', '0.72');
    };

    const finishSpin = () => {
      window.clearTimeout(spinTimer);
      rotor.dataset.spin = 'false';
      card.setAttribute('aria-pressed', 'false');
    };

    const spin = () => {
      if (motionQuery.matches) {
        // Keep feedback visible without asking reduced-motion users to watch a spin.
        card.classList.add('is-highlighted');
        card.setAttribute('aria-pressed', 'true');
        card.style.setProperty('--foil-opacity', '0.55');
        window.clearTimeout(highlightTimer);
        highlightTimer = window.setTimeout(() => {
          card.classList.remove('is-highlighted');
          card.setAttribute('aria-pressed', 'false');
          card.style.setProperty('--foil-opacity', '0');
        }, 350);
        return;
      }

      window.clearTimeout(spinTimer);
      rotor.dataset.spin = 'false';
      // Restart the animation even when the card is clicked repeatedly.
      void rotor.offsetWidth;
      rotor.dataset.spin = 'true';
      card.setAttribute('aria-pressed', 'true');
      spinTimer = window.setTimeout(finishSpin, 1400);
    };

    rotor.addEventListener('animationend', (event) => {
      if (event.animationName === 'identity-spin') finishSpin();
    });

    if (finePointerQuery.matches && !motionQuery.matches) {
      stage.addEventListener('pointermove', updateCard);
      stage.addEventListener('pointerleave', resetCard);
    }

    card.addEventListener('click', spin);
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
        event.preventDefault();
        spin();
      }
    });
  }
})();
