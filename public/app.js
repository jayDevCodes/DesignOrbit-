'use strict';

const state = {
  projects: [],
  teams: [],
  activeCategory: 'All',
  search: '',
  liked: JSON.parse(localStorage.getItem('designorbit-liked') || '[]'),
  following: JSON.parse(localStorage.getItem('designorbit-following') || '[]'),
  selectedTeam: null
};

const $ = (selector) => document.querySelector(selector);
const toast = $('#toast');

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('visible');
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove('visible'), 2600);
}

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}

async function api(url, options) {
  const response = await fetch(url, options);
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.message || 'Something went wrong.');
  return payload;
}

async function boot() {
  try {
    const [projectData, teamData] = await Promise.all([
      api('/api/projects'),
      api('/api/teams')
    ]);
    state.projects = projectData.projects;
    state.teams = teamData.teams;
    state.selectedTeam = state.teams[0];
    renderProjects();
    renderTeams();
    renderAgency();
    renderFeatured();
  } catch (error) {
    showToast(error.message);
    $('#popularGrid').innerHTML = '<p class="empty-copy">Projects could not be loaded. Refresh the page to try again.</p>';
  }
}

function filteredProjects() {
  const term = state.search.toLowerCase().trim();
  return state.projects.filter((project) => {
    const matchesCategory = state.activeCategory === 'All' ||
      (state.activeCategory === 'Best Project' ? project.featured || project.category === 'Best Project' : project.category === state.activeCategory);
    const matchesSearch = !term || [project.title, project.creator, project.category, project.description]
      .some((value) => value.toLowerCase().includes(term));
    return matchesCategory && matchesSearch;
  });
}

function renderProjects() {
  const projects = filteredProjects();
  if (!projects.length) {
    $('#popularGrid').innerHTML = '<p class="empty-copy">No projects found. Try another search.</p>';
    return;
  }

  $('#popularGrid').innerHTML = projects.map((project) => `
    <button class="popular-card" data-project="${escapeHTML(project.id)}" aria-label="View ${escapeHTML(project.title)}">
      <img src="${escapeHTML(project.screen || project.cover)}" alt="${escapeHTML(project.title)}" loading="lazy">
      <span>${escapeHTML(project.title)}</span>
    </button>
  `).join('');
}

function renderTeams() {
  $('#teamList').innerHTML = state.teams.map((team) => `
    <article class="team-row">
      <div class="team-logo" style="background:${escapeHTML(team.color)}">${escapeHTML(team.logo)}</div>
      <div class="team-details"><strong>${escapeHTML(team.name)}</strong><span>${escapeHTML(team.city)}</span></div>
      <button class="team-open" data-team="${escapeHTML(team.id)}" aria-label="View ${escapeHTML(team.name)}">↗</button>
    </article>
  `).join('');
}

function renderFeatured() {
  const project = state.projects.find((item) => item.id === 'stock-market') || state.projects[0];
  if (!project) return;
  $('#featuredImage').src = project.cover;
  $('#featuredImage').alt = project.title;
  $('#featuredTitle').textContent = project.title;
  $('#featuredCreator').textContent = project.creator.toUpperCase() + ' · ' + project.location.toUpperCase();
  $('#featuredLike').textContent = state.liked.includes(project.id) ? '♥' : '♡';
  $('#featuredLike').classList.toggle('liked', state.liked.includes(project.id));
  $('#featuredLike').dataset.like = project.id;
  const leftImage = $('.left-project-art img');
  if (leftImage) leftImage.src = project.cover;
}

