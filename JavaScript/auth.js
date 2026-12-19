const API_BASE_URL = 'https://harvestlink-backend-6zwk.onrender.com';

// Redirect if already logged in
if (localStorage.getItem('user')) {
  window.location.href = 'index.html';
}

// Tab switching between Login and Register
const tabLogin = document.getElementById('tab-login');
const tabRegister = document.getElementById('tab-register');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');

tabLogin.addEventListener('click', () => {
  tabLogin.classList.add('active');
  tabRegister.classList.remove('active');
  loginForm.style.display = 'flex';
  registerForm.style.display = 'none';
});

tabRegister.addEventListener('click', () => {
  tabRegister.classList.add('active');
  tabLogin.classList.remove('active');
  registerForm.style.display = 'flex';
  loginForm.style.display = 'none';
});

// 1. HANDLE LOGIN
loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const msg = document.getElementById('login-msg');
  msg.textContent = '';

  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Login failed');
    }

    // Save user (and token if returned) to localStorage
    localStorage.setItem('user', JSON.stringify(data.user));
    if (data.token) {
      localStorage.setItem('token', data.token);
    }

    window.location.href = 'index.html';
  } catch (error) {
    msg.textContent = error.message;
    msg.className = 'msg error';
  }
});

// 2. HANDLE REGISTRATION
registerForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const msg = document.getElementById('register-msg');
  msg.textContent = '';

  const full_name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;
  const role = document.getElementById('reg-role').value;
  const region_location = document.getElementById('reg-region').value.trim();
  const preferred_market = document.getElementById('reg-market').value.trim();
  const contact_info = document.getElementById('reg-contact').value.trim();

  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name,
        email,
        password,
        role,
        region_location,
        preferred_market: preferred_market || null,
        contact_info
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Registration failed');
    }

    msg.textContent = 'Account created! You can now log in.';
    msg.className = 'msg success';
    registerForm.reset();

    // Automatically switch to the Login tab after a short pause
    setTimeout(() => {
      tabLogin.click();
    }, 1200);
  } catch (error) {
    msg.textContent = error.message;
    msg.className = 'msg error';
  }
});