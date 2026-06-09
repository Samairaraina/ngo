/* ============================================
   INАМIGOS FOUNDATION - MAIN JAVASCRIPT
   ============================================ */

'use strict';

// ---- Initialize Lucide Icons ----
document.addEventListener('DOMContentLoaded', () => {
  lucide.createIcons();
});

// ---- Loader ----
window.addEventListener('load', () => {
  setTimeout(() => {
    const loader = document.getElementById('loaderOverlay');
    if (loader) {
      loader.classList.add('hidden');
    }
    initCounters();
  }, 2000);
});

// ---- Navbar: scroll behavior + active link ----
const navbar = document.getElementById('navbar');
const navLinks = document.querySelectorAll('.nav-link');

const updateNavbar = () => {
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }

  // Active link on scroll
  const sections = document.querySelectorAll('section[id]');
  let current = '';
  sections.forEach(section => {
    const sectionTop = section.offsetTop - 100;
    if (window.scrollY >= sectionTop) {
      current = section.getAttribute('id');
    }
  });

  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${current}`) {
      link.classList.add('active');
    }
  });
};

window.addEventListener('scroll', updateNavbar, { passive: true });
updateNavbar();

// ---- Mobile Menu ----
const hamburger = document.getElementById('hamburger');
const navLinksContainer = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('active');
  navLinksContainer.classList.toggle('open');
});

navLinks.forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('active');
    navLinksContainer.classList.remove('open');
  });
});

// Close menu on outside click
document.addEventListener('click', (e) => {
  if (!navbar.contains(e.target)) {
    hamburger.classList.remove('active');
    navLinksContainer.classList.remove('open');
  }
});

// ---- Theme Toggle ----
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');
const htmlEl = document.documentElement;

const savedTheme = localStorage.getItem('inaTheme') || 'light';
htmlEl.setAttribute('data-theme', savedTheme);
updateThemeIcon(savedTheme);

themeToggle.addEventListener('click', () => {
  const currentTheme = htmlEl.getAttribute('data-theme');
  const newTheme = currentTheme === 'light' ? 'dark' : 'light';
  htmlEl.setAttribute('data-theme', newTheme);
  localStorage.setItem('inaTheme', newTheme);
  updateThemeIcon(newTheme);
});

function updateThemeIcon(theme) {
  const iconName = theme === 'dark' ? 'sun' : 'moon';
  themeIcon.setAttribute('data-lucide', iconName);
  lucide.createIcons();
}

// ---- Smooth Scroll for all anchor links ----
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      const offset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--navbar-height')) || 72;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

// ---- Back to Top ----
const backToTop = document.getElementById('backToTop');
window.addEventListener('scroll', () => {
  if (window.scrollY > 500) {
    backToTop.classList.add('visible');
  } else {
    backToTop.classList.remove('visible');
  }
}, { passive: true });

backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ---- Intersection Observer for Reveal Animations ----
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right').forEach(el => {
  revealObserver.observe(el);
});

// ---- Hero Stats Animation (triggered on load) ----
function animateHeroStats() {
  const heroStatNums = document.querySelectorAll('.hero-stat-number');
  heroStatNums.forEach(el => {
    const target = parseInt(el.getAttribute('data-target')) || 0;
    animateNumber(el, 0, target, 2000);
  });
}

setTimeout(animateHeroStats, 2200);

// ---- Animated Counters (impact section) ----
let countersAnimated = false;
function initCounters() {
  const countersSection = document.getElementById('impact');
  if (!countersSection) return;

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !countersAnimated) {
        countersAnimated = true;
        document.querySelectorAll('.counter').forEach(el => {
          const target = parseInt(el.getAttribute('data-target')) || 0;
          animateNumber(el, 0, target, 2000);
        });
        // Animate progress bars
        document.querySelectorAll('.counter-bar-fill, .reach-bar').forEach(bar => {
          bar.classList.add('animated');
        });
      }
    });
  }, { threshold: 0.3 });

  counterObserver.observe(countersSection);
}

function animateNumber(el, start, end, duration) {
  const startTime = performance.now();
  const update = (timestamp) => {
    const elapsed = timestamp - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = easeOutCubic(progress);
    const current = Math.floor(start + (end - start) * eased);
    el.textContent = current.toLocaleString('en-IN');
    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      el.textContent = end.toLocaleString('en-IN');
    }
  };
  requestAnimationFrame(update);
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

// ---- Gallery Lightbox ----
const galleryItems = document.querySelectorAll('.gallery-item');
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxCaption = document.getElementById('lightboxCaption');
const lightboxClose = document.getElementById('lightboxClose');
const lightboxOverlay = document.getElementById('lightboxOverlay');
const lightboxPrev = document.getElementById('lightboxPrev');
const lightboxNext = document.getElementById('lightboxNext');

let currentLightboxIndex = 0;
const galleryData = [];

galleryItems.forEach((item, index) => {
  const src = item.getAttribute('data-src');
  const caption = item.querySelector('.gallery-overlay span')?.textContent || '';
  const imgAlt = item.querySelector('img')?.getAttribute('alt') || '';
  galleryData.push({ src, caption, alt: imgAlt });

  item.addEventListener('click', () => {
    openLightbox(index);
  });
});

function openLightbox(index) {
  currentLightboxIndex = index;
  lightboxImg.src = galleryData[index].src;
  lightboxImg.alt = galleryData[index].alt;
  lightboxCaption.textContent = galleryData[index].caption;
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
}

function prevLightbox() {
  currentLightboxIndex = (currentLightboxIndex - 1 + galleryData.length) % galleryData.length;
  openLightbox(currentLightboxIndex);
}

function nextLightbox() {
  currentLightboxIndex = (currentLightboxIndex + 1) % galleryData.length;
  openLightbox(currentLightboxIndex);
}

lightboxClose.addEventListener('click', closeLightbox);
lightboxOverlay.addEventListener('click', closeLightbox);
lightboxPrev.addEventListener('click', prevLightbox);
lightboxNext.addEventListener('click', nextLightbox);

document.addEventListener('keydown', (e) => {
  if (!lightbox.classList.contains('open')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') prevLightbox();
  if (e.key === 'ArrowRight') nextLightbox();
});

// ---- Testimonials Carousel ----
const carousel = document.getElementById('testimonialsCarousel');
const dotsContainer = document.getElementById('carouselDots');
const prevBtn = document.getElementById('prevTestimonial');
const nextBtn = document.getElementById('nextTestimonial');
const cards = carousel ? carousel.querySelectorAll('.testimonial-card') : [];

let currentSlide = 0;
let slidesPerView = getSlidesPerView();
let totalSlides = Math.max(1, cards.length - slidesPerView + 1);
let autoplayInterval = null;

function getSlidesPerView() {
  if (window.innerWidth <= 768) return 1;
  if (window.innerWidth <= 1024) return 2;
  return 3;
}

// Create dots
function createDots() {
  if (!dotsContainer) return;
  dotsContainer.innerHTML = '';
  totalSlides = Math.max(1, cards.length - slidesPerView + 1);
  for (let i = 0; i < totalSlides; i++) {
    const dot = document.createElement('button');
    dot.className = `carousel-dot${i === 0 ? ' active' : ''}`;
    dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
    dot.addEventListener('click', () => goToSlide(i));
    dotsContainer.appendChild(dot);
  }
}

function goToSlide(index) {
  currentSlide = Math.max(0, Math.min(index, totalSlides - 1));
  if (carousel) {
    const cardWidth = cards[0].offsetWidth + 24; // gap
    carousel.style.transform = `translateX(-${currentSlide * cardWidth}px)`;
  }
  document.querySelectorAll('.carousel-dot').forEach((dot, i) => {
    dot.classList.toggle('active', i === currentSlide);
  });
}

function nextSlide() {
  goToSlide((currentSlide + 1) % totalSlides);
}

function prevSlide() {
  goToSlide((currentSlide - 1 + totalSlides) % totalSlides);
}

if (nextBtn) nextBtn.addEventListener('click', nextSlide);
if (prevBtn) prevBtn.addEventListener('click', prevSlide);

createDots();

// Autoplay
function startAutoplay() {
  autoplayInterval = setInterval(nextSlide, 5000);
}

function stopAutoplay() {
  clearInterval(autoplayInterval);
}

startAutoplay();

if (carousel) {
  carousel.addEventListener('mouseenter', stopAutoplay);
  carousel.addEventListener('mouseleave', startAutoplay);
}

// Touch support for carousel
let touchStartX = 0;
let touchEndX = 0;

if (carousel) {
  carousel.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  carousel.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    const diff = touchStartX - touchEndX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) nextSlide();
      else prevSlide();
    }
  }, { passive: true });
}

// Update on resize
let resizeTimeout = null;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimeout);
  resizeTimeout = setTimeout(() => {
    slidesPerView = getSlidesPerView();
    createDots();
    goToSlide(0);
  }, 200);
});

// ---- Form Submissions ----
function showToast(message) {
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toastMsg');
  if (!toast) return;
  toastMsg.textContent = message;
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
  }, 4000);
  lucide.createIcons();
}

function handleFormSubmit(formEl, successMsg) {
  if (!formEl) return;
  formEl.addEventListener('submit', (e) => {
    e.preventDefault();

    const requiredFields = formEl.querySelectorAll('[required]');
    let valid = true;

    requiredFields.forEach(field => {
      field.style.borderColor = '';
      if (!field.value.trim()) {
        field.style.borderColor = '#ef4444';
        valid = false;
      }
    });

    if (!valid) {
      showToast('Please fill in all required fields.');
      return;
    }

    const btn = formEl.querySelector('button[type="submit"]');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<svg class="spin" data-lucide="loader-2" width="18" height="18"></svg> Submitting...';
    btn.disabled = true;
    lucide.createIcons();

    setTimeout(() => {
      formEl.reset();
      btn.innerHTML = originalText;
      btn.disabled = false;
      lucide.createIcons();
      showToast(successMsg);
    }, 1500);
  });
}

handleFormSubmit(
  document.getElementById('volunteerFormEl'),
  'Thank you! Your volunteer application has been submitted successfully.'
);

handleFormSubmit(
  document.getElementById('internFormEl'),
  'Thank you! Your internship application has been submitted. We will be in touch soon.'
);

handleFormSubmit(
  document.getElementById('partnerFormEl'),
  'Thank you for your interest! Our partnerships team will reach out within 2-3 business days.'
);

// Newsletter form
const newsletterForm = document.getElementById('newsletterForm');
if (newsletterForm) {
  newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('newsletter-email');
    if (!email.value.trim()) {
      email.style.borderColor = '#ef4444';
      return;
    }
    email.value = '';
    showToast('You have been subscribed to InAmigos updates. Thank you!');
  });
}

// ---- Loader Spinner CSS injection ----
const spinStyle = document.createElement('style');
spinStyle.textContent = `.spin { animation: spin 0.8s linear infinite; } @keyframes spin { to { transform: rotate(360deg); } }`;
document.head.appendChild(spinStyle);

// ---- Re-init Lucide Icons after dynamic content ----
function reinitIcons() {
  if (window.lucide) {
    lucide.createIcons();
  }
}
setTimeout(reinitIcons, 100);
setTimeout(reinitIcons, 500);
setTimeout(reinitIcons, 2500);

// ---- Parallax effect for hero ----
window.addEventListener('scroll', () => {
  const hero = document.querySelector('.hero-bg-img');
  if (hero && window.scrollY < window.innerHeight) {
    hero.style.transform = `scale(1) translateY(${window.scrollY * 0.3}px)`;
  }
}, { passive: true });

// ---- Stagger animations for project cards ----
const projectCards = document.querySelectorAll('.project-card');
const projectObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.1 });

projectCards.forEach((card, index) => {
  card.style.opacity = '0';
  card.style.transform = 'translateY(30px)';
  card.style.transition = `opacity 0.6s ease ${index * 0.1}s, transform 0.6s ease ${index * 0.1}s, box-shadow 0.3s ease, border-color 0.3s ease`;
  projectObserver.observe(card);
});

// ---- Involvement cards stagger ----
const involveCards = document.querySelectorAll('.involvement-card');
const involveObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.1 });

involveCards.forEach((card, index) => {
  card.style.opacity = '0';
  card.style.transform = 'translateY(30px)';
  card.style.transition = `opacity 0.6s ease ${index * 0.12}s, transform 0.6s ease ${index * 0.12}s, box-shadow 0.3s ease`;
  involveObserver.observe(card);
});

// ---- Timeline items stagger ----
const timelineItems = document.querySelectorAll('.timeline-item');
const timelineObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.1 });

timelineItems.forEach((item, index) => {
  item.style.opacity = '0';
  item.style.transform = 'translateY(24px)';
  item.style.transition = `opacity 0.5s ease ${index * 0.1}s, transform 0.5s ease ${index * 0.1}s`;
  timelineObserver.observe(item);
});

// ---- Smooth image loading ----
document.querySelectorAll('img').forEach(img => {
  img.style.transition = 'opacity 0.4s ease';
  if (!img.complete) {
    img.style.opacity = '0';
    img.addEventListener('load', () => {
      img.style.opacity = '1';
    });
  }
});

// ---- Gallery items hover polish ----
document.querySelectorAll('.gallery-item').forEach((item, index) => {
  item.style.opacity = '0';
  item.style.transform = 'scale(0.97)';
  item.style.transition = `opacity 0.5s ease ${index * 0.07}s, transform 0.5s ease ${index * 0.07}s`;
});

const galleryObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'scale(1)';
    }
  });
}, { threshold: 0.05 });

document.querySelectorAll('.gallery-item').forEach(item => {
  galleryObserver.observe(item);
});

// ---- Keyboard Accessibility: Close dropdowns on Escape ----
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    hamburger.classList.remove('active');
    navLinksContainer.classList.remove('open');
  }
});

console.log(
  '%c InAmigos Foundation ',
  'background: #0d9488; color: white; font-size: 16px; font-weight: bold; padding: 6px 12px; border-radius: 4px;'
);
console.log('%c Uniting Minds for Change ', 'color: #0d9488; font-weight: 600;');