function renderAgency() {
  const team = state.selectedTeam || state.teams[0];
  if (!team) return;
  $('.agency-name h2').innerHTML = escapeHTML(team.name) + ' <span class="verified">✦</span>';
  $('.agency-name p').textContent = team.about;
  $('.agency-stats').innerHTML = '<span>' + escapeHTML(team.followers) + ' followers</span><span>' +
    escapeHTML(team.following) + ' following</span><span>' + escapeHTML(team.projects) + ' projects</span>';
  $('.agency-logo span').textContent = team.logo;
  $('.agency-logo i').textContent = team.name;
  $('#contactTeam').value = team.id;
  $('#followAgency').textContent = state.following.includes(team.id) ? 'Following ✓' : 'Follow';
  $('#followAgency').classList.toggle('following', state.following.includes(team.id));

  api('/api/teams/' + encodeURIComponent(team.id)).then((data) => {
    $('#agencyProjects').innerHTML = data.projects.map((project) => `
      <button class="agency-project" data-project="${escapeHTML(project.id)}">
        <img src="${escapeHTML(project.cover)}" alt="${escapeHTML(project.title)}" loading="lazy">
        <span>${escapeHTML(project.title)}</span>
      </button>
    `).join('');
  }).catch(() => {
    $('#agencyProjects').innerHTML = '<p class="empty-copy">Team projects are unavailable.</p>';
  });
}

function setCategory(category) {
  state.activeCategory = category;
  document.querySelectorAll('.category-pill').forEach((button) => {
    const active = button.dataset.category === category;
    button.classList.toggle('active', active);
    button.setAttribute('aria-selected', String(active));
  });
  renderProjects();
}

function toggleLike(projectId) {
  const exists = state.liked.includes(projectId);
  state.liked = exists ? state.liked.filter((id) => id !== projectId) : [...state.liked, projectId];
  localStorage.setItem('designorbit-liked', JSON.stringify(state.liked));
  renderFeatured();
  document.querySelectorAll('[data-like="' + projectId + '"]').forEach((button) => {
    button.classList.toggle('liked', !exists);
    button.textContent = exists ? '♡' : '♥';
  });
  showToast(exists ? 'Removed from liked projects' : 'Added to your liked projects');
}

function openContact(teamId) {
  const chosen = teamId || (state.selectedTeam && state.selectedTeam.id) || 'musemind';
  $('#contactTeam').value = chosen;
  $('#contactFeedback').textContent = '';
  $('#contactModal').hidden = false;
  $('#contactForm').elements.name.focus();
}

function closeContact() {
  $('#contactModal').hidden = true;
}

