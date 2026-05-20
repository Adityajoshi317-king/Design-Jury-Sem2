// --- LIVE CLOCK ---
function initLiveClock() {
  const clockEl = document.getElementById('live-clock');
  if (!clockEl) return;
  
  function updateClock() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    clockEl.textContent = `${hours}:${minutes}:${seconds}`;
  }
  
  setInterval(updateClock, 1000);
  updateClock();
}

// --- TEXT SCRAMBLE ANIMATION CLASS ---
class TextScramble {
  constructor(el) {
    this.el = el;
    this.chars = '!<>-_\\/[]{}—=+*^?#________';
    this.update = this.update.bind(this);
  }
  
  setText(newText) {
    const oldText = this.el.innerText;
    const length = Math.max(oldText.length, newText.length);
    const promise = new Promise((resolve) => this.resolve = resolve);
    this.queue = [];
    
    for (let i = 0; i < length; i++) {
      const from = oldText[i] || '';
      const to = newText[i] || '';
      const start = Math.floor(Math.random() * 20);
      const end = start + Math.floor(Math.random() * 20);
      this.queue.push({ from, to, start, end });
    }
    
    cancelAnimationFrame(this.frameRequest);
    this.frame = 0;
    this.update();
    return promise;
  }
  
  update() {
    let output = '';
    let complete = 0;
    
    for (let i = 0, n = this.queue.length; i < n; i++) {
      let { from, to, start, end, char } = this.queue[i];
      if (this.frame >= end) {
        complete++;
        output += to;
      } else if (this.frame >= start) {
        if (!char || Math.random() < 0.28) {
          char = this.randomChar();
          this.queue[i].char = char;
        }
        output += `<span class="accent">${char}</span>`;
      } else {
        output += from;
      }
    }
    
    this.el.innerHTML = output;
    
    if (complete === this.queue.length) {
      this.resolve();
    } else {
      this.frameRequest = requestAnimationFrame(this.update);
      this.frame++;
    }
  }
  
  randomChar() {
    return this.chars[Math.floor(Math.random() * this.chars.length)];
  }
}

// --- INITIALIZE SCRAMBLES ---
function initScrambles() {
  // Scramble SYSTEM ACTIVE text
  const statusEl = document.querySelector('[data-scramble]');
  if (statusEl) {
    const scramble = new TextScramble(statusEl);
    const originalText = statusEl.textContent;
    
    // Trigger on load
    setTimeout(() => {
      scramble.setText(originalText);
    }, 1500);
    
    // Trigger on hover
    statusEl.addEventListener('mouseenter', () => {
      scramble.setText(originalText);
    });
  }

  // Scramble Project Titles on Hover
  const projectItems = document.querySelectorAll('.project-item');
  projectItems.forEach(item => {
    const titleEl = item.querySelector('.project-name');
    if (titleEl) {
      const scramble = new TextScramble(titleEl);
      const originalText = titleEl.textContent;
      
      item.addEventListener('mouseenter', () => {
        scramble.setText(originalText);
      });
    }
  });

  // Scramble View Work Button text
  const viewWorkEl = document.getElementById('scroll-to-work');
  if (viewWorkEl) {
    const btnTextEl = viewWorkEl.querySelector('.btn-text');
    if (btnTextEl) {
      const scramble = new TextScramble(btnTextEl);
      const originalText = btnTextEl.textContent;
      
      viewWorkEl.addEventListener('mouseenter', () => {
        scramble.setText(originalText);
      });
    }
  }
}

