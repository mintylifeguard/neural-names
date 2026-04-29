/* ============================================================
   Neural Names — app.js
   ============================================================

   This file is the brain of the app. Here's what it does:

   1. LOAD DATA       — fetch figures.json when the page opens
   2. RENDER CARDS    — build an HTML card for each figure
   3. FETCH PHOTOS    — pull real headshots from Wikipedia's API
   4. FILTER          — show/hide cards by category
   5. DETAIL PANEL    — show full info when a card is clicked
   6. CONNECTIONS     — clicking a connected figure opens their panel

   Key concepts used here:
   - async/await      — how JavaScript handles things that take time
   - fetch()          — how JavaScript loads data from a URL
   - DOM manipulation — creating and modifying HTML elements via JS
   - Event listeners  — responding to clicks and other user actions
   - Template literals — the `backtick ${variable}` string syntax
============================================================ */


/* ============================================================
   APP STATE
   These three variables hold the current state of the whole app.
   Any function can read or update them.
============================================================ */
let allFigures = [];       // Will hold all 25 figures after JSON loads
let activeCategory = 'all'; // Tracks which filter button is active
let photoCache = {};        // Stores Wikipedia photos so we don't re-fetch


/* ============================================================
   STEP 1: INITIALIZE
   This runs when the page first loads. It fetches the JSON data
   and kicks off everything else.

   "async" means this function can pause and wait (using "await")
   without freezing the browser.
============================================================ */
async function init() {
  try {
    // fetch() downloads a file. We "await" it — JavaScript pauses
    // here until the download finishes, then continues.
    const response = await fetch('data/figures.json');

    // .json() parses the downloaded text into a JavaScript object
    const data = await response.json();

    // Store all figures in our state variable
    allFigures = data.figures;

    // Now that we have the data, set everything up
    renderCounts();
    renderCards(allFigures);
    setupFilters();
    setupDetailPanel();

  } catch (error) {
    // If fetch() fails (e.g., file not found), this catch block runs.
    // This usually means you need to open the page via a server,
    // not by double-clicking the HTML file. Use VS Code Live Server.
    console.error('Could not load figures.json:', error);
    document.getElementById('card-grid').innerHTML =
      '<p style="padding:2rem;color:#888;">Could not load data. ' +
      'Open this project with VS Code Live Server (see SETUP.md).</p>';
  }
}


/* ============================================================
   STEP 2: RENDER COUNT BADGES
   Updates the small number on each filter button, e.g. "All 25".
============================================================ */
function renderCounts() {
  const categories = ['historical', 'researcher', 'industry', 'policy'];

  // Total count on the "All" button
  document.getElementById('count-all').textContent = allFigures.length;

  // Count for each category
  categories.forEach(cat => {
    const count = allFigures.filter(f => f.category === cat).length;
    document.getElementById('count-' + cat).textContent = count;
  });
}


/* ============================================================
   STEP 3: RENDER CARDS
   Clears the grid and builds a card for each figure in the array.
============================================================ */
function renderCards(figures) {
  const grid = document.getElementById('card-grid');

  // Clear any existing cards
  grid.innerHTML = '';

  // Build a card for each figure and add it to the grid
  figures.forEach(figure => {
    const card = buildCard(figure);
    grid.appendChild(card);
  });

  // Kick off photo loading in the background (won't block the cards showing up)
  figures.forEach(figure => fetchAndApplyPhoto(figure, 'card'));
}


/* ============================================================
   BUILD A SINGLE CARD
   Creates a <div> element for one figure and returns it.
   We use a template literal (backtick string) to write the
   inner HTML — the ${...} parts are replaced with actual values.
============================================================ */
function buildCard(figure) {
  const card = document.createElement('div');
  card.className = 'figure-card';
  card.dataset.id = figure.id; // Store the ID on the element for later

  // Start with initials as the avatar — photo will replace this once it loads
  const initials = getInitials(figure.name);

  card.innerHTML = `
    <div class="figure-initials initials-${figure.category} loading-photo"
         id="card-avatar-${figure.id}">
      ${initials}
    </div>
    <span class="category-badge badge-${figure.category}">
      ${categoryLabel(figure.category)}
    </span>
    <h2>${figure.name}</h2>
    <p class="nickname">${figure.nickname}</p>
    <p class="era">${figure.era}</p>
  `;

  // When this card is clicked, open the detail panel for this figure
  card.addEventListener('click', () => openDetail(figure));

  return card;
}


