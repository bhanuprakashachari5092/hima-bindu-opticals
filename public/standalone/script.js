// Hima Bindu Eye Testing Center & Opticals — Vanilla JS Interactions
document.addEventListener('DOMContentLoaded', () => {
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-links a');
  const sections = document.querySelectorAll('main section[id]');

  // 1. Sticky Navbar & Active Section Highlighting
  const onScroll = () => {
    if (window.scrollY > 40) {
      navbar?.classList.add('scrolled');
    } else {
      navbar?.classList.remove('scrolled');
    }

    let currentId = 'home';
    sections.forEach((sec) => {
      if (sec.getBoundingClientRect().top <= 140) currentId = sec.id;
    });
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  // 2. Hero Video: Disable on mobile, slow networks, or prefers-reduced-motion
  const heroVideo = document.getElementById('hero-video');
  const videoToggleBtn = document.getElementById('video-toggle');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const conn = navigator.connection;
  const isSlow = conn ? Boolean(conn.saveData || conn.effectiveType === '2g') : false;

  if (heroVideo && (prefersReduced || window.innerWidth < 768 || isSlow)) {
    heroVideo.remove();
    if (videoToggleBtn) videoToggleBtn.style.display = 'none';
  } else if (heroVideo && videoToggleBtn) {
    videoToggleBtn.addEventListener('click', () => {
      if (heroVideo.paused) {
        heroVideo.play();
        videoToggleBtn.textContent = 'Pause';
      } else {
        heroVideo.pause();
        videoToggleBtn.textContent = 'Play';
      }
    });
  }

  // 3. Scroll Reveal via IntersectionObserver
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

  // 4. FAQ Accordion
  document.querySelectorAll('[data-faq-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const panel = btn.nextElementSibling;
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      if (panel) panel.hidden = expanded;
    });
  });

  // 5. Appointment Form Validation & Thank-You State
  const form = document.getElementById('appointment-form');
  const thankYou = document.getElementById('form-thankyou');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('appt-name')?.value.trim();
    const phone = document.getElementById('appt-phone')?.value.replace(/\D/g, '');
    if (!name || phone.length < 10) {
      alert('Please enter your name and a valid 10-digit mobile number.');
      return;
    }
    form.hidden = true;
    if (thankYou) thankYou.hidden = false;
  });
});
