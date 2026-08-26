function togglePw() {
  const pw = document.getElementById('password');
  const icon = document.getElementById('eye-icon');
  if (!pw || !icon) return;

  if (pw.type === 'password') {
    pw.type = 'text';
    icon.innerHTML = '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/>';
  } else {
    pw.type = 'password';
    icon.innerHTML = '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>';
  }
}

function handleLogin(e) {
  if (e) e.preventDefault();
  const user = document.getElementById('username').value.trim();
  const pass = document.getElementById('password').value;
  const error = document.getElementById('error');
  const btn = document.getElementById('btn');

  if (user === 'admin' && pass === 'admin') {
    error.classList.remove('show');
    btn.textContent = 'Logging in…';
    btn.disabled = true;
    setTimeout(() => {
      window.location.href = 'index.html'; 
    }, 600);
  } else {
    error.classList.add('show');
  }
}

window.togglePw = togglePw;
window.handleLogin = handleLogin;