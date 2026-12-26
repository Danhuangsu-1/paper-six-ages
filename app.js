(() => {
  'use strict';

  const data = window.PAPER_SIX_DATA;
  if (!data) {
    document.getElementById('toast').textContent = '数据文件未能载入';
    document.getElementById('toast').classList.add('show');
    return;
  }

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const phases = [
    {
      glyph: '殷',
      name: '纤维织生',
      short: '织生',
      en: 'WEAVING',
      copy: '最初的纤维在废墟上重新交叠。织生者将残余纸浆抽成细线，织补焦土，也把新生的嫩芽包裹在温暖的巢穴中。',
    },
    {
      glyph: '蠹',
      name: '蛀孔透气',
      short: '蛀孔',
      en: 'HOLLOWING',
      copy: '纸需要呼吸。啃孔者在厚重的纸层间掘出孔道，让风穿过大陆的胸腔，也让内部的闷热得以散去，免于自燃。',
    },
    {
      glyph: '褶',
      name: '折叠塑形',
      short: '折叠',
      en: 'FOLDING',
      copy: '折痕隆起，成为山脉。折痕祭司以锋利的几何结构塑形大地，把纪元的更迭与族群的记忆压进每一道折角。',
    },
    {
      glyph: '浆',
      name: '化浆遗忘',
      short: '化浆',
      en: 'DISSOLVING',
      copy: '旧纸在水中散开，字迹、名字与旧日形态一同归还为浆。遗忘不是终结，而是让纤维重新获得被编织的可能。',
    },
    {
      glyph: '烬',
      name: '拾灰沉淀',
      short: '拾灰',
      en: 'REMEMBERING',
      copy: '大焚毁之后，幸存者收集余烬里的灰与未尽的纤维。沉淀意味着等待，也意味着下一座世界以灰为土重新开始。',
    },
    {
      glyph: '曌',
      name: '透光升华',
      short: '透光',
      en: 'TRANSLUCENCE',
      copy: '冷白日光穿过半透的膜与孔洞，在石窟深处投下符文般的光斑。被照亮的纸不再只是纸，而成为启示。',
    },
  ];

  function showToast(message) {
    const toast = $('#toast');
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove('show'), 2600);
  }

  /* Scroll progress, sticky bar and chapter state */
  const topbar = $('#topbar');
  const progress = $('#scrollProgress');
  let scrollTicking = false;

  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    progress.style.transform = `scaleX(${Math.min(1, Math.max(0, scrollTop / max))})`;
    topbar.classList.toggle('scrolled', scrollTop > 32);
    scrollTicking = false;
  }

  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(updateScrollUI);
    }
  }, { passive: true });
  updateScrollUI();

  const chapterLinks = $$('.rail-dots a');
  const sectionMap = new Map([
    ['top', chapterLinks[0]],
    ['prologue', chapterLinks[0]],
    ['world', chapterLinks[1]],
    ['scenes', chapterLinks[2]],
    ['characters', chapterLinks[3]],
    ['film', chapterLinks[4]],
    ['contact', chapterLinks[5]],
  ]);

  const sectionObserver = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;
    const activeLink = sectionMap.get(visible.target.id);
    if (!activeLink) return;
    chapterLinks.forEach((link) => link.classList.toggle('active', link === activeLink));
  }, { rootMargin: '-30% 0px -55% 0px', threshold: [0, 0.1, 0.3, 0.6] });

  ['top', 'prologue', 'world', 'scenes', 'characters', 'film', 'contact'].forEach((id) => {
    const section = document.getElementById(id);
    if (section) sectionObserver.observe(section);
  });

  /* Mobile menu */
  const menuButton = $('#menuButton');
  const mobileMenu = $('#mobileMenu');

  function setMenu(open) {
    mobileMenu.hidden = !open;
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.firstElementChild.textContent = open ? '关闭' : '目录';
    document.body.classList.toggle('menu-open', open);
  }

  menuButton.addEventListener('click', () => setMenu(mobileMenu.hidden));
  $$('a', mobileMenu).forEach((link) => link.addEventListener('click', () => setMenu(false)));

  /* Reveal on scroll */
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('revealed');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

  function observeReveals(scope = document) {
    $$('.reveal:not(.revealed)', scope).forEach((node) => revealObserver.observe(node));
  }

  /* Cursor */
  const cursor = $('#cursor');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (finePointer && !reducedMotion) {
    document.body.classList.add('has-cursor');
    let cursorX = -100;
    let cursorY = -100;
    let currentX = -100;
    let currentY = -100;

    window.addEventListener('pointermove', (event) => {
      cursorX = event.clientX;
      cursorY = event.clientY;
    }, { passive: true });

    function paintCursor() {
      currentX += (cursorX - currentX) * 0.2;
      currentY += (cursorY - currentY) * 0.2;
      cursor.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      requestAnimationFrame(paintCursor);
    }
    paintCursor();

    document.addEventListener('pointerover', (event) => {
      cursor.classList.toggle('hover', Boolean(event.target.closest('a, button, summary, [role="button"]')));
    });
  }

  /* Airborne ash and paper dust */
  const dustCanvas = $('#dust');
  if (!reducedMotion && dustCanvas) {
    const ctx = dustCanvas.getContext('2d');
    let width = 0;
    let height = 0;
    let particles = [];

    function createParticle(randomY = false) {
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : height + 12,
        size: Math.random() * 1.7 + 0.35,
        speed: Math.random() * 0.24 + 0.06,
        drift: Math.random() * 0.36 - 0.18,
        alpha: Math.random() * 0.42 + 0.08,
        red: Math.random() > 0.82,
        phase: Math.random() * Math.PI * 2,
      };
    }

    function resizeDust() {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      dustCanvas.width = Math.floor(width * ratio);
      dustCanvas.height = Math.floor(height * ratio);
      dustCanvas.style.width = `${width}px`;
      dustCanvas.style.height = `${height}px`;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.max(28, Math.min(74, Math.floor(width / 22)));
      particles = Array.from({ length: count }, () => createParticle(true));
    }

    function paintDust(time) {
      ctx.clearRect(0, 0, width, height);
      particles.forEach((particle, index) => {
        particle.y -= particle.speed;
        particle.x += particle.drift + Math.sin(time * 0.00035 + particle.phase) * 0.12;
        if (particle.y < -15 || particle.x < -20 || particle.x > width + 20) {
          particles[index] = createParticle(false);
          return;
        }
        ctx.beginPath();
        ctx.fillStyle = particle.red
          ? `rgba(214, 174, 99, ${particle.alpha})`
          : `rgba(230, 220, 196, ${particle.alpha * 0.75})`;
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fill();
      });
      requestAnimationFrame(paintDust);
    }

    resizeDust();
    window.addEventListener('resize', resizeDust, { passive: true });
    requestAnimationFrame(paintDust);
  }

  /* Six-phase wheel */
  const phaseButtons = $$('.phase-node');
  const phaseCopy = $('#phaseReadoutCopy');
  let phaseSwapTimer;

  function selectPhase(index) {
    const phase = phases[index];
    if (!phase) return;
    phaseButtons.forEach((button, buttonIndex) => button.classList.toggle('active', buttonIndex === index));
    $('.phase-sequence i').style.setProperty('--phase-progress', `${(index / 5) * 100}%`);

    const commit = () => {
      $('#phaseCoreEn').textContent = phase.en;
      $('#phaseCoreGlyph').textContent = phase.glyph;
      $('#phaseCoreName').textContent = phase.name;
      $('#phaseReadoutEn').textContent = `PHASE 0${index + 1} / ${phase.en}`;
      $('#phaseReadoutGlyph').textContent = phase.glyph;
      $('#phaseReadoutName').textContent = phase.name;
      phaseCopy.textContent = phase.copy;
      phaseCopy.classList.remove('switching');
    };

    clearTimeout(phaseSwapTimer);
    if (reducedMotion) {
      commit();
    } else {
      phaseCopy.classList.add('switching');
      phaseSwapTimer = setTimeout(commit, 170);
    }
  }

  phaseButtons.forEach((button) => {
    button.addEventListener('click', () => selectPhase(Number(button.dataset.phase)));
  });
  $('.phase-sequence i').style.setProperty('--phase-progress', '0%');

  /* Accordion: keep one open in each group */
  $$('.dimension-grid').forEach((group) => {
    const items = $$('details', group);
    items.forEach((item) => item.addEventListener('toggle', () => {
      if (!item.open) return;
      items.forEach((other) => {
        if (other !== item) other.open = false;
      });
    }));
  });

  /* Render scene chapters */
  const sceneShowcase = $('#sceneShowcase');
  data.scenes.forEach((scene, index) => {
    const article = document.createElement('article');
    article.className = `scene-card reveal${index % 2 ? ' reverse' : ''}`;
    article.innerHTML = `
      <button class="scene-visual" type="button" data-scene="${index}" aria-label="展开场景 ${scene.number}：${scene.title}">
        <img src="${scene.src}" alt="${scene.alt}" loading="lazy">
        <span class="scene-visual-shade"></span>
        <span class="scene-visual-number">REALM / 0${scene.number}</span>
        <span class="scene-visual-view">展开图卷 <i>＋</i></span>
      </button>
      <div class="scene-copy">
        <p class="scene-kicker"><b>0${scene.number}</b><span>${scene.keywords.join(' / ')}</span></p>
        <h3>${scene.title}</h3>
        <p>${scene.description}</p>
        <div class="tag-row">${scene.keywords.map((word) => `<span>${word}</span>`).join('')}</div>
        <button class="scene-open" type="button" data-scene="${index}"><span>进入这处境域</span><i>↗</i></button>
      </div>`;
    sceneShowcase.appendChild(article);
  });

  /* Render characters */
  const characterGrid = $('#characterGrid');
  data.characters.forEach((character, index) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'character-card reveal';
    card.dataset.character = String(index);
    card.dataset.group = character.role.split('·')[0].trim();
    card.innerHTML = `
      <span class="character-card-media">
        <img src="${character.src}" alt="${character.alt}" loading="lazy">
        <span class="character-card-role">${character.role}</span>
        <span class="character-card-index">ARCHIVE / ${String(index + 1).padStart(2, '0')}</span>
      </span>
      <span class="character-card-copy">
        <span>
          <h3>${character.name}</h3>
          <p>${character.subtitle}</p>
        </span>
        <span class="character-card-arrow">↗</span>
      </span>`;
    characterGrid.appendChild(card);
  });

  $$('.character-filters button').forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter;
      $$('.character-filters button').forEach((item) => item.classList.toggle('active', item === button));
      let visible = 0;
      $$('.character-card', characterGrid).forEach((card) => {
        const show = filter === 'all' || card.dataset.group === filter;
        card.classList.toggle('is-hidden', !show);
        if (show) {
          visible += 1;
          card.classList.add('revealed');
        }
      });
      $('#characterCount').textContent = String(visible).padStart(2, '0');
    });
  });

  observeReveals();

  /* Modal helpers */
  const modals = $$('.modal');
  let lastFocused = null;

  function closeModals() {
    modals.forEach((modal) => { modal.hidden = true; });
    document.body.classList.remove('modal-open');
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus({ preventScroll: true });
  }

  function openModal(modal) {
    lastFocused = document.activeElement;
    modals.forEach((item) => { item.hidden = item !== modal; });
    modal.hidden = false;
    document.body.classList.add('modal-open');
    const closeButton = $('.modal-close', modal);
    if (closeButton) closeButton.focus({ preventScroll: true });
  }

  $$('[data-close-modal]').forEach((button) => button.addEventListener('click', closeModals));
  modals.forEach((modal) => modal.addEventListener('click', (event) => {
    if (event.target === modal) closeModals();
  }));

  /* Scene modal */
  const sceneModal = $('#sceneModal');

  function openScene(index) {
    const scene = data.scenes[index];
    if (!scene) return;
    $('#sceneModalImage').src = scene.src;
    $('#sceneModalImage').alt = scene.alt;
    $('#sceneModalIndex').textContent = `REALM 0${scene.number} / ARCHIVE`;
    $('#sceneModalTitle').textContent = scene.title;
    $('#sceneModalDesc').textContent = scene.description;
    $('#sceneModalBehind').textContent = scene.behind;
    $('#sceneModalTags').innerHTML = scene.keywords.map((word) => `<span>${word}</span>`).join('');
    openModal(sceneModal);
  }

  sceneShowcase.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-scene]');
    if (trigger) openScene(Number(trigger.dataset.scene));
  });

  /* Image lightbox */
  const imageModal = $('#imageModal');
  $$('.ensemble-card').forEach((card) => card.addEventListener('click', () => {
    $('#imageModalImg').src = card.dataset.image;
    $('#imageModalImg').alt = card.dataset.caption;
    $('#imageModalCaption').textContent = card.dataset.caption;
    openModal(imageModal);
  }));

  $('#openMap').addEventListener('click', () => {
    $('#imageModalImg').src = data.assets.map;
    $('#imageModalImg').alt = '纸世大陆沙盘地图';
    $('#imageModalCaption').textContent = '纸世大陆沙盘地图 · 五境共生，万物依纸而居';
    openModal(imageModal);
  });

  /* Character archive modal */
  const characterModal = $('#characterModal');
  const characterImage = $('#characterModalImage');
  const characterFieldValue = $('#characterFieldValue');
  let activeCharacter = null;

  function setCharacterImage(label) {
    if (!activeCharacter) return;
    const image = activeCharacter.images.find((item) => item.label === label) || activeCharacter.images[0];
    characterImage.src = image.src;
    characterImage.alt = `${activeCharacter.name} ${image.label}`;
    $('#characterImageLabel').textContent = `${activeCharacter.name} / ${image.label}`;
    $$('#characterImageTabs button').forEach((button) => button.classList.toggle('active', button.textContent === image.label));
  }

  function setCharacterField(label) {
    if (!activeCharacter) return;
    const field = activeCharacter.fields.find((item) => item.label === label) || activeCharacter.fields[0];
    characterFieldValue.textContent = field.value;
    $$('#characterFieldTabs button').forEach((button) => button.classList.toggle('active', button.textContent === field.label));
  }

  function openCharacter(index) {
    const character = data.characters[index];
    if (!character) return;
    activeCharacter = character;
    $('#characterModalRole').textContent = `${character.role} / ARCHIVE ${String(index + 1).padStart(2, '0')}`;
    $('#characterModalName').textContent = character.name;
    $('#characterModalSub').textContent = character.subtitle;
    $('#characterSlogan').textContent = character.slogan ? `“${character.slogan}”` : '';
    $('#characterSlogan').hidden = !character.slogan;
    $('#characterBehind').textContent = character.behind;

    $('#characterImageTabs').innerHTML = character.images
      .map((image) => `<button type="button" data-image-label="${image.label}">${image.label}</button>`).join('');
    $('#characterFieldTabs').innerHTML = character.fields
      .map((field) => `<button type="button" data-field-label="${field.label}">${field.label}</button>`).join('');
    $('#characterColors').innerHTML = character.colors
      .map((color) => `<span class="character-color"><i style="background:${color.value}"></i>${color.name}</span>`).join('');

    $$('#characterImageTabs button').forEach((button) => button.addEventListener('click', () => setCharacterImage(button.dataset.imageLabel)));
    $$('#characterFieldTabs button').forEach((button) => button.addEventListener('click', () => setCharacterField(button.dataset.fieldLabel)));
    if (character.images.length) setCharacterImage(character.images[0].label);
    if (character.fields.length) setCharacterField(character.fields[0].label);
    openModal(characterModal);
  }

  characterGrid.addEventListener('click', (event) => {
    const card = event.target.closest('[data-character]');
    if (card) openCharacter(Number(card.dataset.character));
  });

  /* Film */
  const filmFrame = $('#filmFrame');
  const filmVideo = $('#filmVideo');
  const filmCover = $('#filmCover');

  function playFilm(scrollToFrame = false) {
    if (scrollToFrame) {
      $('#film').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
    filmFrame.classList.add('playing');
    if (filmVideo.ended) filmVideo.currentTime = 0;
    const playPromise = filmVideo.play();
    if (playPromise) {
      playPromise.catch(() => {
        filmFrame.classList.remove('playing');
        showToast('点击画面中央即可播放短片');
      });
    }
  }

  filmCover.addEventListener('click', () => playFilm(false));
  $$('[data-open-film]').forEach((button) => button.addEventListener('click', () => playFilm(true)));
  filmVideo.addEventListener('ended', () => filmFrame.classList.remove('playing'));

  /* Keyboard controls */
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (!mobileMenu.hidden) setMenu(false);
      if (modals.some((modal) => !modal.hidden)) closeModals();
    }
    if (event.key === 'Tab') {
      const openModalNode = modals.find((modal) => !modal.hidden);
      if (!openModalNode) return;
      const focusable = $$('button, a[href], summary, [tabindex]:not([tabindex="-1"])', openModalNode)
        .filter((node) => !node.hidden && node.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  /* Hash navigation convenience */
  $$('a[href^="#"]').forEach((link) => link.addEventListener('click', (event) => {
    const id = link.getAttribute('href').slice(1);
    const target = document.getElementById(id);
    if (!target) return;
    if (link.closest('.skip-link')) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    if (history.replaceState) history.replaceState(null, '', `#${id}`);
  }));
})();
