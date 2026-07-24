// Hero logo soundwave canvas
(function() {
  const canvas = document.getElementById('heroWaveCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const CY = H / 2;
  let t = 0;

  const waves = [
    { freq: 0.018, amp: 28, speed: 0.022, phase: 0,    color: 'rgba(74,120,196,0.55)' },
    { freq: 0.026, amp: 18, speed: 0.031, phase: 1.1,  color: 'rgba(111,154,216,0.40)' },
    { freq: 0.012, amp: 38, speed: 0.015, phase: 2.4,  color: 'rgba(46,82,153,0.30)'  },
    { freq: 0.040, amp:  9, speed: 0.045, phase: 0.7,  color: 'rgba(140,180,230,0.25)' },
  ];

  function draw() {
    ctx.clearRect(0, 0, W, H);
    waves.forEach(w => {
      ctx.beginPath();
      for (let x = 0; x <= W; x++) {
        // Envelope: fade at edges
        const envelope = Math.sin((x / W) * Math.PI);
        const y = CY + Math.sin(x * w.freq + t * w.speed + w.phase) * w.amp * envelope;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = w.color;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });
    t += 1;
    requestAnimationFrame(draw);
  }
  draw();
})();

// Sticky nav
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
});

// Hamburger
const toggle = document.getElementById('navToggle');
const links = document.getElementById('navLinks');
toggle.addEventListener('click', () => {
  links.classList.toggle('open');
  navbar.classList.toggle('menu-open', links.classList.contains('open'));
});
links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  links.classList.remove('open');
  navbar.classList.remove('menu-open');
}));

// Scroll reveal
const reveals = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('visible'), 80);
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
reveals.forEach(el => observer.observe(el));

// Gallery lightbox
let currentIndex = 0;
const galleryItems = () => Array.from(document.querySelectorAll('.gallery-item'));

function openLightbox(el) {
  const items = galleryItems();
  currentIndex = items.indexOf(el);
  renderLightbox();
  document.getElementById('lightbox').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  document.getElementById('lightbox').classList.remove('open');
  document.body.style.overflow = '';
}

function shiftLightbox(dir) {
  const items = galleryItems();
  currentIndex = (currentIndex + dir + items.length) % items.length;
  renderLightbox();
}

function renderLightbox() {
  const items = galleryItems();
  const item = items[currentIndex];
  const img = item.querySelector('img');
  const content = document.getElementById('lightbox-content');
  const caption = document.getElementById('lightbox-caption');
  if (img) {
    content.innerHTML = `<img src="${img.src}" alt="${img.alt || ''}">`;
    caption.textContent = img.alt || '';
  } else {
    content.innerHTML = `<div class="lb-placeholder">
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/><circle cx="12" cy="13" r="4"/></svg>
      <span style="font-size:0.7rem;letter-spacing:0.2em;text-transform:uppercase;">Photo Coming Soon</span>
    </div>`;
    caption.textContent = `Photo ${currentIndex + 1} of ${items.length}`;
  }
}

document.addEventListener('keydown', (e) => {
  const lb = document.getElementById('lightbox');
  if (!lb.classList.contains('open')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') shiftLightbox(-1);
  if (e.key === 'ArrowRight') shiftLightbox(1);
});

// Gallery carousel
(function() {
  const carousel = document.getElementById('galleryCarousel');
  if (!carousel) return;
  const slides = Array.from(carousel.querySelectorAll('.gallery-item'));
  const captionEl = document.getElementById('galleryCaption');
  const prevBtn = document.getElementById('galleryPrev');
  const nextBtn = document.getElementById('galleryNext');
  let slideIndex = 0;
  let timer = null;

  function render() {
    slides.forEach((slide, i) => {
      slide.classList.remove('is-active', 'is-prev', 'is-next');
      const offset = (i - slideIndex + slides.length) % slides.length;
      if (offset === 0) slide.classList.add('is-active');
      else if (offset === 1) slide.classList.add('is-next');
      else if (offset === slides.length - 1) slide.classList.add('is-prev');
    });
    const img = slides[slideIndex].querySelector('img');
    if (captionEl && img) captionEl.textContent = img.alt || '';
  }

  function goTo(i) {
    slideIndex = (i + slides.length) % slides.length;
    render();
  }

  function start() {
    timer = setInterval(() => goTo(slideIndex + 1), 4000);
  }
  function stop() {
    clearInterval(timer);
  }
  function restart() {
    stop();
    start();
  }

  prevBtn.addEventListener('click', () => { goTo(slideIndex - 1); restart(); });
  nextBtn.addEventListener('click', () => { goTo(slideIndex + 1); restart(); });

  slides.forEach(slide => {
    slide.addEventListener('click', () => {
      if (slide.classList.contains('is-active')) {
        openLightbox(slide);
      } else if (slide.classList.contains('is-prev')) {
        goTo(slideIndex - 1);
        restart();
      } else if (slide.classList.contains('is-next')) {
        goTo(slideIndex + 1);
        restart();
      }
    });
  });

  carousel.addEventListener('mouseenter', stop);
  carousel.addEventListener('mouseleave', start);

  render();
  start();
})();
function handleSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const btn = document.getElementById('submitBtn');
  const msg = document.getElementById('formMsg');
  btn.textContent = 'Sending…';
  btn.disabled = true;
  msg.classList.remove('visible', 'error');

  fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: { 'Accept': 'application/json' },
    body: new FormData(form)
  })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        btn.textContent = 'Message Sent';
        msg.textContent = 'Thank you — we\'ll be in touch soon.';
        msg.classList.add('visible');
        form.reset();
      } else {
        throw new Error(data.message || 'Submission failed');
      }
    })
    .catch(() => {
      btn.textContent = 'Send Message';
      btn.disabled = false;
      msg.textContent = 'Something went wrong — please email us directly at rentals@jabworks.com.';
      msg.classList.add('visible', 'error');
    });
}
