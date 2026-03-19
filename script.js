const moviesGrid = document.getElementById('moviesGrid');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');

const modalOverlay = document.getElementById('modalOverlay');
const modalContent = document.getElementById('modalContent');
const closeModal = document.getElementById('closeModal');

const themeToggle = document.getElementById('themeToggle');
const categoryButtons = document.querySelectorAll('.category-btn');

const API_KEY = '94a73241f8940b6b895e70302f4ae7bb'; 
const IMAGE_BASE = 'https://image.tmdb.org/t/p/w300';

// Track current category
let currentCategory = 'movie'; // default: movies
let favorites = JSON.parse(localStorage.getItem('favorites')) || [];

//  Load default movies on page load 
window.addEventListener('DOMContentLoaded', () => {
  loadDefaultMovies();
});

//  Theme toggle 
themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark');
});

//  Modal close 
closeModal.addEventListener('click', () => modalOverlay.style.display = 'none');
modalOverlay.addEventListener('click', e => {
  if (e.target === modalOverlay) modalOverlay.style.display = 'none';
});

//  Search functionality 
searchBtn.addEventListener('click', () => {
  const query = searchInput.value.trim();
  if (query) searchMovies(query, currentCategory);
});

searchInput.addEventListener('keypress', e => {
  if (e.key === 'Enter') searchBtn.click();
});

//  Category buttons 
categoryButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    categoryButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentCategory = btn.dataset.type;

    if (currentCategory === 'favorites') {
      renderMovies(favorites);
    } else if (searchInput.value.trim()) {
      searchMovies(searchInput.value.trim(), currentCategory);
    } else if (currentCategory === 'movie') {
      loadDefaultMovies();
    } else if (currentCategory === 'tv') {
      loadDefaultTV();
    }
  });
});

//  Load default popular movies 
function loadDefaultMovies() {
  const url = `https://api.themoviedb.org/3/movie/popular?api_key=${API_KEY}&language=en-US&page=1`;
  fetch(url)
    .then(res => res.json())
    .then(data => renderMovies(data.results))
    .catch(err => console.error(err));
}

//  Load default popular TV shows 
function loadDefaultTV() {
  const url = `https://api.themoviedb.org/3/tv/popular?api_key=${API_KEY}&language=en-US&page=1`;
  fetch(url)
    .then(res => res.json())
    .then(data => renderMovies(data.results))
    .catch(err => console.error(err));
}

//  Search movies or TV 
function searchMovies(query, type = 'movie') {
  if(type === 'favorites') return renderMovies(favorites);

  const url = `https://api.themoviedb.org/3/search/${type}?api_key=${API_KEY}&language=en-US&query=${encodeURIComponent(query)}&page=1&include_adult=false`;
  fetch(url)
    .then(res => res.json())
    .then(data => renderMovies(data.results))
    .catch(err => console.error(err));
}

//  Render movies/TV cards 
function renderMovies(items) {
  moviesGrid.innerHTML = '';
  if (!items || items.length === 0) {
    moviesGrid.innerHTML = '<p>No results found.</p>';
    return;
  }

  items.forEach(item => {
    const card = document.createElement('div');
    card.classList.add('movie-card');

    const imgSrc = item.poster_path 
      ? `${IMAGE_BASE}${item.poster_path}` 
      : 'https://via.placeholder.com/300x450?text=No+Image';

    card.innerHTML = `
      <img src="${imgSrc}" alt="${item.title || item.name}">
      <h3>${item.title || item.name}</h3>
      <button class="favorite-btn">${isFavorite(item) ? '★' : '☆'}</button>
    `;

    // Favorite button click
    card.querySelector('.favorite-btn').addEventListener('click', e => {
      e.stopPropagation();
      toggleFavorite(item);
      renderMovies(currentCategory === 'favorites' ? favorites : items);
    });

    // Card click -> show modal
    card.addEventListener('click', () => showModal(item));

    moviesGrid.appendChild(card);
  });
}

//  Show modal 
function showModal(item) {
  const imgSrc = item.poster_path 
    ? `${IMAGE_BASE}${item.poster_path}` 
    : 'https://via.placeholder.com/300x450?text=No+Image';

  modalContent.innerHTML = `
    <h2>${item.title || item.name}</h2>
    <img src="${imgSrc}" alt="${item.title || item.name}" style="width:100%;border-radius:10px;margin-bottom:10px;">
    <p>Release Date: ${item.release_date || item.first_air_date || 'N/A'}</p>
    <p>Rating: ${item.vote_average || 'N/A'}</p>
    <p>${item.overview || 'No description available.'}</p>
  `;
  modalOverlay.style.display = 'flex';
}

//  Favorites functions 
function isFavorite(item) {
  return favorites.some(f => f.id === item.id && f.media_type === (item.media_type || currentCategory));
}

function toggleFavorite(item) {
  const itemWithType = {...item, media_type: item.media_type || currentCategory};
  if (isFavorite(itemWithType)) {
    favorites = favorites.filter(f => f.id !== item.id || f.media_type !== itemWithType.media_type);
  } else {
    favorites.push(itemWithType);
  }
  localStorage.setItem('favorites', JSON.stringify(favorites));
}