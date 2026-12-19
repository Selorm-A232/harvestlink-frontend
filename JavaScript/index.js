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
  const farmerSection = document.getElementById('farmer-add-listing');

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

    // Show the Add Listing form only if the logged-in user is a Farmer
    if (farmerSection && user.role && user.role.toLowerCase() === 'farmer') {
      farmerSection.style.display = 'block';
    }
  } else {
    authLinks.innerHTML = `
      <a href="auth.html" class="btn btn-primary">Login / Register</a>
    `;
  }
}

// 1. FETCH & RENDER PRODUCE LISTINGS
async function loadListings(searchTerm = '', locationFilter = '') {
  const grid = document.getElementById('listings-grid');
  if (!grid) return;

  grid.innerHTML = '<p class="loading-text">Loading produce listings...</p>';

  try {
    const params = new URLSearchParams();
    if (searchTerm) params.append('produce_name', searchTerm);
    if (locationFilter) params.append('market_location', locationFilter);

    const url = params.toString()
  ? `${API_BASE_URL}/api/listings?${params.toString()}`
  : `${API_BASE_URL}/api/listings`;

    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to load listings');
    }

    const listings = data.listings || [];

    if (listings.length === 0) {
      grid.innerHTML = '<p class="empty-text">No produce listings found.</p>';
      return;
    }

    const user = getCurrentUser();
    const isBuyer = user && user.role && user.role.toLowerCase() === 'buyer';

    grid.innerHTML = listings
      .map(
        (item) => `
        <div class="listing-card">
          <h3>${item.produce_name}</h3>
          <p class="price">GHS ${Number(item.unit_price).toFixed(2)} ${item.unit ? `/ ${item.unit}` : ''}</p>
          <p><strong>Location:</strong> ${item.market_location || 'Not specified'}</p>
          <p><strong>Quantity:</strong> ${item.quantity ?? 'N/A'}</p>
          ${item.description ? `<p class="desc">${item.description}</p>` : ''}
          ${
            isBuyer
              ? `<button class="btn btn-primary inquire-btn" data-id="${item.listing_id}" data-name="${item.produce_name}">
                   Send Inquiry
                 </button>`
              : ''
          }
        </div>
      `
      )
      .join('');

      // Attach click listeners to Buyer "Send Inquiry" buttons
    if (isBuyer) {
      document.querySelectorAll('.inquire-btn').forEach((btn) => {
        btn.addEventListener('click', () => handleSendInquiry(btn.dataset.id, btn.dataset.name));
      });
    }
  } catch (error) {
    console.error('Error loading listings:', error);
    grid.innerHTML = `<p class="error-text">Error loading listings: ${error.message}</p>`;
  }
}

// 2. CREATE A NEW LISTING (Farmers only)
async function handleAddListing(event) {
  event.preventDefault();
  const user = getCurrentUser();
  if (!user) return alert('Please log in first.');

  const produce_name = document.getElementById('produce_name').value.trim();
  const variety = document.getElementById('variety').value.trim();
  const unit_price = document.getElementById('unit_price').value;
  const quantity = document.getElementById('quantity').value;
  const unit = document.getElementById('unit').value.trim();
  const market_location = document.getElementById('market_location').value.trim();
  const freshness_status = document.getElementById('freshness_status').value;
  const notes = document.getElementById('notes').value.trim();

  const statusMsg = document.getElementById('listing-form-msg');

  try {
    const response = await fetch(`${API_BASE_URL}/api/listings`,{
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        seller_id: user.user_id,
        produce_name,
        variety: variety || null,
        unit_price: Number(unit_price),
        quantity: Number(quantity),
        unit,
        market_location,
        freshness_status,
        notes: notes || null
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Could not create listing');
    }

    if (statusMsg) {
      statusMsg.textContent = 'Listing added successfully!';
      statusMsg.className = 'msg success';
    }

    event.target.reset();
    loadListings(); // Refresh the board immediately
  } catch (error) {
    console.error('Error adding listing:', error);
    if (statusMsg) {
      statusMsg.textContent = error.message;
      statusMsg.className = 'msg error';
    }
  }
}

// 3. SEND AN INQUIRY (Buyers only)
async function handleSendInquiry(listingId, produceName) {
  const user = getCurrentUser();
  if (!user) return alert('Please log in as a buyer to send an inquiry.');

  const qtyInput = prompt(`How many units of "${produceName}" would you like to request?`);
  if (!qtyInput) return;

  const requested_quantity = Number(qtyInput);
  if (Number.isNaN(requested_quantity) || requested_quantity <= 0) {
    return alert('Please enter a valid quantity greater than 0.');
  }

  const message = prompt(`Optional message for "${produceName}" (pickup date, offer, etc.):`) || '';

  try {
    const response = await fetch(`${API_BASE_URL}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        listing_id: Number(listingId),
        buyer_id: user.user_id,
        requested_quantity,
        message: message.trim()
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Could not send inquiry');
    }

    alert(`Inquiry sent for ${requested_quantity} unit(s) of "${produceName}"!`);
  } catch (error) {
    console.error('Error sending inquiry:', error);
    alert(`Error: ${error.message}`);
  }
}

// 4. INITIALIZE PAGE
document.addEventListener('DOMContentLoaded', () => {
  setupNavbar();
  loadListings();

  const filterForm = document.getElementById('filter-form');
  if (filterForm) {
    filterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const search = document.getElementById('search-produce').value.trim();
      const location = document.getElementById('search-location').value.trim();
      loadListings(search, location);
    });
  }

  const addListingForm = document.getElementById('add-listing-form');
  if (addListingForm) {
    addListingForm.addEventListener('submit', handleAddListing);
  }
});