// --- CUSTOM CURSOR ---
function initCustomCursor() {
  const cursor = document.getElementById('customCursor');
  const dot = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');
  
  if (!cursor || !dot || !ring) return;

  let mouseX = 0, mouseY = 0;
  let ringX = 0, ringY = 0;
  let isMoving = false;

  // Track mouse coordinates
  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    if (!isMoving) {
      // Fade in cursor on first move
      gsap.to(cursor, { opacity: 1, duration: 0.3 });
      isMoving = true;
    }
    
    // Position dot immediately
    gsap.set(dot, { x: mouseX, y: mouseY });
  });

  // Smooth lag follow for the ring using gsap ticker
  gsap.ticker.add(() => {
    ringX += (mouseX - ringX) * 0.15;
    ringY += (mouseY - ringY) * 0.15;
    gsap.set(ring, { x: ringX, y: ringY });
  });

  // Hide cursor on mouse leave viewport
  document.addEventListener('mouseleave', () => {
    gsap.to(cursor, { opacity: 0, duration: 0.3 });
    isMoving = false;
  });
  
  document.addEventListener('mouseenter', () => {
    gsap.to(cursor, { opacity: 1, duration: 0.3 });
    isMoving = true;
  });

  // Hover states for Project items
  const projectHovers = document.querySelectorAll('.cursor-hover-project');
  projectHovers.forEach(el => {
    el.addEventListener('mouseenter', () => {
      document.body.classList.add('cursor-active');
    });
    el.addEventListener('mouseleave', () => {
      document.body.classList.remove('cursor-active');
    });
  });

  // Hover states for interactive button elements
  const btnHovers = document.querySelectorAll('.cursor-hover-interactive');
  btnHovers.forEach(el => {
    el.addEventListener('mouseenter', () => {
      document.body.classList.add('cursor-btn-active');
    });
    el.addEventListener('mouseleave', () => {
      document.body.classList.remove('cursor-btn-active');
    });
  });
}

// --- LENIS SMOOTH SCROLL ---
let lenis;
function initLenis() {
  lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    touchMultiplier: 1.5,
    infinite: false,
  });

  // Sync scroll animations with GSAP ScrollTrigger
  lenis.on('scroll', ScrollTrigger.update);

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });

  gsap.ticker.lagSmoothing(0);

  // Setup click anchor scrolling
  const scrollWorkBtn = document.getElementById('scroll-to-work');
  if (scrollWorkBtn) {
    scrollWorkBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector('#projects');
      if (target) {
        lenis.scrollTo(target, {
          offset: 0,
          duration: 1.5,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
        });
      }
    });
  }
}

// --- GSAP ENTRANCE ANIMATIONS ---
function initAnimations() {
  // Ensure lines are ready
  gsap.set('.v-line', { scaleY: 0, transformOrigin: 'top' });
  gsap.set('.main-header', { yPercent: -100, opacity: 0 });
  gsap.set('.hero-meta-top, .hero-side-card', { opacity: 0 });
  gsap.set('.line-wrap span', { yPercent: 100 });
  gsap.set('.meta-item', { opacity: 0, y: 15 });

  const tl = gsap.timeline({
    defaults: { ease: 'power4.out', duration: 1.4 }
  });

  // Master load sequence
  tl.to('.v-line', {
    scaleY: 1,
    stagger: 0.15,
    duration: 1.6
  })
  .to('.main-header', {
    yPercent: 0,
    opacity: 1,
    duration: 1.2
  }, '-=1.2')
  .to('.line-wrap span', {
    yPercent: 0,
    stagger: 0.15,
    duration: 1.4
  }, '-=1.0')
  .to('.hero-meta-top, .hero-side-card', {
    opacity: 1,
    stagger: 0.15,
    duration: 1
  }, '-=1.0')
  .to('.meta-item', {
    opacity: 1,
    y: 0,
    stagger: 0.15,
    duration: 1
  }, '-=0.8');

  // Fade-in headings for the projects section on scroll
  gsap.from('.section-title', {
    scrollTrigger: {
      trigger: '#projects',
      start: 'top 80%',
      toggleActions: 'play none none none'
    },
    opacity: 0,
    y: 30,
    duration: 1,
    ease: 'power3.out'
  });

  // Stagger load the project list items
  gsap.from('.project-item', {
    scrollTrigger: {
      trigger: '.projects-list',
      start: 'top 80%',
      toggleActions: 'play none none none'
    },
    opacity: 0,
    y: 40,
    stagger: 0.15,
    duration: 1.2,
    ease: 'power3.out'
  });
}

// --- INITIALIZE ALL ---
window.addEventListener('DOMContentLoaded', () => {
  initLiveClock();
  initLenis();
  initCustomCursor();
  initScrambles();
  initAnimations();
});
