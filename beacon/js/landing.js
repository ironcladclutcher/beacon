/* ============================================================
   FILE: js/landing.js
   ROLE: Small behaviours for landing.html only:
     1. Scroll-reveal — sections fade up as they enter the screen.
     2. Sticky mobile CTA — a "Start free" bar slides up once the
        hero button has scrolled out of view.
     3. Session-aware nav — if you're already logged in, the nav
        buttons become "Open dashboard" instead of Log in / Sign up.
   No dependencies, no network calls.
   ============================================================ */

(() => {
  /* ---- 1. Scroll reveal ---- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        // Reveal when it enters the screen, OR when it's already ABOVE the
        // screen (happens if someone jumps straight to #faq): otherwise the
        // sections they skipped would stay invisible when they scroll up.
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target); // animate once, then stop watching
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---- 2. Sticky mobile CTA ---- */
  const sticky = document.getElementById('sticky-cta');
  const heroCta = document.getElementById('hero-cta');
  if (sticky && heroCta && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      // Show the bar only AFTER the hero button has scrolled above the screen
      sticky.classList.toggle('is-visible', !entry.isIntersecting && entry.boundingClientRect.top < 0);
    }).observe(heroCta);
  }

  /* ---- 3. Logged-in nav swap ---- */
  let hasSession = false;
  try { hasSession = !!localStorage.getItem('beacon_session'); } catch (e) { /* storage blocked */ }
  if (hasSession) {
    const navCta = document.getElementById('nav-cta');
    if (navCta) navCta.innerHTML = '<a class="btn btn-primary" href="index.html">Open dashboard →</a>';
    document.querySelectorAll('a[href="signup.html"]').forEach((a) => {
      if (a.classList.contains('btn-lg')) { a.href = 'index.html'; a.textContent = 'Open my dashboard →'; }
    });
  }
})();