async function submitContact(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const submitButton = form.querySelector('button[type="submit"]');
  const data = new FormData(form);
  const payload = Object.fromEntries(data.entries());
  submitButton.disabled = true;
  submitButton.textContent = 'Sending...';
  $('#contactFeedback').textContent = '';

  try {
    const response = await api('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    $('#contactFeedback').textContent = response.message + ' Ref: ' + response.requestId;
    form.reset();
    showToast('Message sent to the demo inbox');
    window.setTimeout(closeContact, 2200);
  } catch (error) {
    $('#contactFeedback').textContent = error.message;
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = 'Send message <span>↗</span>';
  }
}

function bindEvents() {
  document.querySelectorAll('.category-pill').forEach((button) => {
    button.addEventListener('click', () => setCategory(button.dataset.category));
  });

  $('#searchInput').addEventListener('input', (event) => {
    state.search = event.target.value;
    renderProjects();
  });
  $('#projectSearch').addEventListener('submit', (event) => event.preventDefault());
  $('#clearSearch').addEventListener('click', () => {
    $('#searchInput').value = '';
    state.search = '';
    renderProjects();
  });
  $('#searchIcon').addEventListener('click', () => $('#searchInput').focus());
  $('#focusSearch').addEventListener('click', () => {
    $('#searchInput').focus();
    document.querySelector('.center-frame').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  $('#featuredLike').addEventListener('click', () => toggleLike($('#featuredLike').dataset.like));
  document.querySelectorAll('[data-like]').forEach((button) => {
    button.addEventListener('click', () => toggleLike(button.dataset.like));
  });

  document.addEventListener('click', (event) => {
    const projectButton = event.target.closest('[data-project]');
    if (projectButton) {
      const project = state.projects.find((item) => item.id === projectButton.dataset.project);
      if (project) {
        $('#featuredImage').src = project.cover;
        $('#featuredTitle').textContent = project.title;
        $('#featuredCreator').textContent = project.creator.toUpperCase() + ' · ' + project.location.toUpperCase();
        $('#featuredLike').dataset.like = project.id;
        $('#featuredLike').textContent = state.liked.includes(project.id) ? '♥' : '♡';
        $('#featuredLike').classList.toggle('liked', state.liked.includes(project.id));
        document.querySelector('.center-frame').scrollIntoView({ behavior: 'smooth', block: 'center' });
        showToast('Showing ' + project.title);
      }
    }

    const teamButton = event.target.closest('[data-team]');
    if (teamButton) {
      const team = state.teams.find((item) => item.id === teamButton.dataset.team);
      if (team) {
        state.selectedTeam = team;
        renderAgency();
        document.querySelector('.right-frame').scrollIntoView({ behavior: 'smooth', block: 'center' });
        showToast('Viewing ' + team.name);
      }
    }
  });

  $('#seeAllTeams').addEventListener('click', () => showToast('You are viewing all featured teams'));
  $('#seeAllProjects').addEventListener('click', () => {
    setCategory('All');
    $('#searchInput').value = '';
    state.search = '';
    showToast('Showing all featured projects');
  });
  $('#leftContact').addEventListener('click', () => openContact('ofspace'));
  $('#contactAgency').addEventListener('click', () => openContact());
  $('#closeContact').addEventListener('click', closeContact);
  $('#contactModal').addEventListener('click', (event) => {
    if (event.target === $('#contactModal')) closeContact();
  });
  $('#contactForm').addEventListener('submit', submitContact);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeContact();
  });

  $('#followAgency').addEventListener('click', () => {
    const id = state.selectedTeam.id;
    const isFollowing = state.following.includes(id);
    state.following = isFollowing ? state.following.filter((item) => item !== id) : [...state.following, id];
    localStorage.setItem('designorbit-following', JSON.stringify(state.following));
    renderAgency();
    showToast(isFollowing ? 'Team unfollowed' : 'You are now following ' + state.selectedTeam.name);
  });

  $('#profileMore').addEventListener('click', () => showToast('More team options coming soon'));
  $('#openProfile').addEventListener('click', () => showToast('Welcome back, Vani!'));
  $('#leftBack').addEventListener('click', () => {
    setCategory('All');
    showToast('Back to all projects');
  });
  $('#profileBack').addEventListener('click', () => {
    state.selectedTeam = state.teams[0];
    renderAgency();
  });

  document.querySelectorAll('.tabbar-item').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelectorAll('.tabbar-item').forEach((item) => item.classList.toggle('selected', item === button));
      const tab = button.dataset.tab;
      if (tab === 'discover') {
        $('#searchInput').focus();
        showToast('Search for a project or team');
      } else if (tab === 'saved') {
        const savedProjects = state.projects.filter((item) => state.liked.includes(item.id));
        if (!savedProjects.length) showToast('Like a project to save it here');
        else {
          setCategory('All');
          $('#searchInput').value = '';
          state.search = '';
          $('#popularGrid').innerHTML = savedProjects.map((project) => `
            <button class="popular-card" data-project="${escapeHTML(project.id)}"><img src="${escapeHTML(project.screen || project.cover)}" alt="${escapeHTML(project.title)}"><span>${escapeHTML(project.title)}</span></button>
          `).join('');
          showToast('Showing your saved projects');
        }
      } else if (tab === 'profile') {
        document.querySelector('.right-frame').scrollIntoView({ behavior: 'smooth', block: 'center' });
        showToast('Your creative profile preview');
      } else {
        setCategory('All');
        showToast('Explore the latest design work');
      }
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  bindEvents();
  boot();
});
