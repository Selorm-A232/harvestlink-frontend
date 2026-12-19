const API_BASE_URL = 'https://harvestlink-backend-6zwk.onrender.com';

// Helper: get currently logged-in user from localStorage
function getCurrentUser() {
  const userStr = localStorage.getItem('user');
  return userStr ? JSON.parse(userStr) : null;
}

// Helper: update navbar based on login state
function setupNavbar() {
  const user = getCurrentUser();
  const authLinks = document.getElementById('auth-links');
  const educatorSection = document.getElementById('educator-add-guide');

  if (!authLinks) return;

  if (user) {
    authLinks.innerHTML = `
      <span class="user-greeting">Hi, ${user.full_name} (${user.role})</span>
      <button id="logout-btn" class="btn btn-outline">Logout</button>
    `;

    document.getElementById('logout-btn').addEventListener('click', () => {
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      window.location.reload();
    });

    // Show the Publish Guide form only if the logged-in user is an Educator
    if (educatorSection && user.role && user.role.toLowerCase() === 'educator') {
      educatorSection.style.display = 'block';
    }
  } else {
    authLinks.innerHTML = `
      <a href="auth.html" class="btn btn-primary">Login / Register</a>
    `;
  }
}

// 1. FETCH & RENDER GUIDES
async function loadGuides(cropCategory = '', topic = '') {
  const grid = document.getElementById('guides-grid');
  if (!grid) return;

  grid.innerHTML = '<p class="loading-text">Loading guides...</p>';

  try {
    const params = new URLSearchParams();
    if (cropCategory) params.append('crop_category', cropCategory);
    if (topic) params.append('topic', topic);

    const url = params.toString()
      ? `${API_BASE_URL}/api/guides?${params.toString()}`
      : `${API_BASE_URL}/api/guides`;

    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to load guides');
    }

    const guides = data.guides || [];

    if (guides.length === 0) {
      grid.innerHTML = '<p class="empty-text">No storage guides found.</p>';
      return;
    }

    grid.innerHTML = guides
      .map(
        (guide) => `
        <div class="listing-card">
          <h3>${guide.title}</h3>
          <p>
            <strong>Category:</strong> ${guide.crop_category || 'General'}
            ${guide.topic ? ` • <strong>Topic:</strong> ${guide.topic}` : ''}
          </p>
          ${guide.summary ? `<p><strong>Summary:</strong> ${guide.summary}</p>` : ''}
          <p class="desc">${guide.content}</p>
          <p style="margin-top: auto; font-size: 0.82rem;">
            By <strong>${guide.author_name || 'Educator'}</strong>
          </p>
        </div>
      `
      )
      .join('');
  } catch (error) {
    console.error('Error loading guides:', error);
    grid.innerHTML = `<p class="error-text">Error loading guides: ${error.message}</p>`;
  }
}

// 2. PUBLISH A NEW GUIDE (Educators only)
async function handleAddGuide(event) {
  event.preventDefault();
  const user = getCurrentUser();
  if (!user) return alert('Please log in first.');

  const title = document.getElementById('guide_title').value.trim();
  const crop_category = document.getElementById('crop_category').value.trim();
  const topic = document.getElementById('topic').value.trim();
  const summary = document.getElementById('summary').value.trim();
  const content = document.getElementById('content').value.trim();

  const statusMsg = document.getElementById('guide-form-msg');

  try {
    const response = await fetch(`${API_BASE_URL}/api/guides`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        author_id: user.user_id,
        title,
        crop_category: crop_category || null,
        topic: topic || null,
        summary: summary || null,
        content
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Could not publish guide');
    }

    if (statusMsg) {
      statusMsg.textContent = 'Guide published successfully!';
      statusMsg.className = 'msg success';
    }

    event.target.reset();
    loadGuides(); // Refresh the guides immediately
  } catch (error) {
    console.error('Error publishing guide:', error);
    if (statusMsg) {
      statusMsg.textContent = error.message;
      statusMsg.className = 'msg error';
    }
  }
}

// 3. INITIALIZE PAGE
document.addEventListener('DOMContentLoaded', () => {
  setupNavbar();
  loadGuides();

  const filterForm = document.getElementById('guide-filter-form');
  if (filterForm) {
    filterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const cropCategory = document.getElementById('search-crop-category').value.trim();
      const topic = document.getElementById('search-topic').value.trim();
      loadGuides(cropCategory, topic);
    });
  }

  const addGuideForm = document.getElementById('add-guide-form');
  if (addGuideForm) {
    addGuideForm.addEventListener('submit', handleAddGuide);
  }
});