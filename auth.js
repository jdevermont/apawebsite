/*
 * APA site password gate (client-side only — "polite barrier" security).
 * Password is "Alumni2027" (SHA-256 below). Change version to invalidate sessions.
 */
(function () {
  var PASSWORD_HASH = 'c2aa89d26fde4b65e2ac601a0e88bf7c80d9559dfe40b6ae2b85d8d4e5fa3d93';
  var AUTH_KEY = 'apa_auth_v1';

  try {
    if (localStorage.getItem(AUTH_KEY) === 'ok') return;
  } catch (e) {}

  var styleEl = document.createElement('style');
  styleEl.id = 'apa-gate-style';
  styleEl.textContent =
    'body > *:not(#apa-gate){display:none !important}' +
    '#apa-gate{position:fixed;inset:0;background:#0a1f3d;z-index:99999;display:grid;place-items:center;padding:20px;font-family:"Inter",system-ui,sans-serif}' +
    '.apa-gate-card{background:#fff;padding:48px 40px;border-radius:16px;max-width:420px;width:100%;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,0.3);box-sizing:border-box}' +
    '.apa-gate-card h1{font-family:"Fraunces",Georgia,serif;font-weight:900;font-size:28px;margin:0 0 10px;color:#0a1f3d;letter-spacing:-0.01em}' +
    '.apa-gate-card .apa-gate-sub{color:#5a6373;font-size:15px;margin:0 0 24px;line-height:1.5}' +
    '.apa-gate-card input{width:100%;padding:14px 16px;border:1px solid rgba(10,31,61,0.2);border-radius:8px;font-size:16px;margin-bottom:12px;box-sizing:border-box;font-family:inherit}' +
    '.apa-gate-card input:focus{outline:none;border-color:#4fbfae;box-shadow:0 0 0 3px rgba(79,191,174,0.15)}' +
    '.apa-gate-card button{width:100%;padding:14px;background:#4fbfae;color:#fff;border:none;border-radius:999px;font-size:15px;font-weight:600;cursor:pointer;font-family:inherit;transition:background 0.2s}' +
    '.apa-gate-card button:hover{background:#2d8d7f}' +
    '.apa-gate-error{color:#c8332b;font-size:13px;margin-top:6px;min-height:18px}' +
    '.apa-gate-note{font-size:12px;color:#9ba2b0;margin-top:22px;line-height:1.5}' +
    '.apa-gate-note a{color:#4fbfae;text-decoration:none}';
  document.documentElement.appendChild(styleEl);

  function buildGate() {
    if (document.getElementById('apa-gate')) return;
    var gate = document.createElement('div');
    gate.id = 'apa-gate';
    gate.innerHTML =
      '<div class="apa-gate-card">' +
        '<h1>Africa Policy Accelerator</h1>' +
        '<p class="apa-gate-sub">This site is for APA members and alumni. Enter the password you received by email.</p>' +
        '<form id="apa-gate-form">' +
          '<input type="password" id="apa-gate-input" placeholder="Password" autocomplete="current-password" autofocus />' +
          '<button type="submit">Enter</button>' +
          '<div class="apa-gate-error" id="apa-gate-error"></div>' +
        '</form>' +
        '<p class="apa-gate-note">Not a member? Email <a href="mailto:info@africapolicyaccelerator.org">info@africapolicyaccelerator.org</a> or visit the <a href="apply.html">Apply page</a>.</p>' +
      '</div>';
    document.body.appendChild(gate);

    async function sha256(str) {
      var buf = new TextEncoder().encode(str);
      var hash = await crypto.subtle.digest('SHA-256', buf);
      return Array.from(new Uint8Array(hash))
        .map(function (b) { return b.toString(16).padStart(2, '0'); })
        .join('');
    }

    var form = document.getElementById('apa-gate-form');
    var input = document.getElementById('apa-gate-input');
    var err = document.getElementById('apa-gate-error');

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      err.textContent = '';
      var candidate = input.value.trim();
      if (!candidate) return;
      try {
        var hash = await sha256(candidate);
        if (hash === PASSWORD_HASH) {
          try { localStorage.setItem(AUTH_KEY, 'ok'); } catch (e2) {}
          var s = document.getElementById('apa-gate-style');
          if (s) s.remove();
          gate.remove();
        } else {
          err.textContent = 'Incorrect password.';
          input.value = '';
          input.focus();
        }
      } catch (e3) {
        err.textContent = 'Error checking password. Reload and try again.';
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildGate);
  } else {
    buildGate();
  }
})();
