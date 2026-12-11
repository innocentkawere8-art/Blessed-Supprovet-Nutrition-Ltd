(() => {
  const whatsappNumber = '256700778157';
  const whatsappMessage = encodeURIComponent('Hello Blessed Supprovet Nutrition Limited, I would like to make an enquiry.');
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  const links = [
    ['index.html', 'Home'],
    ['about.html', 'About'],
    ['products.html', 'Products'],
    ['services.html', 'Services'],
    ['experts.html', 'Experts'],
    ['projects.html', 'Projects'],
    ['gallery.html', 'Gallery'],
    ['contact.html', 'Contact']
  ];

  const header = document.getElementById('site-header');
  if (header) {
    header.innerHTML = `
      <header class="site-header">
        <div class="container header-inner">
          <a class="brand" href="index.html" aria-label="Blessed Supprovet Nutrition Limited home">
            <img class="brand-logo" src="assets/images/logo-blessed-supprovet.jpg" alt="Blessed Supprovet Nutrition Limited — Farmers Best Preference">
          </a>
          <button class="menu-toggle" id="menuToggle" type="button" aria-label="Open navigation menu" aria-expanded="false">☰</button>
          <nav class="site-nav" id="siteNav" aria-label="Main navigation">
            ${links.map(([href, label]) => `<a href="${href}"${currentPage === href ? ' class="active" aria-current="page"' : ''}>${label}</a>`).join('')}
          </nav>
        </div>
      </header>`;

    const toggle = document.getElementById('menuToggle');
    const nav = document.getElementById('siteNav');
    if (toggle && nav) {
      toggle.addEventListener('click', () => {
        const isOpen = nav.classList.toggle('open');
        toggle.setAttribute('aria-expanded', String(isOpen));
        toggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
        toggle.textContent = isOpen ? '✕' : '☰';
      });
      nav.addEventListener('click', event => {
        if (event.target.closest('a')) {
          nav.classList.remove('open');
          toggle.setAttribute('aria-expanded', 'false');
          toggle.setAttribute('aria-label', 'Open navigation menu');
          toggle.textContent = '☰';
        }
      });
    }
  }

  const footer = document.getElementById('site-footer');
  if (footer) {
    footer.innerHTML = `
      <footer class="footer">
        <div class="container">
          <div class="footer-grid">
            <div>
              <a class="footer-brand" href="index.html" aria-label="Blessed Supprovet home">
                <img class="footer-logo" src="assets/images/logo-blessed-supprovet.jpg" alt="Blessed Supprovet Nutrition Limited logo">
                <strong>Blessed Supprovet</strong><small>Nutrition Limited</small>
              </a>
              <p class="footer-small">“Farmers Best Preference”</p>
            </div>
            <div><h3>Quick links</h3><a href="about.html">About us</a><a href="products.html">Products</a><a href="services.html">Services</a></div>
            <div><h3>Discover</h3><a href="experts.html">Our experts</a><a href="projects.html">Projects</a><a href="gallery.html">Gallery</a></div>
            <div><h3>Get in touch</h3><a href="contact.html">Send an enquiry</a><a href="https://wa.me/${whatsappNumber}?text=${whatsappMessage}" target="_blank" rel="noopener noreferrer">WhatsApp: +256 700 778157</a><p class="footer-small">Location: Mukono, Katente, Block 248</p>
              <a href="tel:+256700778157">+256 700 778157</a>
              <a href="tel:+256776277447">+256 776 277447</a>
              <a href="mailto:blessedsupprovetnutritionltd@gmail.com">blessedsupprovetnutritionltd@gmail.com</a>
              <p class="footer-small">Working days: Monday – Saturday</p>
              <h3 class="social-heading">Follow us</h3>
              <div class="social-links" aria-label="Company social media profiles">
                <span class="social-icon" role="img" aria-label="Facebook profile link to be added" title="Add the company's Facebook profile URL"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.1H7.3V13h2.8v8h3.4z"/></svg></span>
                <span class="social-icon" role="img" aria-label="Instagram profile link to be added" title="Add the company's Instagram profile URL"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5"/><circle cx="12" cy="12" r="4.1"/><circle class="social-dot" cx="17.7" cy="6.5" r="1.1"/></svg></span>
                <span class="social-icon" role="img" aria-label="TikTok profile link to be added" title="Add the company's TikTok profile URL"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3h3c.2 2 1.4 3.5 3.5 3.8v3.1a8.2 8.2 0 0 1-3.5-1v6.4a5.8 5.8 0 1 1-5.8-5.8c.4 0 .8 0 1.2.1v3.2a2.8 2.8 0 1 0 1.6 2.5V3z"/></svg></span>
                <span class="social-icon" role="img" aria-label="YouTube profile link to be added" title="Add the company's YouTube channel URL"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.6 7.2a2.8 2.8 0 0 0-2-2C17.8 4.7 12 4.7 12 4.7s-5.8 0-7.6.5a2.8 2.8 0 0 0-2 2A29 29 0 0 0 2 12a29 29 0 0 0 .4 4.8 2.8 2.8 0 0 0 2 2c1.8.5 7.6.5 7.6.5s5.8 0 7.6-.5a2.8 2.8 0 0 0 2-2A29 29 0 0 0 22 12a29 29 0 0 0-.4-4.8zM10 15.3V8.7l5.7 3.3-5.7 3.3z"/></svg></span>
              </div>
              <p class="footer-small social-note">Official social profile links will be activated when the company URLs are supplied.</p></div>
          </div>
          <div class="footer-bottom">© <span id="currentYear"></span> Blessed Supprovet Nutrition Limited. All rights reserved.<p class="developer-credit">Website designed &amp; developed by <strong>Innocent Sha K.</strong></p></div>
        </div>
      </footer>`;
    const year = document.getElementById('currentYear');
    if (year) year.textContent = new Date().getFullYear();
  }

  const whatsapp = document.createElement('a');
  whatsapp.className = 'whatsapp-float';
  whatsapp.href = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`;
  whatsapp.target = '_blank';
  whatsapp.rel = 'noopener noreferrer';
  whatsapp.setAttribute('aria-label', 'Chat with Blessed Supprovet Nutrition Limited on WhatsApp');
  whatsapp.title = 'Chat with us on WhatsApp';
  whatsapp.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16.02 3C8.86 3 3.04 8.78 3.04 15.9c0 2.28.6 4.5 1.74 6.47L3 29l6.83-1.78a13.1 13.1 0 0 0 6.18 1.55h.01c7.16 0 12.98-5.79 12.98-12.9 0-3.45-1.35-6.69-3.8-9.12A12.9 12.9 0 0 0 16.02 3zm0 23.58h-.01c-1.9 0-3.77-.51-5.4-1.48l-.39-.23-4.05 1.06 1.08-3.93-.25-.4a10.7 10.7 0 0 1-1.65-5.7c0-5.88 4.8-10.66 10.68-10.66 2.85 0 5.53 1.11 7.55 3.13a10.58 10.58 0 0 1 3.13 7.54c0 5.88-4.8 10.67-10.69 10.67zm5.86-7.99c-.32-.16-1.9-.94-2.2-1.05-.3-.11-.51-.16-.73.16-.22.32-.84 1.05-1.03 1.27-.19.21-.38.24-.7.08-.32-.16-1.36-.5-2.59-1.6-.96-.85-1.61-1.9-1.8-2.22-.19-.32-.02-.49.14-.65.14-.14.32-.38.48-.57.11-.21.21-.32.32-.54.11-.21.05-.4-.03-.56-.08-.16-.73-1.75-1-2.4-.26-.63-.53-.54-.73-.55h-.62c-.22 0-.57.08-.86.4-.3.32-1.13 1.1-1.13 2.68s1.16 3.1 1.32 3.31c.16.21 2.28 3.47 5.52 4.86.77.33 1.37.53 1.84.68.77.24 1.47.21 2.02.13.62-.09 1.9-.78 2.17-1.53.27-.75.27-1.4.19-1.53-.08-.13-.29-.21-.62-.37z"/></svg>';
  document.body.appendChild(whatsapp);

  // Premium browsing details: reading progress, back-to-top, and gentle scroll reveals.
  const progress = document.createElement('div');
  progress.className = 'scroll-progress';
  progress.setAttribute('aria-hidden', 'true');
  progress.innerHTML = '<span></span>';
  document.body.appendChild(progress);
  const progressBar = progress.firstElementChild;

  const backToTop = document.createElement('button');
  backToTop.className = 'back-to-top';
  backToTop.type = 'button';
  backToTop.textContent = '↑';
  backToTop.setAttribute('aria-label', 'Back to top');
  backToTop.title = 'Back to top';
  document.body.appendChild(backToTop);
  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  let scrollTicking = false;
  const updateScrollDetails = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progressValue = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    progressBar.style.width = `${Math.min(100, Math.max(0, progressValue))}%`;
    backToTop.classList.toggle('is-visible', window.scrollY > 420);
    const siteHeader = document.querySelector('.site-header');
    if (siteHeader) siteHeader.classList.toggle('is-scrolled', window.scrollY > 12);
    scrollTicking = false;
  };
  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      window.requestAnimationFrame(updateScrollDetails);
      scrollTicking = true;
    }
  }, { passive: true });
  updateScrollDetails();

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reduceMotion) {
    document.documentElement.classList.add('js-motion');
    const revealTargets = document.querySelectorAll('main section, .card, .contact-form, .contact-info, .feature-panel');
    revealTargets.forEach((element, index) => {
      element.classList.add('reveal');
      if (element.classList.contains('card')) element.classList.add(`reveal-delay-${(index % 3) + 1}`);
    });
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealTargets.forEach(element => revealObserver.observe(element));
  }


  // Automatic homepage product slideshow with accessible manual dot controls.
  const slides = Array.from(document.querySelectorAll('.hero-product-slide'));
  const dots = Array.from(document.querySelectorAll('.hero-dot'));
  if (slides.length) {
    let activeSlide = 0;
    let slideshowTimer;
    const showSlide = index => {
      activeSlide = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => slide.classList.toggle('is-active', i === activeSlide));
      dots.forEach((dot, i) => {
        dot.classList.toggle('is-active', i === activeSlide);
        dot.setAttribute('aria-pressed', String(i === activeSlide));
      });
    };
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    dots.forEach((dot, i) => dot.addEventListener('click', () => showSlide(i)));
    if (!reducedMotion && slides.length > 1) {
      slideshowTimer = window.setInterval(() => showSlide(activeSlide + 1), 3500);
      const showcase = document.querySelector('.hero-product-showcase');
      if (showcase) {
        showcase.addEventListener('mouseenter', () => window.clearInterval(slideshowTimer));
        showcase.addEventListener('mouseleave', () => {
          window.clearInterval(slideshowTimer);
          slideshowTimer = window.setInterval(() => showSlide(activeSlide + 1), 3500);
        });
      }
    }
  }

  const productSearch = document.getElementById('product-search');
  if (productSearch) {
    const cards = Array.from(document.querySelectorAll('.product-card'));
    const noResults = document.getElementById('productNoResults');
    productSearch.addEventListener('input', () => {
      const query = productSearch.value.trim().toLowerCase();
      let visible = 0;
      cards.forEach(card => {
        const match = card.textContent.toLowerCase().includes(query);
        card.classList.toggle('is-hidden', !match);
        if (match) visible += 1;
      });
      if (noResults) noResults.classList.toggle('is-hidden', visible !== 0);
    });
  }

  const form = document.getElementById('contactForm');
  if (form) {
    const params = new URLSearchParams(window.location.search);
    const subject = form.elements.namedItem('subject');
    const message = form.elements.namedItem('message');
    const requestedSubject = params.get('subject');
    if (subject && requestedSubject && Array.from(subject.options).some(option => option.value === requestedSubject)) {
      subject.value = requestedSubject;
    }
    const requestedProduct = params.get('product');
    if (message && requestedProduct && !message.value) {
      message.value = `I would like to enquire about ${requestedProduct}. Please share availability and a quotation.`;
    }

    form.addEventListener('submit', async event => {
      event.preventDefault();
      const button = form.querySelector('button[type="submit"]');
      const status = document.getElementById('formMessage');
      if (!button || !status) return;
      button.disabled = true;
      button.textContent = 'Sending…';
      status.classList.remove('error');
      status.textContent = 'Sending your enquiry securely…';
      try {
        const response = await fetch('/api/enquiries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(Object.fromEntries(new FormData(form).entries()))
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.error || 'We could not send your enquiry. Please try again.');
        status.textContent = result.message || 'Thank you. Your enquiry has been received.';
        form.reset();
      } catch (error) {
        status.textContent = error.message || 'A connection problem occurred. Please try WhatsApp.';
        status.classList.add('error');
      } finally {
        button.disabled = false;
        button.textContent = 'Send enquiry';
      }
    });
  }
})();
