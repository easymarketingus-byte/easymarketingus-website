/* ═══════════════════════════════════════
   Easy Marketing — Clean Static JS
   ═══════════════════════════════════════ */

function bootPage() {
    const loader = document.getElementById('loader');
    if (loader && !loader.classList.contains('done')) {
        const fill = loader.querySelector('.loader-fill');
        requestAnimationFrame(() => {
            if (fill) {
                fill.style.transition = 'width .45s cubic-bezier(.22,1,.36,1)';
                fill.style.width = '100%';
            }
        });
        setTimeout(() => {
            loader.classList.add('done');
            document.body.style.overflow = '';
            initAll();
        }, 420);
    } else {
        document.body.style.overflow = '';
        initAll();
    }
}

if (document.readyState === 'loading') {
    document.body.style.overflow = 'hidden';
    document.addEventListener('DOMContentLoaded', bootPage, { once: true });
} else {
    bootPage();
}

function initAll() {
    initHeader();
    initMobileMenu();
    initLangSwitcher();
    initCardSpotlight();
    initSmoothScroll();
    initScrollReveal();
    initCounters();
    initTestiCarousel();
    initBlogFilter();
    initGbpChecklist();
    initAnalyticsTracking();

    if (typeof gsap !== 'undefined' && document.querySelector('.hero-label')) {
        initHeroGSAP();
    }
}

function trackGaEvent(eventName, params = {}) {
    if (typeof window.gtag !== 'function') return;
    window.gtag('event', eventName, {
        page_path: window.location.pathname,
        language: document.documentElement.lang || 'vi',
        ...params,
    });
}

function getLinkLocation(link) {
    if (link.classList.contains('messenger-fab')) return 'floating_fab';
    if (link.closest('#header')) return 'header';
    if (link.closest('#hero')) return 'hero';
    if (link.closest('#pricing')) return 'pricing';
    if (link.closest('.cta')) return 'home_cta';
    if (link.closest('#contact, footer')) return 'footer';
    if (link.closest('.article-cta-box')) return 'blog_cta';
    if (link.closest('.article-content')) return 'article_body';
    if (link.closest('#audit-service')) return 'gbp_audit_service';
    if (link.closest('[data-audit-root]')) return 'gbp_audit';
    return 'page';
}

function initAnalyticsTracking() {
    document.addEventListener('click', (e) => {
        const target = e.target;
        if (!(target instanceof Element)) return;
        const link = target.closest('a[href]');
        if (!link) return;

        const href = (link.getAttribute('href') || '').trim();
        if (!href) return;

        const location = getLinkLocation(link);
        const linkText = (link.textContent || link.getAttribute('aria-label') || '').trim().slice(0, 80);

        if (href.includes('m.me/')) {
            trackGaEvent('click_messenger', {
                link_location: location,
                link_text: linkText,
            });
            return;
        }

        if (href.startsWith('tel:')) {
            trackGaEvent('click_phone', {
                link_location: location,
                phone_number: href.replace(/^tel:/i, ''),
            });
            return;
        }

        if (href.startsWith('mailto:')) {
            trackGaEvent('click_email', {
                link_location: location,
            });
            return;
        }

        const socialMap = [
            ['facebook.com', 'facebook'],
            ['instagram.com', 'instagram'],
            ['tiktok.com', 'tiktok'],
            ['youtube.com', 'youtube'],
        ];
        for (const [host, network] of socialMap) {
            if (href.includes(host)) {
                trackGaEvent('click_social', {
                    social_network: network,
                    link_location: location,
                });
                return;
            }
        }
    });
}

function initHeader() {
    const header = document.getElementById('header');
    if (!header) return;
    let last = 0;

    window.addEventListener('scroll', () => {
        const y = window.scrollY;
        header.classList.toggle('scrolled', y > 80);
        header.classList.toggle('hidden', y > last && y > 400);
        last = y;
    }, { passive: true });
}

function initMobileMenu() {
    const toggle = document.getElementById('navToggle');
    const links = document.getElementById('navLinks');
    if (!toggle || !links) return;

    toggle.addEventListener('click', () => {
        links.classList.toggle('open');
        toggle.classList.toggle('active');
        document.body.style.overflow = links.classList.contains('open') ? 'hidden' : '';
    });

    links.querySelectorAll('a').forEach(a => {
        a.addEventListener('click', () => {
            links.classList.remove('open');
            toggle.classList.remove('active');
            document.body.style.overflow = '';
        });
    });
}

