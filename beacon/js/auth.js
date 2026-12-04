/* ============================================================
   FILE: js/auth.js
   ROLE: Logic for login.html and signup.html (one file; each page
   only activates the parts whose elements exist).

   IMPORTANT — what this is and is NOT:
   Beacon has no server yet, so this is a *front-end account*:
   the account lives in this browser's localStorage. The password
   is never stored as plain text (it is salted and hashed with
   PBKDF2 via the browser's Web Crypto API), but anyone with access
   to this browser can still read or delete the stored data, so this
   is NOT real security. Real authentication needs a backend
   (e.g. Flask + a database) — that's the natural next project.

   localStorage keys written here:
     beacon_account  { name, email, salt, hash, createdAt }
     beacon_session  { email, name, guest }   <- presence = "logged in"
     beacon_profile  { name, livingSituation }
     beacon_budgets  { monthly, categories }
     beacon_tasks / beacon_expenses            <- set to [] for real
                                                  accounts so sample data
                                                  doesn't pollute them
   ============================================================ */

(() => {
  const ACCOUNT_KEY = 'beacon_account';
  const SESSION_KEY = 'beacon_session';
  const PROFILE_KEY = 'beacon_profile';
  const BUDGETS_KEY = 'beacon_budgets';
  const TASKS_KEY = 'beacon_tasks';
  const EXPENSES_KEY = 'beacon_expenses';

  /* ---------- tiny helpers ---------- */
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const $ = (id) => document.getElementById(id);
  const toB64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
  const fromB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const validEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);

  function showError(el, html) { el.innerHTML = html; el.classList.add('is-visible'); }
  function clearError(el) { el.classList.remove('is-visible'); el.innerHTML = ''; }

  /* ---------- password hashing (PBKDF2-SHA256, 150k iterations) ---------- */
  async function hashPassword(password, saltBytes) {
    if (!window.crypto || !crypto.subtle) throw new Error('crypto-unavailable');
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: saltBytes, iterations: 150000, hash: 'SHA-256' }, key, 256);
    return toB64(bits);
  }

  const CRYPTO_MSG = "Your browser blocked secure hashing. Open Beacon through <b>http://localhost</b> (e.g. VS Code Live Server) or HTTPS and try again.";

  /* ---------- show / hide password buttons ---------- */
  document.querySelectorAll('[data-toggle-password]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = btn.parentElement.querySelector('input');
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.textContent = show ? 'Hide' : 'Show';
      btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    });
  });

  /* ---------- guest mode (both pages) ---------- */
  const guestBtn = $('guest-btn');
  if (guestBtn) {
    guestBtn.addEventListener('click', () => {
      write(SESSION_KEY, { email: '', name: 'Guest', guest: true });
      location.href = 'index.html'; // app.js seeds sample data for first-time guests
    });
  }

  /* ============================================================
     LOGIN PAGE
     ============================================================ */
  const loginForm = $('login-form');
  if (loginForm) {
    const errEl = $('login-error');
    // An old error shouldn't linger once the person starts correcting it
    loginForm.addEventListener('input', () => clearError(errEl));
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearError(errEl);
      const email = $('login-email').value.trim().toLowerCase();
      const password = $('login-password').value;

      if (!validEmail(email) || !password) { showError(errEl, 'Enter your email and password.'); return; }

      const account = read(ACCOUNT_KEY);
      if (!account) {
        showError(errEl, 'No account found on this device yet. <a href="signup.html">Create one free</a>.');
        return;
      }

      const btn = $('login-submit');
      btn.disabled = true; btn.textContent = 'Checking…';
      try {
        const hash = await hashPassword(password, fromB64(account.salt));
        // Same generic message for wrong email OR wrong password, so the form
        // never reveals which of the two was incorrect.
        if (account.email !== email || hash !== account.hash) {
          showError(errEl, "That email and password don't match. Try again.");
        } else {
          write(SESSION_KEY, { email: account.email, name: account.name, guest: false });
          location.href = 'index.html';
          return;
        }
      } catch (err) {
        showError(errEl, err.message === 'crypto-unavailable' ? CRYPTO_MSG : 'Something went wrong. Please try again.');
      }
      btn.disabled = false; btn.textContent = 'Log in →';
    });
  }

  /* ============================================================
     SIGNUP PAGE (two steps)
     ============================================================ */
  const signupForm = $('signup-form');
  if (signupForm) {
    const errEl = $('signup-error');
    // An old error shouldn't linger once the person starts correcting it
    signupForm.addEventListener('input', () => clearError(errEl));
    const panels = signupForm.querySelectorAll('.step-panel');
    const stepLabel = $('step-label');
    const stepPercent = $('step-percent');
    const stepSub = $('step-sub');
    const fill = $('progress-fill');
    let livingSituation = 'hostel';

    function goToStep(n) {
      panels.forEach((p) => { p.hidden = Number(p.dataset.step) !== n; });
      stepLabel.textContent = n === 1 ? 'Step 1 of 2 — About you' : 'Step 2 of 2 — Make it yours';
      stepSub.textContent = n === 1 ? "Let's start with the basics." : 'Almost there — a few details so Beacon fits your life.';
      fill.style.width = n === 1 ? '50%' : '100%';
      stepPercent.textContent = n === 1 ? '50%' : '100%';
      clearError(errEl);
      const first = signupForm.querySelector(`[data-step="${n}"] input`);
      if (first) first.focus();
    }

    // Step 1 -> Step 2
    function nextStep() {
      clearError(errEl);
      const name = $('su-name').value.trim();
      const email = $('su-email').value.trim().toLowerCase();
      if (!name) { showError(errEl, 'Tell us your first name.'); return; }
      if (!validEmail(email)) { showError(errEl, 'Enter a valid email address.'); return; }
      const existing = read(ACCOUNT_KEY);
      if (existing) {
        showError(errEl, 'An account already exists on this device. <a href="login.html">Log in instead</a>.');
        return;
      }
      goToStep(2);
    }
    $('next-btn').addEventListener('click', nextStep);
    // Pressing Enter on step 1 should advance, not submit the whole form
    signupForm.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !signupForm.querySelector('[data-step="1"]').hidden) { e.preventDefault(); nextStep(); }
    });
    $('back-btn').addEventListener('click', () => goToStep(1));

    // Living situation chips
    document.querySelectorAll('#type-grid [data-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        livingSituation = btn.dataset.type;
        document.querySelectorAll('#type-grid [data-type]').forEach((b) => b.classList.toggle('is-selected', b === btn));
      });
    });

    // Password strength meter (0-4): length, mixed case, digit, symbol
    const pwInput = $('su-password');
    const meter = $('strength');
    const meterLabel = $('strength-label');
    const LABELS = ['', 'Weak — add more characters', 'Okay — mix in numbers or capitals', 'Good', 'Strong'];
    pwInput.addEventListener('input', () => {
      const v = pwInput.value;
      let score = 0;
      if (v.length >= 8) score++;
      if (/[a-z]/.test(v) && /[A-Z]/.test(v)) score++;
      if (/\d/.test(v)) score++;
      if (/[^A-Za-z0-9]/.test(v) || v.length >= 14) score++;
      if (!v) score = 0;
      meter.dataset.level = String(score);
      meterLabel.textContent = LABELS[score];
    });

    // Final submit: create account
    signupForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearError(errEl);
      const name = $('su-name').value.trim();
      const email = $('su-email').value.trim().toLowerCase();
      const password = pwInput.value;
      const budget = parseFloat($('su-budget').value);

      if (password.length < 8) { showError(errEl, 'Use at least 8 characters for your password.'); return; }

      const btn = $('signup-submit');
      btn.disabled = true; btn.textContent = 'Creating…';
      try {
        const salt = crypto.getRandomValues(new Uint8Array(16));
        const hash = await hashPassword(password, salt);

        write(ACCOUNT_KEY, { name, email, salt: toB64(salt), hash, createdAt: Date.now() });
        write(PROFILE_KEY, { name, livingSituation });
        write(BUDGETS_KEY, { monthly: Number.isFinite(budget) && budget > 0 ? budget : null, categories: {} });
        // Real accounts start clean — only create the empty lists if nothing exists yet
        if (localStorage.getItem(TASKS_KEY) === null) write(TASKS_KEY, []);
        if (localStorage.getItem(EXPENSES_KEY) === null) write(EXPENSES_KEY, []);
        write(SESSION_KEY, { email, name, guest: false });
        location.href = 'index.html';
        return;
      } catch (err) {
        showError(errEl, err.message === 'crypto-unavailable' || err instanceof TypeError ? CRYPTO_MSG : 'Something went wrong. Please try again.');
      }
      btn.disabled = false; btn.textContent = 'Create my Beacon →';
    });
  }
})();
