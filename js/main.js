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


// ---- Google Sheets Form Submission ----

const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxYweKfnLAGIqjzRPa5Fq_zaktnpSwokzq9-DF6F1-q9KNCTy0LWllYKe8aHiG81-kUTw/exec"; // Replace with your Google Apps Script URL

async function submitToGoogleSheet(data, successMessage, formEl) {
  try {
    const response = await fetch(SCRIPT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error("Failed to submit");
    }

    formEl.reset();
    showToast(successMessage);

  } catch (error) {
    console.error(error);
    showToast("Something went wrong. Please try again.");
  }
}

// Volunteer Form
document.getElementById("volunteerFormEl")?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const form = e.target;

  const data = {
    type: "Volunteer",
    name: document.getElementById("v-name").value,
    email: document.getElementById("v-email").value,
    phone: document.getElementById("v-phone").value,
    city: document.getElementById("v-city").value,
    program: document.getElementById("v-program").value,
    message: document.getElementById("v-message").value
  };

  await submitToGoogleSheet(
    data,
    "Volunteer application submitted successfully!",
    form
  );
});

// Internship Form
document.getElementById("internFormEl")?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const form = e.target;

  const data = {
    type: "Internship",
    name: document.getElementById("i-name").value,
    email: document.getElementById("i-email").value,
    college: document.getElementById("i-college").value,
    duration: document.getElementById("i-duration").value,
    domain: document.getElementById("i-domain").value,
    portfolio: document.getElementById("i-portfolio").value
  };

  await submitToGoogleSheet(
    data,
    "Internship application submitted successfully!",
    form
  );
});

// Partner Form
document.getElementById("partnerFormEl")?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const form = e.target;

  const data = {
    type: "Partner",
    name: document.getElementById("p-name").value,
    organization: document.getElementById("p-org").value,
    email: document.getElementById("p-email").value,
    partnership: document.getElementById("p-type").value,
    message: document.getElementById("p-message").value
  };

  await submitToGoogleSheet(
    data,
    "Partnership inquiry submitted successfully!",
    form
  );
});