function initLangSwitcher() {
    const switcher = document.querySelector('.lang-switcher');
    const trigger = document.querySelector('.lang-current');
    if (!switcher || !trigger) return;

    trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = switcher.classList.toggle('open');
        trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    document.addEventListener('click', () => {
        switcher.classList.remove('open');
        trigger.setAttribute('aria-expanded', 'false');
    });
}

function initCardSpotlight() {
    const cards = document.querySelectorAll('.svc-card, .work-item, .team-card, .step, .testi-card, .price-card, .news-card, .client-card, .aval, .faq-item, .blog-card');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    cards.forEach(card => {
        card.addEventListener('mousemove', e => {
            if (prefersReducedMotion.matches) return;
            const rect = card.getBoundingClientRect();
            card.style.setProperty('--mouse-x', (e.clientX - rect.left) + 'px');
            card.style.setProperty('--mouse-y', (e.clientY - rect.top) + 'px');

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = (((e.clientY - rect.top) - centerY) / centerY) * -4;
            const rotateY = (((e.clientX - rect.left) - centerX) / centerX) * 4;
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.015, 1.015, 1.015)`;
        });

        card.addEventListener('mouseleave', () => {
            if (prefersReducedMotion.matches) return;
            card.style.transform = '';
        });
    });
}

function initScrollReveal() {
    const selectors = [
        '.section-head', '.svc-card', '.work-item', '.step',
        '.testi-card', '.price-card', '.news-card', '.aval',
        '.faq-item', '.client-card', '.team-card',
        '.about-left', '.about-lead', '.about-right',
        '.stats-row', '.cta-inner', '.blog-card'
    ];

    const els = document.querySelectorAll(selectors.join(','));
    if (!els.length) return;

    els.forEach((el) => {
        el.classList.add('reveal');
        const parent = el.parentElement;
        if (!parent) return;
        const siblings = parent.querySelectorAll(':scope > .reveal');
        const idx = Array.from(siblings).indexOf(el);
        if (idx > 0) {
            el.style.transitionDelay = (idx * 0.07) + 's';
        }
    });

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

    els.forEach(el => observer.observe(el));
}

function initCounters() {
    const counters = document.querySelectorAll('.counter');
    if (!counters.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const target = parseInt(el.dataset.target || '0', 10);
                animateCounter(el, target);
                observer.unobserve(el);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(c => observer.observe(c));
}

function animateCounter(el, target) {
    const duration = 1800;
    const start = performance.now();

    function tick(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - (1 - progress) * (1 - progress);
        el.textContent = String(Math.round(eased * target));
        if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
}

function initHeroGSAP() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const tl = gsap.timeline({ delay: 0.05 });
    tl
        .from('.hero-label', { opacity: 0, y: 18, duration: 0.35, ease: 'power3.out' })
        .from('.hero-line', { opacity: 0, y: 18, duration: 0.42, ease: 'power4.out', stagger: 0.06 }, '-=0.22')
        .from('.hero-sub', { opacity: 0, y: 16, duration: 0.35, ease: 'power3.out' }, '-=0.2')
        .from('.hero-actions', { opacity: 0, y: 16, duration: 0.35, ease: 'power3.out' }, '-=0.18')
        .from('.hero-visual', { opacity: 0, scale: 0.98, duration: 0.5, ease: 'power3.out' }, '-=0.25');
}

function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', e => {
            const href = a.getAttribute('href');
            if (!href || href === '#') return;
            const target = document.querySelector(href);
            if (!target) return;
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });
}

function initTestiCarousel() {
    const track = document.getElementById('testiTrack');
    const prevBtn = document.getElementById('testiPrev');
    const nextBtn = document.getElementById('testiNext');
    const dotsWrap = document.getElementById('testiDots');
    if (!track || !prevBtn || !nextBtn || !dotsWrap) return;

    const cards = Array.from(track.querySelectorAll('.testi-card'));
    const totalCards = cards.length;
    let current = 0;
    let autoSlide;
    const getPerView = () => window.matchMedia('(max-width: 767px)').matches ? 1 : 2;
    const maxIndex = () => Math.max(0, totalCards - getPerView());
    const getGap = () => {
        const style = window.getComputedStyle(track);
        return parseFloat(style.columnGap || style.gap || '0') || 0;
    };

    function buildDots() {
        const count = maxIndex() + 1;
        dotsWrap.innerHTML = '';
        for (let i = 0; i < count; i++) {
            const dot = document.createElement('button');
            dot.className = 'testi-dot';
            dot.type = 'button';
            dot.dataset.index = String(i);
            dot.setAttribute('aria-label', `Slide ${i + 1}`);
            dotsWrap.appendChild(dot);
        }
    }

    function updateCarousel() {
        const card = cards[0];
        if (!card) return;
        const gap = getGap();
        const cardWidth = card.offsetWidth + gap;
        const offset = current * cardWidth;
        track.style.transform = `translateX(-${offset}px)`;

        dotsWrap.querySelectorAll('.testi-dot').forEach((dot, i) => {
            dot.classList.toggle('active', i === current);
            dot.setAttribute('aria-current', i === current ? 'true' : 'false');
        });

        prevBtn.disabled = maxIndex() === 0;
        nextBtn.disabled = maxIndex() === 0;
    }

    function startAutoSlide() {
        stopAutoSlide();
        autoSlide = setInterval(() => {
            current = current >= maxIndex() ? 0 : current + 1;
            updateCarousel();
        }, 5500);
    }

    function stopAutoSlide() {
        if (autoSlide) clearInterval(autoSlide);
    }

    nextBtn.addEventListener('click', () => {
        current = current >= maxIndex() ? 0 : current + 1;
        updateCarousel();
    });

    prevBtn.addEventListener('click', () => {
        current = current <= 0 ? maxIndex() : current - 1;
        updateCarousel();
    });

    dotsWrap.addEventListener('click', (e) => {
        const target = e.target;
        if (!(target instanceof HTMLElement)) return;
        const dot = target.closest('.testi-dot');
        if (!dot || !(dot instanceof HTMLElement)) return;
        current = Math.min(parseInt(dot.dataset.index || '0', 10), maxIndex());
        updateCarousel();
    });

    track.addEventListener('mouseenter', stopAutoSlide);
    track.addEventListener('mouseleave', startAutoSlide);
    track.addEventListener('focusin', stopAutoSlide);
    track.addEventListener('focusout', startAutoSlide);

    window.addEventListener('resize', () => {
        buildDots();
        if (current > maxIndex()) current = maxIndex();
        updateCarousel();
    });

    buildDots();
    updateCarousel();
    startAutoSlide();
}

function initBlogFilter() {
    const pills = document.querySelectorAll('.blog-filter-pill');
    const cards = document.querySelectorAll('.blog-card[data-category]');
    if (!pills.length || !cards.length) return;

    pills.forEach(pill => {
        pill.addEventListener('click', () => {
            pills.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            const filter = pill.getAttribute('data-filter') || 'all';
            cards.forEach(card => {
                const cat = card.getAttribute('data-category');
                const show = filter === 'all' || cat === filter;
                if (card instanceof HTMLElement) {
                    card.style.display = show ? 'flex' : 'none';
                }
            });
        });
    });
}

function initGbpChecklist() {
    const root = document.querySelector('[data-audit-root]');
    if (!root) return;

    const lang = root.getAttribute('data-lang') || 'vi';
    const storageKey = `easy-gbp-checklist-v1-${lang}`;
    const urlKey = 'easy-gbp-business-url-v1';
    const checkboxes = Array.from(root.querySelectorAll('[data-audit-checkbox]'));
    const scoreEl = root.querySelector('[data-audit-score]');
    const scoreRing = root.querySelector('[data-audit-score-ring]');
    const percentEl = root.querySelector('[data-audit-percent]');
    const progressEl = root.querySelector('[data-audit-progress]');
    const completedEl = root.querySelector('[data-audit-completed]');
    const remainingEl = root.querySelector('[data-audit-remaining]');
    const urgentEl = root.querySelector('[data-audit-urgent]');
    const resetButton = root.querySelector('[data-audit-reset]');
    const urlInput = root.querySelector('#gbpBusinessUrl');
    const saveUrlButton = root.querySelector('[data-audit-save-url]');
    const saveUrlStatus = root.querySelector('[data-audit-save-status]');

    const weights = { high: 3, medium: 2, optional: 1 };
    let auditStartTracked = false;
    const trackedMilestones = new Set();

    function readProgress() {
        try {
            const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
            return Array.isArray(saved) ? new Set(saved) : new Set();
        } catch (_) {
            return new Set();
        }
    }

    const savedProgress = readProgress();
    checkboxes.forEach((checkbox) => {
        checkbox.checked = savedProgress.has(checkbox.value);
    });

    if (urlInput) {
        urlInput.value = localStorage.getItem(urlKey) || '';
    }

    function updateAudit() {
        let earnedWeight = 0;
        let totalWeight = 0;
        let completed = 0;
        let urgentRemaining = 0;
        const completedIds = [];

        checkboxes.forEach((checkbox) => {
            const item = checkbox.closest('.audit-item');
            const priority = item ? item.getAttribute('data-priority') : 'optional';
            const weight = weights[priority] || 1;
            totalWeight += weight;

            if (checkbox.checked) {
                completed += 1;
                earnedWeight += weight;
                completedIds.push(checkbox.value);
            } else if (priority === 'high') {
                urgentRemaining += 1;
            }
        });

        const score = totalWeight ? Math.round((earnedWeight / totalWeight) * 100) : 0;
        const percent = checkboxes.length ? Math.round((completed / checkboxes.length) * 100) : 0;

        if (scoreEl) scoreEl.textContent = String(score);
        if (scoreRing) scoreRing.style.setProperty('--score', `${score * 3.6}deg`);
        if (percentEl) percentEl.textContent = `${percent}%`;
        if (progressEl) progressEl.style.width = `${percent}%`;
        if (completedEl) completedEl.textContent = String(completed);
        if (remainingEl) remainingEl.textContent = String(checkboxes.length - completed);
        if (urgentEl) urgentEl.textContent = String(urgentRemaining);

        root.querySelectorAll('[data-audit-group]').forEach((group) => {
            const groupDone = group.querySelector('[data-audit-group-done]');
            const checked = group.querySelectorAll('[data-audit-checkbox]:checked').length;
            if (groupDone) groupDone.textContent = String(checked);
        });

        localStorage.setItem(storageKey, JSON.stringify(completedIds));
    }

    checkboxes.forEach((checkbox) => checkbox.addEventListener('change', () => {
        updateAudit();
        const checkedCount = checkboxes.filter((c) => c.checked).length;
        const pct = checkboxes.length ? Math.round((checkedCount / checkboxes.length) * 100) : 0;
        const scoreVal = scoreEl ? parseInt(scoreEl.textContent || '0', 10) : 0;

        if (!auditStartTracked && checkedCount > 0) {
            auditStartTracked = true;
            trackGaEvent('gbp_audit_start', { completed_count: checkedCount });
        }

        [25, 50, 100].forEach((milestone) => {
            if (pct >= milestone && !trackedMilestones.has(milestone)) {
                trackedMilestones.add(milestone);
                trackGaEvent('gbp_audit_milestone', {
                    milestone_percent: milestone,
                    audit_score: scoreVal,
                });
            }
        });
    }));

    if (resetButton) {
        resetButton.addEventListener('click', () => {
            const message = root.getAttribute('data-reset-confirm') || 'Reset checklist?';
            if (!window.confirm(message)) return;
            checkboxes.forEach((checkbox) => { checkbox.checked = false; });
            localStorage.removeItem(storageKey);
            updateAudit();
        });
    }

    if (saveUrlButton && urlInput) {
        saveUrlButton.addEventListener('click', () => {
            const value = urlInput.value.trim();
            if (value && !urlInput.checkValidity()) {
                urlInput.reportValidity();
                return;
            }
            localStorage.setItem(urlKey, value);
            if (value) {
                trackGaEvent('gbp_audit_save_url', { has_url: true });
            }
            if (saveUrlStatus) {
                saveUrlStatus.classList.add('is-visible');
                window.setTimeout(() => saveUrlStatus.classList.remove('is-visible'), 2600);
            }
        });
    }

    updateAudit();
}