/* ============================================================
   STEP 4: FETCH PHOTOS FROM WIKIPEDIA
   Wikipedia has a free public API that returns thumbnail images.
   We call it for each figure and swap the initials avatar for
   a real photo once it arrives.

   The URL format:
   https://en.wikipedia.org/w/api.php
     ?action=query          — we're querying for info
     &titles=Geoffrey_Hinton — which Wikipedia page
     &prop=pageimages       — we want the page's main image
     &format=json           — return data as JSON
     &pithumbsize=300       — thumbnail size in pixels
     &origin=*              — allows requests from any domain (CORS)
============================================================ */
async function fetchAndApplyPhoto(figure, context) {
  // If we already fetched this photo, use the cached version
  if (photoCache[figure.id]) {
    applyPhoto(figure.id, photoCache[figure.id], context);
    return;
  }

  try {
    const apiUrl =
      'https://en.wikipedia.org/w/api.php' +
      '?action=query' +
      '&titles=' + encodeURIComponent(figure.wikipedia) +
      '&prop=pageimages' +
      '&format=json' +
      '&pithumbsize=300' +
      '&origin=*';

    const response = await fetch(apiUrl);
    const data = await response.json();

    // Wikipedia returns pages as an object with page IDs as keys.
    // We don't know the ID upfront, so we grab the first (only) value.
    const pages = data.query.pages;
    const page = Object.values(pages)[0];

    // "?.source" is optional chaining — safely returns undefined if
    // thumbnail doesn't exist, instead of throwing an error.
    const photoUrl = page.thumbnail?.source;

    if (photoUrl) {
      photoCache[figure.id] = photoUrl; // Save it so we don't re-fetch
      applyPhoto(figure.id, photoUrl, context);
    }
  } catch (error) {
    // No photo available — the initials avatar stays. That's fine.
    console.log('No photo for ' + figure.name);
  }
}


/* ============================================================
   APPLY PHOTO
   Replaces the initials avatar element with an <img> tag.
   "context" is either 'card' or 'detail' so we target the right element.
============================================================ */
function applyPhoto(figureId, photoUrl, context) {
  const avatarId = context === 'card'
    ? 'card-avatar-' + figureId
    : 'detail-avatar-' + figureId;

  const avatar = document.getElementById(avatarId);
  if (!avatar) return; // Panel might be closed — element may not exist

  const cssClass = context === 'card' ? 'figure-photo' : 'detail-photo';

  // Replace the initials div with a real photo img
  // We insert an <img> after it, then remove the old div
  const img = document.createElement('img');
  img.src = photoUrl;
  img.alt = '';
  img.className = cssClass;
  img.id = avatarId;

  avatar.parentNode.replaceChild(img, avatar);
}


/* ============================================================
   STEP 5: FILTER BUTTONS
   When a filter button is clicked:
   1. Mark it as active (fills it black)
   2. Re-render the grid with only matching figures
============================================================ */
function setupFilters() {
  const buttons = document.querySelectorAll('.filter-btn');

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      // Remove active class from all buttons, add to clicked one
      buttons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // Get the category from the button's data attribute
      activeCategory = btn.dataset.category;

      // Filter the figures array
      const filtered = activeCategory === 'all'
        ? allFigures
        : allFigures.filter(f => f.category === activeCategory);

      renderCards(filtered);
    });
  });
}


/* ============================================================
   STEP 6: DETAIL PANEL
   Open when a card is clicked. Close when overlay or X is clicked.
============================================================ */
function setupDetailPanel() {
  document.getElementById('overlay').addEventListener('click', closeDetail);
  document.getElementById('close-btn').addEventListener('click', closeDetail);
}

