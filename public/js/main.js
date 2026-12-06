/**
 * ==========================================================================
 * SkillSwap – Student Skill Exchange Platform
 * 5th Semester Web Engineering Project (Node.js + Express.js Full Stack)
 * Frontend Interactive Client (REST API Integration + Bootstrap 5.3)
 * ==========================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  initNavbarActiveLink();
  initCurrentUserSession();
  initIndexQuickSearch();
  initExploreDirectory();
  initStudentProfilePage();
  initSwapProposalForm();
  initDashboardEngine();
  initAuthHelpers();
});

/* ==========================================================================
   0. API Helper & HTML Escaping Utilities
   ========================================================================== */
async function apiFetch(url, options = {}) {
  const defaultHeaders = { 'Content-Type': 'application/json' };
  const response = await fetch(url, {
    ...options,
    headers: { ...defaultHeaders, ...(options.headers || {}) }
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}`);
  }
  return data;
}

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* ==========================================================================
   1. Active Navbar Link & Current User Session
   ========================================================================== */
function initNavbarActiveLink() {
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  const navLinks = document.querySelectorAll('.nav-link-custom');

  navLinks.forEach((link) => {
    const href = link.getAttribute('href');
    if (!href) return;

    const cleanHref = href.split('?')[0].split('#')[0].replace(/^\//, '');
    const cleanPath = currentPath.split('?')[0].split('#')[0].replace(/^\//, '');
    const baseHref = cleanHref.replace('.html', '');
    const basePath = cleanPath.replace('.html', '');

    if (
      cleanHref === cleanPath ||
      (basePath !== '' && baseHref === basePath) ||
      (cleanPath === '' && cleanHref === 'index.html')
    ) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

async function initCurrentUserSession() {
  try {
    const res = await apiFetch('/api/auth/me');
    if (res.authenticated && res.user) {
      const navUserName = document.getElementById('navUserName');
      const navUserAvatar = document.getElementById('navUserAvatar');
      const dashboardUserName = document.getElementById('dashboardUserName');

      if (navUserName) navUserName.textContent = res.user.name;
      if (dashboardUserName) dashboardUserName.textContent = res.user.name;
      if (navUserAvatar && res.user.avatar) {
        navUserAvatar.src = res.user.avatar;
      }
    }
  } catch (err) {
    console.debug('Session fetch skipped:', err.message);
  }
}

/* ==========================================================================
   2. Index Quick Search Handler
   ========================================================================== */
function initIndexQuickSearch() {
  const heroForm = document.querySelector('.hero-search-card form');
  if (!heroForm) return;

  heroForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const learnInput = heroForm.querySelector('input[name="learn"]');
    const teachInput = heroForm.querySelector('input[name="teach"]');

    const learnVal = learnInput ? encodeURIComponent(learnInput.value.trim()) : '';
    const teachVal = teachInput ? encodeURIComponent(teachInput.value.trim()) : '';

    let url = 'explore.html?';
    if (learnVal) url += `learn=${learnVal}&`;
    if (teachVal) url += `teach=${teachVal}&`;

    window.location.href = url.replace(/&$/, '');
  });
}

/* ==========================================================================
   3. Explore Skills Directory (Express API + Live Filtering + Quick Swap)
   ========================================================================== */
let cachedStudents = [];

async function initExploreDirectory() {
  const searchInput = document.getElementById('skillSearchInput');
  const filterButtons = document.querySelectorAll('.category-filter-btn');
  const cardsGrid = document.getElementById('skillCardsGrid');

  if (!cardsGrid) return;

  // Read URL params (e.g. ?category=programming or ?learn=React)
  const urlParams = new URLSearchParams(window.location.search);
  const paramCategory = urlParams.get('category');
  const paramLearn = urlParams.get('learn');
  const paramTeach = urlParams.get('teach');
  const paramQuery = urlParams.get('q');

  let initialQuery = '';
  if (paramQuery) initialQuery = paramQuery;
  else if (paramLearn) initialQuery = paramLearn;
  else if (paramTeach) initialQuery = paramTeach;

  if (searchInput && initialQuery) {
    searchInput.value = initialQuery;
  }

  // Load latest students from Express API (including newly registered students!)
  try {
    const data = await apiFetch('/api/students');
    cachedStudents = data.students || [];
    if (cachedStudents.length > 0) {
      renderExploreStudentCards(cachedStudents);
    }
  } catch (err) {
    console.warn('Using static explore cards fallback:', err.message);
  }

  // Apply initial category & search filter
  if (paramCategory && filterButtons.length) {
    let clicked = false;
    filterButtons.forEach((btn) => {
      if (btn.getAttribute('data-category') === paramCategory.toLowerCase()) {
        filterButtons.forEach((b) => {
          b.classList.remove('active', 'btn-primary', 'text-white');
          b.classList.add('btn-outline-secondary');
        });
        btn.classList.add('active', 'btn-primary', 'text-white');
        btn.classList.remove('btn-outline-secondary');
        clicked = true;
      }
    });
    filterSkillCards(initialQuery.toLowerCase(), clicked ? paramCategory.toLowerCase() : 'all');
  } else {
    filterSkillCards(initialQuery.toLowerCase(), 'all');
  }

  // Live input listener
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase().trim();
      filterSkillCards(q, getActiveCategory());
    });
  }

  // Category filter pill buttons
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterButtons.forEach((b) => {
        b.classList.remove('active', 'btn-primary', 'text-white');
        b.classList.add('btn-outline-secondary');
      });

      btn.classList.add('active', 'btn-primary', 'text-white');
      btn.classList.remove('btn-outline-secondary');

      const category = btn.getAttribute('data-category');
      const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
      filterSkillCards(query, category);
    });
  });

  initQuickSwapModal();
}

function renderExploreStudentCards(students) {
  const cardsGrid = document.getElementById('skillCardsGrid');
  if (!cardsGrid) return;

  // Order so peers appear first and current user card ("Your Profile") appears at the end
  const sorted = [...students].sort((a, b) => (a.isCurrentUser ? 1 : b.isCurrentUser ? -1 : 0));

  cardsGrid.innerHTML = sorted.map((s) => {
    const teachesHtml = (s.teach || [])
      .slice(0, 2)
      .map((t) => `<span class="badge-teach"><i class="bi bi-check2"></i> ${escapeHtml(t.name)}</span>`)
      .join('');

    const learnsHtml = (s.learn || [])
      .slice(0, 2)
      .map((l) => `<span class="badge-learn"><i class="bi bi-search"></i> ${escapeHtml(l.title)}</span>`)
      .join('');

    const firstTeach = s.teach?.[0]?.name || 'Skills';
    const firstLearn = s.learn?.[0]?.title || 'Your Skills';
    const profileUrl = `profile.html?student=${encodeURIComponent(s.name)}`;
    const badgeColor = s.isCurrentUser
      ? 'bg-primary text-white'
      : 'bg-primary-subtle text-primary border border-primary-subtle';

    const actionFooter = s.isCurrentUser
      ? `<a href="${profileUrl}" class="btn btn-sm btn-outline-primary w-100">
           <i class="bi bi-pencil-square me-1"></i> View / Edit Your Profile
         </a>`
      : `<a href="${profileUrl}" class="btn btn-sm btn-outline-custom w-50">Profile</a>
         <button class="btn btn-sm btn-primary-custom w-50"
                 data-bs-toggle="modal"
                 data-bs-target="#quickSwapModal"
                 data-student-name="${escapeHtml(s.name)}"
                 data-student-teach="${escapeHtml(firstTeach)}"
                 data-student-learn="${escapeHtml(firstLearn)}">
           <i class="bi bi-arrow-left-right"></i> Swap
         </button>`;

    return `
      <div class="col-md-6 col-lg-4 skill-item-card" data-category="${escapeHtml(s.category || 'programming')}">
        <div class="skill-card ${s.isCurrentUser ? 'border-primary' : ''}">
          <div class="d-flex align-items-center justify-content-between mb-3">
            <div class="d-flex align-items-center gap-3">
              <img src="${escapeHtml(s.avatar)}" alt="${escapeHtml(s.name)}" class="student-avatar"
                   onerror="this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(s.name)}&background=2563eb&color=fff'">
              <div>
                <h6 class="mb-0 fw-bold">
                  <a href="${profileUrl}" class="text-dark">${escapeHtml(s.name)}${s.isCurrentUser ? ' (You)' : ''}</a>
                </h6>
                <span class="text-muted small">${escapeHtml(s.degree)} • ${escapeHtml(s.semester)}</span>
              </div>
            </div>
            <span class="badge ${badgeColor} rounded-pill px-2 py-1 small">
              ${escapeHtml(s.badge || 'Verified')}
            </span>
          </div>

          <div class="mb-3">
            <div class="small text-muted mb-1 fw-semibold">Offers to Teach:</div>
            <div class="d-flex flex-wrap gap-1">${teachesHtml}</div>
          </div>

          <div class="mb-3">
            <div class="small text-muted mb-1 fw-semibold">Looking to Learn:</div>
            <div class="d-flex flex-wrap gap-1">${learnsHtml}</div>
          </div>

          <div class="bg-light p-2 px-3 rounded-3 small text-muted mb-3 d-flex justify-content-between">
            <span><i class="bi bi-clock me-1"></i> ${escapeHtml(s.availability || 'Flexible Slots')}</span>
            <span class="text-warning fw-semibold"><i class="bi bi-star-fill"></i> ${escapeHtml(s.rating)} (${s.swapsCount})</span>
          </div>

          <div class="mt-auto pt-2 d-flex gap-2">
            ${actionFooter}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function getActiveCategory() {
  const activeBtn = document.querySelector('.category-filter-btn.active');
  return activeBtn ? activeBtn.getAttribute('data-category') : 'all';
}

function filterSkillCards(query, category) {
  const cards = document.querySelectorAll('.skill-item-card');
  const emptyState = document.getElementById('noResultsState');
  const countBadge = document.getElementById('searchCountBadge');
  let visibleCount = 0;

  cards.forEach((card) => {
    const cardCategory = (card.getAttribute('data-category') || '').toLowerCase();
    const textContent = card.innerText.toLowerCase();

    const matchesQuery = query === '' || textContent.includes(query);
    const matchesCategory = category === 'all' || cardCategory === category.toLowerCase();

    if (matchesQuery && matchesCategory) {
      card.style.display = 'block';
      visibleCount++;
    } else {
      card.style.display = 'none';
    }
  });

  if (countBadge) {
    countBadge.textContent = `${visibleCount} Students Available`;
  }

  if (emptyState) {
    emptyState.style.display = visibleCount === 0 ? 'block' : 'none';
  }
}

function initQuickSwapModal() {
  const modalEl = document.getElementById('quickSwapModal');
  if (!modalEl) return;

  modalEl.addEventListener('show.bs.modal', (event) => {
    const trigger = event.relatedTarget;
    if (!trigger) return;

    const studentName = trigger.getAttribute('data-student-name') || 'Student';
    const studentTeach = trigger.getAttribute('data-student-teach') || 'Their Skill';
    const studentLearn = trigger.getAttribute('data-student-learn') || 'Your Skill';

    const targetStudentInput = document.getElementById('modalTargetStudent');
    const targetTeachInput = document.getElementById('modalTargetTeach');
    const myOfferSelect = document.getElementById('modalMyOfferSelect');

    if (targetStudentInput) targetStudentInput.value = studentName;
    if (targetTeachInput) targetTeachInput.value = studentTeach;
    if (myOfferSelect && studentLearn) {
      const hintOpt = myOfferSelect.querySelector('option[data-hint]');
      if (hintOpt) hintOpt.textContent = `Recommended: Teach them ${studentLearn}`;
    }
  });

  const modalForm = document.getElementById('quickSwapForm');
  if (modalForm) {
    modalForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const targetStudent = document.getElementById('modalTargetStudent')?.value || 'Student';
      const myOffer = document.getElementById('modalMyOfferSelect')?.value || 'Web Dev Skills';
      const learningSkill = document.getElementById('modalTargetTeach')?.value || 'Skills';
      const mode = document.getElementById('modalPreferredMode')?.value || 'Online (Google Meet)';
      const duration = document.getElementById('modalDuration')?.value || '1 Hour';
      const message = document.getElementById('modalMessage')?.value || 'Looking forward to our skill exchange session!';

      try {
        await apiFetch('/api/swaps', {
          method: 'POST',
          body: JSON.stringify({
            targetStudent,
            myOffer,
            learningSkill,
            venue: `${mode} (${duration})`,
            message
          })
        });

        const modalInstance = bootstrap.Modal.getInstance(modalEl);
        if (modalInstance) modalInstance.hide();

        showCustomToast(
          '🎉 Swap Proposal Saved!',
          `Your proposal to ${targetStudent} was saved to the Express backend. View it on your Dashboard.`
        );
        modalForm.reset();
      } catch (err) {
        showCustomToast('Error', err.message);
      }
    });
  }
}

