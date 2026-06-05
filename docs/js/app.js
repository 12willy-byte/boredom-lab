// ==========================================
// 无聊实验室 — Application Logic v2.0
// ==========================================

(function () {
  'use strict';

  // GitHub Release download base URL
  var RELEASE_BASE = 'https://github.com/12willy-byte/boredom-lab/releases/download/v1.0.0/';

  // --- State ---
  var state = {
    filterType: 'all',
    filterCategory: '全部',
    searchQuery: '',
    boredomLevel: 50,
    selectedExperience: null,
    isPicking: false,
  };

  // --- DOM References ---
  var dom = {};

  function cacheDom() {
    dom.grid = document.getElementById('experience-grid');
    dom.typeFilters = document.getElementById('type-filters');
    dom.categoryFilters = document.getElementById('category-filters');
    dom.searchInput = document.getElementById('search-input');
    dom.resultCount = document.getElementById('result-count');
    dom.noResults = document.getElementById('no-results');
    dom.modal = document.getElementById('modal');
    dom.modalIcon = document.getElementById('modal-icon');
    dom.modalName = document.getElementById('modal-name');
    dom.modalDesc = document.getElementById('modal-desc');
    dom.modalTypeBadge = document.getElementById('modal-type-badge');
    dom.modalCatBadge = document.getElementById('modal-cat-badge');
    dom.modalId = document.getElementById('modal-id');
    dom.modalLabNote = document.getElementById('modal-lab-note');
    dom.modalDlBtn = document.getElementById('modal-dl-btn');
    dom.modalDlInfo = document.getElementById('modal-dl-info');
    dom.modalClose = document.getElementById('modal-close');
    dom.btnRandom = document.getElementById('btn-random');
    dom.pickerDisplay = document.getElementById('picker-display');
    dom.pickerResult = document.getElementById('picker-result');
    dom.pickerResultName = document.getElementById('picker-result-name');
    dom.pickerResultDesc = document.getElementById('picker-result-desc');
    dom.pickerResultDl = document.getElementById('picker-result-dl');
    dom.backToTop = document.getElementById('back-to-top');
    dom.boredomAlert = document.getElementById('boredom-alert');
    dom.navBoredomSlider = document.getElementById('nav-boredom-slider');
    dom.navBoredomLabel = document.getElementById('nav-boredom-label');
    dom.gaugeNeedle = document.getElementById('gauge-needle-hero');
    // Wishing pool
    dom.wishForm = document.getElementById('wish-form');
    dom.wishName = document.getElementById('wish-name');
    dom.wishContent = document.getElementById('wish-content');
    dom.wishList = document.getElementById('wish-list');
    dom.wishingFallback = document.getElementById('wishing-fallback');
    dom.giscusContainer = document.getElementById('giscus-container');
  }

  // --- Filtering ---
  function getFilteredExperiences() {
    var result = experiences;

    if (state.filterType === 'app') {
      result = appExperiences;
    } else if (state.filterType === 'game') {
      result = gameExperiences;
    }

    if (state.filterCategory !== '全部') {
      result = result.filter(function (e) {
        return e.category === state.filterCategory;
      });
    }

    if (state.searchQuery.trim()) {
      var q = state.searchQuery.trim().toLowerCase();
      result = result.filter(function (e) {
        return e.name.indexOf(q) !== -1 || e.description.indexOf(q) !== -1;
      });
    }

    return result;
  }

  // --- Card Rendering ---
  function handleCardDownload(e, exp) {
    e.stopPropagation();
    var apkPath = RELEASE_BASE + exp.apkFile;
    var link = document.createElement('a');
    link.href = apkPath;
    link.download = exp.apkFile;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Flash feedback
    var icon = e.currentTarget;
    icon.textContent = '✅';
    setTimeout(function () {
      icon.textContent = '📥';
    }, 1000);
  }

  function createCard(exp, index) {
    var card = document.createElement('article');
    card.className = 'exp-card';
    card.setAttribute('data-type', exp.type);
    card.setAttribute('data-category', exp.category);
    card.setAttribute('data-id', exp.id);
    card.style.animationDelay = (index * 0.015) + 's';

    var badgeLabel = exp.type === 'game' ? '玩' : '观';
    var badgeClass = 'exp-badge ' + exp.type;

    card.innerHTML =
      '<span class="exp-dl-icon" title="下载 ' + exp.name + ' APK">📥</span>' +
      '<span class="exp-icon">' + exp.icon + '</span>' +
      '<span class="exp-name">' + exp.name + '</span>' +
      '<span class="' + badgeClass + '">' + badgeLabel + '</span>';

    // Card click → open modal
    card.addEventListener('click', function () {
      openModal(exp.id);
    });

    // Download icon click → direct download
    var dlIcon = card.querySelector('.exp-dl-icon');
    dlIcon.addEventListener('click', function (e) {
      handleCardDownload(e, exp);
    });

    return card;
  }

  function renderGrid() {
    var filtered = getFilteredExperiences();
    dom.grid.innerHTML = '';

    if (filtered.length === 0) {
      dom.noResults.classList.remove('hidden');
    } else {
      dom.noResults.classList.add('hidden');
      filtered.forEach(function (exp, i) {
        dom.grid.appendChild(createCard(exp, i));
      });
    }

    dom.resultCount.textContent = filtered.length + ' 个体验';
  }

  // --- Filter Controls ---
  function renderCategoryFilters() {
    dom.categoryFilters.innerHTML = '';
    categories.forEach(function (cat) {
      var btn = document.createElement('button');
      btn.className = 'filter-pill';
      if (cat === state.filterCategory) {
        btn.classList.add('active');
      }
      btn.textContent = cat;
      btn.addEventListener('click', function () {
        state.filterCategory = cat;
        updateFilterUI();
        renderGrid();
      });
      dom.categoryFilters.appendChild(btn);
    });
  }

  function updateFilterUI() {
    var typePills = dom.typeFilters.querySelectorAll('.filter-pill');
    typePills.forEach(function (pill) {
      pill.classList.remove('active');
      if (pill.getAttribute('data-type') === state.filterType) {
        pill.classList.add('active');
      }
    });

    var catPills = dom.categoryFilters.querySelectorAll('.filter-pill');
    catPills.forEach(function (pill) {
      pill.classList.remove('active');
      if (pill.textContent === state.filterCategory) {
        pill.classList.add('active');
      }
    });
  }

  function bindFilterEvents() {
    dom.typeFilters.addEventListener('click', function (e) {
      var pill = e.target.closest('.filter-pill');
      if (!pill) return;
      var type = pill.getAttribute('data-type');
      state.filterType = type;
      updateFilterUI();
      renderGrid();
    });

    var searchTimeout;
    dom.searchInput.addEventListener('input', function () {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(function () {
        state.searchQuery = dom.searchInput.value;
        renderGrid();
      }, 150);
    });
  }

  // --- Modal ---
  function openModal(id) {
    var exp = experiences.find(function (e) { return e.id === id; });
    if (!exp) return;

    state.selectedExperience = exp;

    dom.modalIcon.textContent = exp.icon;
    dom.modalName.textContent = exp.name;
    dom.modalDesc.textContent = exp.description;

    var typeLabel = exp.type === 'game' ? '🔴 玩耍型' : '🔵 观察型';
    dom.modalTypeBadge.textContent = typeLabel;
    dom.modalTypeBadge.className = 'modal-badge type-badge ' + exp.type;
    dom.modalCatBadge.textContent = '📂 ' + exp.category;
    dom.modalId.textContent = '实验编号 #' + String(exp.id).padStart(3, '0');

    var note = labNotes[Math.floor(Math.random() * labNotes.length)];
    dom.modalLabNote.textContent = note;

    // Set up download button
    var apkPath = RELEASE_BASE + exp.apkFile;
    dom.modalDlBtn.href = apkPath;
    dom.modalDlBtn.setAttribute('download', exp.apkFile);
    dom.modalDlInfo.textContent = exp.apkFile + ' · ' + exp.apkSize;

    dom.modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    dom.modal.classList.add('hidden');
    document.body.style.overflow = '';
    state.selectedExperience = null;
  }

  function bindModalEvents() {
    dom.modalClose.addEventListener('click', closeModal);
    dom.modal.addEventListener('click', function (e) {
      if (e.target === dom.modal) {
        closeModal();
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !dom.modal.classList.contains('hidden')) {
        closeModal();
      }
    });
  }

  // --- Random Picker ---
  function randomPick() {
    if (state.isPicking) return;
    state.isPicking = true;
    dom.btnRandom.disabled = true;

    var target = experiences[Math.floor(Math.random() * experiences.length)];
    var current = 0;
    var totalFrames = 35;
    var frame = 0;

    dom.pickerResult.classList.add('hidden');
    dom.pickerDisplay.classList.add('spinning');

    function tick() {
      var exp = experiences[current % experiences.length];
      dom.pickerDisplay.innerHTML = '<span style="font-size:64px">' + exp.icon + '</span>';
      current++;
      frame++;

      var speed;
      if (frame < totalFrames * 0.6) {
        speed = 40;
      } else {
        speed = 40 + Math.pow((frame - totalFrames * 0.6) / (totalFrames * 0.4), 2) * 200;
      }

      if (frame >= totalFrames) {
        dom.pickerDisplay.classList.remove('spinning');
        dom.pickerDisplay.innerHTML = '<span style="font-size:64px">' + target.icon + '</span>';

        dom.pickerResultName.textContent = target.name;
        dom.pickerResultDesc.textContent = target.description;
        dom.pickerResult.classList.remove('hidden');

        // Set up download link
        var apkPath = RELEASE_BASE + target.apkFile;
        dom.pickerResultDl.href = apkPath;
        dom.pickerResultDl.setAttribute('download', target.apkFile);
        dom.pickerResultDl.style.display = 'inline-block';

        spawnConfetti();

        state.isPicking = false;
        dom.btnRandom.disabled = false;
        return;
      }

      setTimeout(tick, speed);
    }

    tick();
  }

  // --- Confetti ---
  function spawnConfetti() {
    var colors = ['#6c63ff', '#ff6584', '#4ecdc4', '#ffd700', '#ff4757', '#7bed9f', '#70a1ff'];
    var count = 40;

    for (var i = 0; i < count; i++) {
      var piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left = Math.random() * 100 + '%';
      piece.style.top = -(Math.random() * 30 + 10) + 'px';
      piece.style.background = colors[Math.floor(Math.random() * colors.length)];
      piece.style.width = (Math.random() * 10 + 6) + 'px';
      piece.style.height = (Math.random() * 10 + 6) + 'px';
      piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
      piece.style.animationDuration = (Math.random() * 1.5 + 1) + 's';
      piece.style.animationDelay = Math.random() * 0.4 + 's';

      document.body.appendChild(piece);

      setTimeout(function () {
        if (piece.parentNode) {
          piece.parentNode.removeChild(piece);
        }
      }, 2500);
    }
  }

  // --- Boredom Meter ---
  function updateBoredomMeter(level) {
    state.boredomLevel = level;
    var angle = (level / 100) * 180;

    if (dom.gaugeNeedle) {
      dom.gaugeNeedle.style.transform = 'translateX(-50%) rotate(' + angle + 'deg)';
    }

    if (dom.navBoredomSlider) {
      dom.navBoredomSlider.value = level;
    }
    if (dom.navBoredomLabel) {
      dom.navBoredomLabel.textContent = level + '%';
    }

    if (level >= 85) {
      showBoredomAlert();
    } else if (level < 70) {
      hideBoredomAlert();
    }
  }

  function showBoredomAlert() {
    dom.boredomAlert.classList.remove('hidden');
    setTimeout(function () {
      dom.boredomAlert.classList.add('hidden');
    }, 4000);
  }

  function hideBoredomAlert() {
    dom.boredomAlert.classList.add('hidden');
  }

  function bindBoredomEvents() {
    if (dom.navBoredomSlider) {
      dom.navBoredomSlider.addEventListener('input', function () {
        updateBoredomMeter(parseInt(this.value));
      });
    }
  }

  // --- Wishing Pool (Local Fallback) ---
  var WISHES_KEY = 'boredom-lab-wishes';

  function getWishes() {
    try {
      return JSON.parse(localStorage.getItem(WISHES_KEY)) || [];
    } catch (e) {
      return [];
    }
  }

  function saveWishes(wishes) {
    try {
      localStorage.setItem(WISHES_KEY, JSON.stringify(wishes));
    } catch (e) {
      // Storage full
    }
  }

  function renderWishes() {
    if (!dom.wishList) return;
    var wishes = getWishes();

    if (wishes.length === 0) {
      dom.wishList.innerHTML = '<p class="wish-empty">🪄 还没有人许愿，来做第一个许愿者吧！</p>';
      return;
    }

    dom.wishList.innerHTML = '';
    wishes.sort(function (a, b) { return b.likes - a.likes || b.time - a.time; });

    wishes.forEach(function (wish, index) {
      var item = document.createElement('div');
      item.className = 'wish-item';
      item.style.animationDelay = (index * 0.05) + 's';

      var date = new Date(wish.time);
      var timeStr = date.getFullYear() + '-' +
        String(date.getMonth() + 1).padStart(2, '0') + '-' +
        String(date.getDate()).padStart(2, '0') + ' ' +
        String(date.getHours()).padStart(2, '0') + ':' +
        String(date.getMinutes()).padStart(2, '0');

      item.innerHTML =
        '<div class="wish-item-header">' +
          '<span class="wish-item-name">' + escapeHtml(wish.name) + '</span>' +
          '<span class="wish-item-time">' + timeStr + '</span>' +
        '</div>' +
        '<div class="wish-item-content">' + escapeHtml(wish.content) + '</div>' +
        '<div class="wish-item-actions">' +
          '<button class="wish-like-btn' + (wish.liked ? ' liked' : '') + '" data-idx="' + index + '">👍 ' + wish.likes + '</button>' +
        '</div>';

      dom.wishList.appendChild(item);
    });

    // Bind like buttons
    dom.wishList.querySelectorAll('.wish-like-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = parseInt(btn.getAttribute('data-idx'));
        var wishes = getWishes();
        var sorted = wishes.sort(function (a, b) { return b.likes - a.likes || b.time - a.time; });
        var target = sorted[idx];
        if (target) {
          if (target.liked) {
            target.likes--;
            target.liked = false;
          } else {
            target.likes++;
            target.liked = true;
          }
          saveWishes(wishes);
          renderWishes();
        }
      });
    });
  }

  function escapeHtml(str) {
    var div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function bindWishingPool() {
    if (!dom.wishForm) return;

    dom.wishForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = dom.wishName.value.trim();
      var content = dom.wishContent.value.trim();

      if (!name || !content) return;

      var wishes = getWishes();
      wishes.push({
        name: name,
        content: content,
        time: Date.now(),
        likes: 0,
        liked: false,
      });
      saveWishes(wishes);

      dom.wishName.value = '';
      dom.wishContent.value = '';
      renderWishes();

      // Mini celebration
      var btn = dom.wishForm.querySelector('button');
      var origText = btn.textContent;
      btn.textContent = '✅ 许愿成功！';
      btn.style.background = 'var(--accent-app)';
      btn.style.borderColor = 'var(--accent-app)';
      setTimeout(function () {
        btn.textContent = origText;
        btn.style.background = '';
        btn.style.borderColor = '';
      }, 2000);
    });
  }

  // --- Back to Top ---
  function bindScrollEvents() {
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (!ticking) {
        requestAnimationFrame(function () {
          if (window.scrollY > 400) {
            dom.backToTop.classList.add('visible');
          } else {
            dom.backToTop.classList.remove('visible');
          }
          ticking = false;
        });
        ticking = true;
      }
    });

    dom.backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // --- Background Particles ---
  function initParticles() {
    var canvas = document.getElementById('particles-canvas');
    if (!canvas) return;

    var ctx = canvas.getContext('2d');
    var particles = [];
    var maxParticles = 40;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = document.documentElement.scrollHeight;
    }

    function createParticle() {
      return {
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2 + 0.5,
        speedX: (Math.random() - 0.5) * 0.3,
        speedY: (Math.random() - 0.5) * 0.3,
        opacity: Math.random() * 0.3 + 0.1,
      };
    }

    for (var i = 0; i < maxParticles; i++) {
      particles.push(createParticle());
    }

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach(function (p) {
        p.x += p.speedX;
        p.y += p.speedY;

        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(108, 99, 255, ' + p.opacity + ')';
        ctx.fill();
      });

      for (var i = 0; i < particles.length; i++) {
        for (var j = i + 1; j < particles.length; j++) {
          var dx = particles[i].x - particles[j].x;
          var dy = particles[i].y - particles[j].y;
          var dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 150) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = 'rgba(108, 99, 255, ' + (0.06 * (1 - dist / 150)) + ')';
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(animate);
    }

    window.addEventListener('resize', resize);
    resize();
    animate();
  }

  // --- Giscus Fallback Detection ---
  function checkGiscus() {
    // If after 5 seconds the giscus iframe hasn't loaded, show fallback
    setTimeout(function () {
      var giscusFrame = document.querySelector('#giscus-container iframe');
      if (!giscusFrame && dom.wishingFallback) {
        dom.wishingFallback.style.display = 'block';
      }
    }, 5000);

    // Always show fallback initially (giscus will override if configured)
    if (dom.wishingFallback) {
      dom.wishingFallback.style.display = 'block';
    }
  }

  // --- Initialization ---
  function init() {
    cacheDom();
    renderCategoryFilters();
    renderGrid();
    bindFilterEvents();
    bindModalEvents();
    bindBoredomEvents();
    bindScrollEvents();
    bindWishingPool();
    initParticles();
    updateBoredomMeter(50);
    renderWishes();
    checkGiscus();

    dom.btnRandom.addEventListener('click', randomPick);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