function openDetail(figure) {
  const panel   = document.getElementById('detail-panel');
  const content = document.getElementById('detail-content');
  const overlay = document.getElementById('overlay');

  // Inject the full figure info into the panel
  content.innerHTML = buildDetailHTML(figure);

  // Slide the panel in and show the overlay
  panel.classList.add('open');
  overlay.classList.add('visible');

  // Scroll the panel back to top (in case it was scrolled before)
  panel.scrollTop = 0;

  // Load the photo for the detail panel view
  if (photoCache[figure.id]) {
    applyPhoto(figure.id, photoCache[figure.id], 'detail');
  } else {
    fetchAndApplyPhoto(figure, 'detail');
  }

  // Make each connection item clickable — clicking opens that person's panel
  panel.querySelectorAll('.connection-item').forEach(item => {
    item.addEventListener('click', () => {
      const connectedFigure = allFigures.find(f => f.id === item.dataset.id);
      if (connectedFigure) openDetail(connectedFigure);
    });
  });
}

function closeDetail() {
  document.getElementById('detail-panel').classList.remove('open');
  document.getElementById('overlay').classList.remove('visible');
}


/* ============================================================
   BUILD DETAIL PANEL HTML
   Returns a string of HTML for the full figure profile.
   This is the most detailed view — all the data from figures.json.
============================================================ */
function buildDetailHTML(figure) {
  const initials = getInitials(figure.name);

  // Build the connections section only if there are connections
  const connectionsHTML = figure.connections.length > 0 ? `
    <hr>
    <div class="detail-section">
      <h3>Connections</h3>
      <div class="connection-list">
        ${figure.connections.map(conn => `
          <div class="connection-item" data-id="${conn.id}">
            <p class="connection-name">${conn.name} →</p>
            <p class="connection-rel">${conn.relationship}</p>
          </div>
        `).join('')}
      </div>
    </div>
  ` : '';

  return `
    <!-- Header: photo, name, category -->
    <div class="detail-header">
      <div class="detail-initials initials-${figure.category} loading-photo"
           id="detail-avatar-${figure.id}">
        ${initials}
      </div>
      <h2 class="detail-name">${figure.name}</h2>
      <p class="detail-nickname">"${figure.nickname}"</p>
      <span class="category-badge badge-${figure.category}">
        ${categoryLabel(figure.category)}
      </span>
    </div>

    <!-- Era and affiliations -->
    <div class="detail-section">
      <h3>Era</h3>
      <p style="font-size:0.875rem; color:#444;">${figure.era}</p>
    </div>

    <div class="detail-section">
      <h3>Affiliated with</h3>
      <div class="tag-row">
        ${figure.affiliation.map(a => `<span class="tag">${a}</span>`).join('')}
      </div>
    </div>

    <hr>

    <!-- Core content -->
    <div class="detail-section">
      <h3>Key contributions</h3>
      <ul class="contribution-list">
        ${figure.contributions.map(c => `<li>${c}</li>`).join('')}
      </ul>
    </div>

    <div class="detail-section">
      <h3>Key concepts</h3>
      <div class="tag-row">
        ${figure.key_concepts.map(k => `<span class="tag">${k}</span>`).join('')}
      </div>
    </div>

    <hr>

    <div class="detail-section">
      <h3>Why it matters</h3>
      <div class="info-box green">${figure.why_it_matters}</div>
    </div>

    <div class="detail-section">
      <h3>Fun fact</h3>
      <div class="info-box amber">${figure.fun_fact}</div>
    </div>

    <div class="detail-section">
      <h3>Notable quote</h3>
      <blockquote class="quote-block">"${figure.notable_quote}"</blockquote>
    </div>

    <!-- Clickable connections -->
    ${connectionsHTML}
  `;
}


/* ============================================================
   UTILITY FUNCTIONS
   Small helpers used throughout the file.
============================================================ */

// Returns two initials from a name. "Geoffrey Hinton" → "GH"
function getInitials(name) {
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

// Returns a human-readable label for a category code
function categoryLabel(cat) {
  const labels = {
    historical: 'Historical',
    researcher: 'Researcher',
    industry:   'Industry',
    policy:     'Policy & Ethics'
  };
  return labels[cat] || cat;
}


/* ============================================================
   START THE APP
   This single call kicks off everything above.
   It runs as soon as the browser finishes loading this file.
============================================================ */
init();