/* ==========================================================================
   4. Student Profile Page (Loaded from Express API)
   ========================================================================== */
async function initStudentProfilePage() {
  const profileNameEl = document.getElementById('profileName');
  if (!profileNameEl) return;

  const urlParams = new URLSearchParams(window.location.search);
  const requestedStudent = urlParams.get('student');
  const lookupKey = requestedStudent ? requestedStudent.trim() : 'ahmad ali';

  let data;
  try {
    const res = await apiFetch(`/api/students/${encodeURIComponent(lookupKey)}`);
    data = res.student;
  } catch (err) {
    // Fallback to default Ahmad Ali profile if student name wasn't found
    try {
      const fallback = await apiFetch('/api/students/ahmad%20ali');
      data = fallback.student;
    } catch (innerErr) {
      showCustomToast('Profile Error', 'Unable to load student profile from server.');
      return;
    }
  }

  document.title = `${data.name} – Student Profile | SkillSwap`;
  profileNameEl.textContent = data.name;

  const avatarEl = document.getElementById('profileAvatar');
  if (avatarEl) {
    avatarEl.src = data.avatar;
    avatarEl.onerror = () => {
      avatarEl.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(data.name)}&size=120&background=2563eb&color=fff`;
    };
  }

  const roleBadge = document.getElementById('profileRoleBadge');
  if (roleBadge) roleBadge.innerHTML = `<i class="bi bi-patch-check-fill me-1"></i> ${escapeHtml(data.role)}`;

  const honorBadge = document.getElementById('profileHonorBadge');
  if (honorBadge) honorBadge.innerHTML = `<i class="bi bi-lightning-charge-fill me-1"></i> ${escapeHtml(data.badge)}`;

  const degreeLine = document.getElementById('profileDegreeLine');
  if (degreeLine) {
    degreeLine.innerHTML = `${escapeHtml(data.degree)} • ${escapeHtml(data.semester)} • Roll: <span id="profileRollNum" class="fw-semibold text-dark">${escapeHtml(data.roll)}</span>`;
  }

  const locEl = document.getElementById('profileLocation');
  if (locEl) locEl.innerHTML = `<i class="bi bi-geo-alt-fill text-danger me-1"></i> ${escapeHtml(data.location)}`;

  const sinceEl = document.getElementById('profileMemberSince');
  if (sinceEl) sinceEl.innerHTML = `<i class="bi bi-calendar-event me-1"></i> Member since ${escapeHtml(data.since)}`;

  const ratingEl = document.getElementById('profileRatingNum');
  if (ratingEl) ratingEl.textContent = data.rating;

  const swapsCountEl = document.getElementById('profileTotalSwaps');
  if (swapsCountEl) swapsCountEl.textContent = data.swapsCount;

  const summaryRatingEl = document.getElementById('profileReviewSummaryRating');
  if (summaryRatingEl) summaryRatingEl.textContent = `${data.rating} / 5.0`;

  const totalSwapsStat = document.getElementById('statTotalSwaps');
  if (totalSwapsStat) totalSwapsStat.textContent = data.swapsCount;

  const hoursTaughtStat = document.getElementById('statHoursTaught');
  if (hoursTaughtStat) hoursTaughtStat.textContent = data.hoursTaught;

  const sidebarTargetName = document.getElementById('profileSidebarTargetName');
  if (sidebarTargetName) sidebarTargetName.textContent = data.name.split(' ')[0];

  const proposeBtn = document.getElementById('profileProposeSwapBtn');
  const sidebarBtn = document.getElementById('profileSidebarSwapBtn');
  const firstTeachSkill = data.teach?.[0]?.name || 'Skill';

  const swapUrl = `swap-request.html?student=${encodeURIComponent(data.name)}&skill=${encodeURIComponent(firstTeachSkill)}`;
  if (proposeBtn) proposeBtn.setAttribute('href', swapUrl);
  if (sidebarBtn) sidebarBtn.setAttribute('href', swapUrl);

  const bioContainer = document.getElementById('profileBioText');
  if (bioContainer && data.bio) {
    bioContainer.innerHTML = data.bio.split('\n\n').map((p) => `<p class="mb-2 text-muted">${escapeHtml(p)}</p>`).join('');
  }

  const teachesContainer = document.getElementById('profileTeachesContainer');
  if (teachesContainer) {
    teachesContainer.innerHTML = (data.teach || []).map((item) => `
      <div class="mb-3">
        <div class="d-flex justify-content-between align-items-center small mb-1">
          <span class="fw-bold">${escapeHtml(item.name)}</span>
          <span class="text-primary fw-semibold">${escapeHtml(item.level)}</span>
        </div>
        <div class="skill-progress-bar">
          <div class="skill-progress-fill" style="width: ${Number(item.percent) || 85}%;"></div>
        </div>
        <small class="text-muted">${escapeHtml(item.desc)}</small>
      </div>
    `).join('');
  }

  const learnsContainer = document.getElementById('profileLearnsContainer');
  if (learnsContainer) {
    learnsContainer.innerHTML = (data.learn || []).map((item) => `
      <div class="col-md-6">
        <div class="p-3 border rounded-3 bg-light h-100">
          <div class="fw-bold text-dark mb-1">
            <i class="bi ${escapeHtml(item.icon)} me-1"></i> ${escapeHtml(item.title)}
          </div>
          <p class="small text-muted mb-0">${escapeHtml(item.desc)}</p>
        </div>
      </div>
    `).join('');
  }

  const scheduleList = document.getElementById('profileScheduleList');
  if (scheduleList) {
    scheduleList.innerHTML = (data.schedule || []).map((slot) => `
      <li class="list-group-item d-flex justify-content-between align-items-center px-0">
        <span class="fw-semibold">${escapeHtml(slot.days)}</span>
        <span class="badge bg-light text-dark border">${escapeHtml(slot.time)}</span>
      </li>
    `).join('');
  }

  renderProfileReviews(data.reviews);
  initLeaveReviewModal(data.name);
}

function renderProfileReviews(reviews) {
  const container = document.getElementById('profileReviewsContainer');
  if (!container) return;

  if (!reviews || reviews.length === 0) {
    container.innerHTML = `<p class="text-muted small">No reviews yet. Be the first to swap skills and leave feedback!</p>`;
    return;
  }

  container.innerHTML = reviews.map((rev, index) => {
    const stars = Array(Number(rev.rating) || 5).fill('<i class="bi bi-star-fill"></i>').join('');
    const isLast = index === reviews.length - 1;
    const highlightClass = rev.isNew ? 'bg-light p-3 rounded-3' : '';

    return `
      <div class="${isLast ? '' : 'border-bottom pb-3 mb-3'} ${highlightClass}">
        <div class="d-flex justify-content-between align-items-center mb-2">
          <div class="d-flex align-items-center gap-2">
            <img src="${escapeHtml(rev.avatar)}" alt="Student" class="rounded-circle" width="36" height="36"
                 onerror="this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(rev.name)}'">
            <div>
              <h6 class="mb-0 fw-bold small ${rev.isNew ? 'text-primary' : ''}">${escapeHtml(rev.name)}</h6>
              <span class="text-muted" style="font-size: 0.75rem;">Exchanged: ${escapeHtml(rev.exchange)}</span>
            </div>
          </div>
          <div class="text-warning small">${stars}</div>
        </div>
        <p class="text-muted small mb-0">"${escapeHtml(rev.text)}"</p>
        <span class="text-muted" style="font-size: 0.72rem;">${escapeHtml(rev.date)} • Verified Exchange</span>
      </div>
    `;
  }).join('');
}

function initLeaveReviewModal(targetStudentName) {
  const reviewTargetInput = document.getElementById('reviewTargetNameInput');
  if (reviewTargetInput) reviewTargetInput.value = targetStudentName;

  const reviewForm = document.getElementById('leaveReviewForm');
  if (!reviewForm) return;

  reviewForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const topic = document.getElementById('reviewTopicInput')?.value || 'Skill Exchange';
    const rating = parseInt(document.getElementById('reviewRatingScore')?.value || '5', 10);
    const comment = document.getElementById('reviewCommentText')?.value || 'Great peer exchange!';

    try {
      const res = await apiFetch(`/api/students/${encodeURIComponent(targetStudentName)}/reviews`, {
        method: 'POST',
        body: JSON.stringify({ topic, rating, comment })
      });

      // Reload student reviews cleanly from API
      const updated = await apiFetch(`/api/students/${encodeURIComponent(targetStudentName)}`);
      renderProfileReviews(updated.student.reviews);

      const ratingEl = document.getElementById('profileRatingNum');
      const summaryRatingEl = document.getElementById('profileReviewSummaryRating');
      if (ratingEl) ratingEl.textContent = res.updatedRating;
      if (summaryRatingEl) summaryRatingEl.textContent = `${res.updatedRating} / 5.0`;

      const modalEl = document.getElementById('leaveReviewModal');
      const modalInstance = bootstrap.Modal.getInstance(modalEl);
      if (modalInstance) modalInstance.hide();

      reviewForm.reset();
      showCustomToast('⭐ Review Saved!', `Your rating for ${targetStudentName} has been saved in the database.`);
    } catch (err) {
      showCustomToast('Error', err.message);
    }
  });
}

/* ==========================================================================
   5. Dedicated Swap Proposal Page (swap-request.html)
   ========================================================================== */
async function initSwapProposalForm() {
  const form = document.getElementById('detailedSwapForm');
  if (!form) return;

  // Set default date to tomorrow
  const dateInput = document.getElementById('proposalDate');
  if (dateInput) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    dateInput.value = tomorrow.toISOString().split('T')[0];
  }

  // Populate partner select dynamically from Express /api/students
  const partnerSelect = document.getElementById('proposalPartner');
  if (partnerSelect) {
    try {
      const data = await apiFetch('/api/students');
      const peers = (data.students || []).filter((s) => !s.isCurrentUser);
      if (peers.length > 0) {
        partnerSelect.innerHTML = `<option value="" disabled selected>Choose a verified student...</option>` +
          peers.map((p) => {
            const topSkill = p.teach?.[0]?.name || 'General Skills';
            return `<option value="${escapeHtml(p.name)}">${escapeHtml(p.name)} (${escapeHtml(p.degree)} • ${escapeHtml(topSkill)})</option>`;
          }).join('');
      }
    } catch (err) {
      console.warn('Keeping static partner options:', err.message);
    }
  }

  // Pre-fill from URL query parameters
  const urlParams = new URLSearchParams(window.location.search);
  const paramStudent = urlParams.get('student');
  const paramSkill = urlParams.get('skill');

  if (paramStudent && partnerSelect) {
    let matched = false;
    for (let i = 0; i < partnerSelect.options.length; i++) {
      if (partnerSelect.options[i].value.toLowerCase() === paramStudent.toLowerCase() ||
          partnerSelect.options[i].text.toLowerCase().includes(paramStudent.toLowerCase())) {
        partnerSelect.selectedIndex = i;
        matched = true;
        break;
      }
    }
    if (!matched) {
      const customOpt = new Option(`${paramStudent} (Selected Student)`, paramStudent, true, true);
      partnerSelect.add(customOpt);
    }
  }

  if (paramSkill) {
    const learnInput = document.getElementById('proposalSkillToLearn');
    if (learnInput) learnInput.value = paramSkill;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const targetStudent = document.getElementById('proposalPartner')?.value || 'Peer';
    const myOffer = document.getElementById('proposalSkillToTeach')?.value || 'Web Dev';
    const learningSkill = document.getElementById('proposalSkillToLearn')?.value || 'General Skill';
    const mode = document.getElementById('proposalMode')?.value || 'Campus Central Library';
    const time = document.getElementById('proposalTimeSlot')?.value || '5:00 PM';
    const date = document.getElementById('proposalDate')?.value || 'Next Week';
    const message = document.getElementById('proposalNotes')?.value || 'Looking forward to our skill exchange session!';

    try {
      await apiFetch('/api/swaps', {
        method: 'POST',
        body: JSON.stringify({
          targetStudent,
          myOffer,
          learningSkill,
          venue: `${mode} (${time})`,
          date,
          message
        })
      });

      showCustomToast('🚀 Swap Proposal Dispatched!', `Proposal saved for ${targetStudent}. Redirecting to your dashboard...`);
      setTimeout(() => {
        window.location.href = 'dashboard.html';
      }, 1100);
    } catch (err) {
      showCustomToast('Submission Failed', err.message);
    }
  });
}

/* ==========================================================================
   6. Dashboard Engine (Backed by Express REST APIs)
   ========================================================================== */
async function initDashboardEngine() {
  const incomingList = document.getElementById('incomingRequestsList');
  if (!incomingList) return; // Not on dashboard.html

  await refreshDashboardData();

  // Add New Skill Modal Form
  const addSkillForm = document.getElementById('addSkillForm');
  if (addSkillForm) {
    addSkillForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const type = document.querySelector('input[name="skillTypeRadio"]:checked')?.value || 'teach';
      const name = document.getElementById('newSkillName')?.value.trim();
      const category = document.getElementById('newSkillCategory')?.value || 'programming';
      const level = document.getElementById('newSkillLevel')?.value || 'Intermediate';
      const description = document.getElementById('newSkillDesc')?.value.trim() || '';

      if (!name) return;

      try {
        await apiFetch('/api/skills', {
          method: 'POST',
          body: JSON.stringify({ name, type, category, level, description })
        });

        await refreshDashboardSkills();

        const modalEl = document.getElementById('addSkillModal');
        const modalInstance = bootstrap.Modal.getInstance(modalEl);
        if (modalInstance) modalInstance.hide();

        addSkillForm.reset();
        showCustomToast('🌟 Skill Listed!', `Added "${name} (${level})" to your active skill catalog.`);
      } catch (err) {
        showCustomToast('Error Adding Skill', err.message);
      }
    });
  }

  // Logout button handler
  const logoutBtn = document.getElementById('btnLogout');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async (e) => {
      e.preventDefault();
      try {
        await apiFetch('/api/auth/logout', { method: 'POST' });
      } catch (_) {}
      window.location.href = 'login.html';
    });
  }
}

async function refreshDashboardData() {
  try {
    const [swapsData, skillsData] = await Promise.all([
      apiFetch('/api/swaps'),
      apiFetch('/api/skills')
    ]);

    renderDashboardStats(swapsData.stats);
    renderIncomingRequests(swapsData.incomingRequests || []);
    renderOutgoingProposals(swapsData.outgoingProposals || []);
    renderScheduledSessions(swapsData.scheduledSessions || []);
    renderUserSkills(skillsData.skills || []);
  } catch (err) {
    showCustomToast('Connection Issue', `Could not load dashboard data: ${err.message}`);
  }
}

async function refreshDashboardSkills() {
  const skillsData = await apiFetch('/api/skills');
  renderUserSkills(skillsData.skills || []);
}

function renderDashboardStats(stats) {
  if (!stats) return;
  const activeEl = document.getElementById('statActiveSwaps');
  const pendingEl = document.getElementById('incomingCountBadge');
  const pendingTabBadge = document.querySelector('#incoming-tab .badge');
  const hoursEl = document.getElementById('statHoursExchanged');
  const ratingEl = document.getElementById('statCommunityRating');

  if (activeEl) activeEl.textContent = stats.activeSwaps;
  if (pendingEl) pendingEl.textContent = `${stats.pendingIncoming} New`;
  if (pendingTabBadge) pendingTabBadge.textContent = stats.pendingIncoming;
  if (hoursEl) hoursEl.textContent = `${stats.hoursExchanged} hrs`;
  if (ratingEl) ratingEl.textContent = stats.rating;
}

function renderIncomingRequests(requests) {
  const container = document.getElementById('incomingRequestsList');
  if (!container) return;

  if (requests.length === 0) {
    container.innerHTML = `
      <div class="request-card text-center py-4">
        <p class="text-muted mb-2">No pending incoming swap requests right now.</p>
        <a href="explore.html" class="btn btn-sm btn-primary-custom">Explore Peers</a>
      </div>
    `;
    return;
  }

  container.innerHTML = requests.map((req) => {
    const isAccepted = req.status === 'Accepted';
    const statusBadge = isAccepted
      ? `<span class="badge badge-status-completed">Accepted</span>`
      : `<span class="badge badge-status-pending">${escapeHtml(req.status)}</span>`;

    const actionButtons = isAccepted
      ? `<button class="btn btn-sm btn-secondary" disabled><i class="bi bi-check2-circle"></i> Accepted</button>`
      : `<button class="btn btn-sm btn-success-custom" onclick="acceptIncomingSwap('${escapeHtml(req.id)}', '${escapeHtml(req.fromName)}')">
           <i class="bi bi-check-lg"></i> Accept Swap
         </button>
         <button class="btn btn-sm btn-outline-danger" onclick="declineIncomingSwap('${escapeHtml(req.id)}')">
           <i class="bi bi-x-lg"></i> Decline
         </button>`;

    return `
      <div class="request-card">
        <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
          <div class="d-flex align-items-start gap-3">
            <img src="${escapeHtml(req.fromAvatar)}" alt="${escapeHtml(req.fromName)}" class="student-avatar"
                 onerror="this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(req.fromName)}&background=10b981&color=fff'">
            <div>
              <div class="d-flex flex-wrap align-items-center gap-2 mb-1">
                <h6 class="mb-0 fw-bold request-student-name">${escapeHtml(req.fromName)}</h6>
                <span class="badge bg-info-subtle text-info small">${escapeHtml(req.fromDept)}</span>
                ${statusBadge}
              </div>
              <p class="text-muted small mb-1">
                Offers to teach you: <span class="badge-teach">${escapeHtml(req.teachSkill)}</span> •
                Wants to learn from you: <span class="badge-learn">${escapeHtml(req.learnSkill)}</span>
              </p>
              <p class="text-dark small mb-1 fst-italic">"${escapeHtml(req.message)}"</p>
              <div class="d-flex flex-wrap gap-3 small text-muted">
                <span><i class="bi bi-geo-alt"></i> ${escapeHtml(req.venue)}</span>
                <span><i class="bi bi-clock"></i> ${escapeHtml(req.timeSlot)}</span>
              </div>
            </div>
          </div>

          <div class="d-flex flex-row flex-md-column gap-2 text-end">
            ${actionButtons}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function renderOutgoingProposals(proposals) {
  const container = document.getElementById('dynamicOutgoingList');
  if (!container) return;

  if (proposals.length === 0) {
    container.innerHTML = `
      <div class="request-card text-center py-4">
        <p class="text-muted mb-2">You haven't sent any swap proposals yet.</p>
        <a href="swap-request.html" class="btn btn-sm btn-primary-custom">Send Your First Proposal</a>
      </div>
    `;
    return;
  }

  container.innerHTML = proposals.map((item) => {
    const isAccepted = item.status === 'Accepted';
    const statusClass = isAccepted ? 'badge-status-completed' : 'badge-status-pending';

    const avatarHtml = item.targetAvatar
      ? `<img src="${escapeHtml(item.targetAvatar)}" alt="${escapeHtml(item.targetStudent)}" class="student-avatar"
              onerror="this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(item.targetStudent)}&background=2563eb&color=fff'">`
      : `<div class="category-icon-box bg-primary-subtle text-primary mb-0" style="width: 48px; height: 48px; font-size: 1.25rem;">
           <i class="bi bi-arrow-left-right"></i>
         </div>`;

    const rightControls = isAccepted
      ? `<span class="badge bg-success-subtle text-success border border-success-subtle px-3 py-1">Session Confirmed</span>`
      : `<span class="text-muted small d-block mb-1">${escapeHtml(item.date)}</span>
         <button class="btn btn-sm btn-outline-danger" onclick="withdrawOutgoingProposal('${escapeHtml(item.id)}')">
           <i class="bi bi-trash3"></i> Withdraw
         </button>`;

    return `
      <div class="request-card">
        <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
          <div class="d-flex align-items-center gap-3">
            ${avatarHtml}
            <div>
              <div class="d-flex flex-wrap align-items-center gap-2 mb-1">
                <h6 class="mb-0 fw-bold">${escapeHtml(item.targetStudent)}</h6>
                <span class="badge ${statusClass}">${escapeHtml(item.status)}</span>
                ${item.isNew ? '<span class="badge bg-light text-muted border small">New Proposal</span>' : ''}
              </div>
              <p class="text-muted small mb-0">
                You offer: <span class="fw-semibold text-primary">${escapeHtml(item.myOffer)}</span> •
                To learn: <span class="fw-semibold text-success">${escapeHtml(item.learningSkill)}</span>
              </p>
              <p class="text-muted small fst-italic mb-0 mt-1">"${escapeHtml(item.message)}"</p>
            </div>
          </div>
          <div class="text-md-end">
            ${rightControls}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function renderScheduledSessions(sessions) {
  const container = document.getElementById('scheduledSessionsList');
  const badge = document.getElementById('sessionsConfirmedBadge');
  const tabBadge = document.querySelector('#sessions-tab .badge');

  if (badge) badge.textContent = `${sessions.length} Confirmed`;
  if (tabBadge) tabBadge.textContent = sessions.length;

  if (!container) return;

  if (sessions.length === 0) {
    container.innerHTML = `<div class="request-card text-center py-4 text-muted">No upcoming scheduled sessions yet.</div>`;
    return;
  }

  container.innerHTML = sessions.map((ses) => {
    const borderColor = ses.badgeType === 'success' ? 'border-success' : 'border-primary';
    const badgeColor = ses.badgeType === 'success' ? 'bg-success' : 'bg-primary';
    const actionBtn = ses.isOnline
      ? `<button class="btn btn-sm btn-primary-custom" onclick="showCustomToast('Opening Meeting Room', 'Launching Google Meet session with ${escapeHtml(ses.partner)}...')">
           <i class="bi bi-camera-video"></i> Join Room
         </button>`
      : `<button class="btn btn-sm btn-outline-primary" onclick="showCustomToast('Calendar Link', 'Session reminder synced to your device calendar.')">
           <i class="bi bi-calendar-plus"></i> Add to Cal
         </button>
         <button class="btn btn-sm btn-primary-custom" onclick="showCustomToast('Session Details', 'Location: ${escapeHtml(ses.location)}. Partner: ${escapeHtml(ses.partner)}.')">
           View Details
         </button>`;

    return `
      <div class="request-card border-start ${borderColor} border-4">
        <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
          <div>
            <div class="d-flex align-items-center gap-2 mb-1">
              <span class="badge ${badgeColor} text-white">${escapeHtml(ses.badgeText)}</span>
              <h6 class="mb-0 fw-bold">${escapeHtml(ses.title)}</h6>
            </div>
            <p class="text-muted small mb-1">
              Exchange Partner: <strong>${escapeHtml(ses.partner)}</strong> • Duration: <strong>${escapeHtml(ses.duration)}</strong>
            </p>
            <div class="d-flex flex-wrap gap-3 small text-muted">
              <span><i class="bi bi-clock-fill text-primary"></i> ${escapeHtml(ses.time)}</span>
              <span><i class="bi ${ses.isOnline ? 'bi-camera-video-fill text-primary' : 'bi-geo-alt-fill text-danger'}"></i> ${escapeHtml(ses.location)}</span>
            </div>
          </div>

          <div class="d-flex gap-2">
            ${actionBtn}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function renderUserSkills(skills) {
  const container = document.getElementById('userSkillsContainer');
  if (!container) return;

  if (skills.length === 0) {
    container.innerHTML = `<div class="col-12"><div class="p-4 bg-white border rounded-3 text-center text-muted">No skills listed yet. Click "Add New Skill" above!</div></div>`;
    return;
  }

  container.innerHTML = skills.map((skill) => {
    const typeClass = skill.type === 'Teaching'
      ? 'bg-primary-subtle text-primary'
      : 'bg-warning-subtle text-warning';
    const swapLabel = skill.swapsCount > 0 ? `${skill.swapsCount} swaps completed` : 'Ready for peer swap';

    return `
      <div class="col-md-6">
        <div class="p-3 border rounded-3 bg-white h-100 shadow-sm position-relative">
          <div class="d-flex justify-content-between align-items-start mb-2">
            <div class="d-flex align-items-center gap-2">
              <div class="category-icon-box ${escapeHtml(skill.iconBg || 'bg-primary-subtle text-primary')} mb-0" style="width: 40px; height: 40px; font-size: 1.1rem;">
                <i class="bi ${escapeHtml(skill.icon || 'bi-award')}"></i>
              </div>
              <div>
                <h6 class="fw-bold mb-0">${escapeHtml(skill.name)}</h6>
                <span class="badge ${typeClass} border">${escapeHtml(skill.type)}</span>
              </div>
            </div>
            <span class="badge bg-success-subtle text-success">${escapeHtml(skill.level)}</span>
          </div>
          <p class="small text-muted mb-2">${escapeHtml(skill.description)}</p>
          <div class="d-flex justify-content-between align-items-center pt-2 border-top small text-muted">
            <span>${escapeHtml(swapLabel)}</span>
            <button class="btn btn-sm btn-link text-danger p-0" onclick="removeUserSkill('${escapeHtml(skill.id)}')">Remove</button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// Global action handlers called by dynamically rendered dashboard buttons
window.acceptIncomingSwap = async function(id, name) {
  try {
    await apiFetch(`/api/swaps/incoming/${encodeURIComponent(id)}/accept`, { method: 'PATCH' });
    await refreshDashboardData();
    showCustomToast('✅ Swap Accepted!', `You and ${name} are now connected. Session added to Scheduled Sessions.`);
  } catch (err) {
    showCustomToast('Error', err.message);
  }
};

window.declineIncomingSwap = async function(id) {
  try {
    await apiFetch(`/api/swaps/incoming/${encodeURIComponent(id)}`, { method: 'DELETE' });
    await refreshDashboardData();
    showCustomToast('Request Declined', 'The swap request was politely removed.');
  } catch (err) {
    showCustomToast('Error', err.message);
  }
};

window.withdrawOutgoingProposal = async function(id) {
  try {
    await apiFetch(`/api/swaps/outgoing/${encodeURIComponent(id)}`, { method: 'DELETE' });
    await refreshDashboardData();
    showCustomToast('Proposal Withdrawn', 'Your outgoing swap request was cancelled.');
  } catch (err) {
    showCustomToast('Error', err.message);
  }
};

window.removeUserSkill = async function(id) {
  try {
    await apiFetch(`/api/skills/${encodeURIComponent(id)}`, { method: 'DELETE' });
    await refreshDashboardSkills();
    showCustomToast('Skill Removed', 'Skill unlisted from your public catalog.');
  } catch (err) {
    showCustomToast('Error', err.message);
  }
};

/* ==========================================================================
   7. Authentication Form Helpers (Backed by /api/auth/*)
   ========================================================================== */
function initAuthHelpers() {
  const btnDemoLogin = document.getElementById('btnDemoLogin');
  if (btnDemoLogin) {
    btnDemoLogin.addEventListener('click', () => {
      const email = document.getElementById('loginEmail');
      const pass = document.getElementById('loginPassword');
      if (email) email.value = 'ahmad.ali@university.edu';
      if (pass) pass.value = 'Student@2026';
      showCustomToast('🔑 Credentials Auto-Filled', 'Click "Log In to SkillSwap" to test Express authentication.');
    });
  }

  const btnDemoRegister = document.getElementById('btnDemoRegister');
  if (btnDemoRegister) {
    btnDemoRegister.addEventListener('click', () => {
      const name = document.getElementById('regFullName');
      const email = document.getElementById('regEmail');
      const college = document.getElementById('regCollege');
      const major = document.getElementById('regMajor');
      const teach = document.getElementById('regTeach');
      const learn = document.getElementById('regLearn');
      const pass = document.getElementById('regPassword');
      const confirmPass = document.getElementById('regConfirmPassword');

      if (name) name.value = 'Ahmad Ali';
      if (email) email.value = 'ahmad.ali@university.edu';
      if (college) college.value = 'State Institute of Engineering & Technology';
      if (major) major.value = 'Computer Science • 5th Sem';
      if (teach) teach.value = 'HTML5, CSS3 & Bootstrap 5';
      if (learn) learn.value = 'Python for Machine Learning';
      if (pass) pass.value = 'Student@2026';
      if (confirmPass) confirmPass.value = 'Student@2026';

      showCustomToast('📝 Sample Data Filled', 'Click "Complete Registration" to submit to the Node.js server.');
    });
  }

  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('loginEmail')?.value.trim();
      const password = document.getElementById('loginPassword')?.value;

      try {
        const res = await apiFetch('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password })
        });
        showCustomToast('🎉 Logged in Successfully!', `Welcome back, ${res.user.name}! Redirecting to dashboard...`);
        setTimeout(() => {
          window.location.href = 'dashboard.html';
        }, 900);
      } catch (err) {
        showCustomToast('Login Failed', err.message);
      }
    });
  }

  const registerForm = document.getElementById('registerForm');
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fullName = document.getElementById('regFullName')?.value.trim();
      const email = document.getElementById('regEmail')?.value.trim();
      const college = document.getElementById('regCollege')?.value.trim();
      const major = document.getElementById('regMajor')?.value;
      const teachSkill = document.getElementById('regTeach')?.value.trim();
      const learnSkill = document.getElementById('regLearn')?.value.trim();
      const password = document.getElementById('regPassword')?.value;
      const confirmPassword = document.getElementById('regConfirmPassword')?.value;

      if (password !== confirmPassword) {
        showCustomToast('Password Mismatch', 'Passwords do not match. Please verify and try again.');
        return;
      }

      try {
        const res = await apiFetch('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({
            fullName,
            email,
            college,
            major,
            teachSkill,
            learnSkill,
            password,
            confirmPassword
          })
        });

        showCustomToast('🎓 Account Created!', `Welcome, ${res.user.name}! Redirecting to your dashboard...`);
        setTimeout(() => {
          window.location.href = 'dashboard.html';
        }, 1000);
      } catch (err) {
        showCustomToast('Registration Error', err.message);
      }
    });
  }
}

/* ==========================================================================
   8. Global Reusable Bootstrap Toast Notification
   ========================================================================== */
function showCustomToast(title, message) {
  let toastContainer = document.querySelector('.toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container position-fixed bottom-0 end-0 p-3';
    document.body.appendChild(toastContainer);
  }

  const toastId = 'toast-' + Date.now();
  const toastHtml = `
    <div id="${toastId}" class="toast custom-toast border-0 shadow-lg" role="alert" aria-live="assertive" aria-atomic="true">
      <div class="toast-header bg-dark text-white border-0 py-2">
        <i class="bi bi-mortarboard-fill text-warning me-2"></i>
        <strong class="me-auto text-white">${escapeHtml(title)}</strong>
        <small class="text-white-50">Just now</small>
        <button type="button" class="btn-close btn-close-white ms-2" data-bs-dismiss="toast" aria-label="Close"></button>
      </div>
      <div class="toast-body bg-white text-dark py-3">
        ${escapeHtml(message)}
      </div>
    </div>
  `;

  toastContainer.insertAdjacentHTML('beforeend', toastHtml);
  const toastEl = document.getElementById(toastId);
  if (toastEl) {
    const bsToast = new bootstrap.Toast(toastEl, { delay: 4500 });
    bsToast.show();
    toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
  }
}
