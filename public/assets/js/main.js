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
    const checkboxes = Array.from(root.querySelectorAll('[data-audit-checkbox]'));
    const scoreEl = root.querySelector('[data-audit-score]');
    const scoreRing = root.querySelector('[data-audit-score-ring]');
    const percentEl = root.querySelector('[data-audit-percent]');
    const progressEl = root.querySelector('[data-audit-progress]');
    const completedEl = root.querySelector('[data-audit-completed]');
    const remainingEl = root.querySelector('[data-audit-remaining]');
    const urgentEl = root.querySelector('[data-audit-urgent]');
    const resetButton = root.querySelector('[data-audit-reset]');

    const codeForm = root.querySelector('[data-audit-code-form]');
    const codeInput = root.querySelector('#gbpAccessCode');
    const codeBtn = root.querySelector('[data-audit-code-btn]');
    const codeStatus = root.querySelector('[data-audit-code-status]');

    const liveResultBox = root.querySelector('[data-audit-live-result]');
    const shopNameEl = root.querySelector('[data-audit-shop-name]');
    const customerTypeEl = root.querySelector('[data-audit-customer-type]');
    const shopAddressEl = root.querySelector('[data-audit-shop-address]');
    const mapsLinkEl = root.querySelector('[data-audit-maps-link]');
    const metricRatingEl = root.querySelector('[data-audit-metric-rating]');
    const metricReviewsEl = root.querySelector('[data-audit-metric-reviews]');
    const metricPhotosEl = root.querySelector('[data-audit-metric-photos]');
    const metricAutoEl = root.querySelector('[data-audit-metric-auto]');
    const easyNoteBox = root.querySelector('[data-audit-easy-note]');
    const easyNoteTextEl = root.querySelector('[data-audit-easy-note-text]');

    // Always clear legacy saved progress so every visit starts completely fresh
    try {
        localStorage.removeItem('easy-gbp-checklist-v1-vi');
        localStorage.removeItem('easy-gbp-checklist-v1-en');
        localStorage.removeItem('easy-gbp-business-url-v1');
    } catch (_) {}

    checkboxes.forEach((checkbox) => {
        checkbox.checked = false;
    });

    const weights = { high: 3, medium: 2, optional: 1 };
    let auditStartTracked = false;
    const trackedMilestones = new Set();

    function clearAutoMarkers() {
        root.querySelectorAll('[data-audit-auto-badge]').forEach((badge) => {
            badge.hidden = true;
            badge.textContent = '';
            badge.classList.remove('audit-auto-badge--pass', 'audit-auto-badge--fail');
        });
        root.querySelectorAll('[data-audit-auto-detail]').forEach((detail) => {
            detail.hidden = true;
            detail.textContent = '';
            detail.classList.remove('audit-auto-detail--pass', 'audit-auto-detail--fail');
        });
        if (liveResultBox) liveResultBox.hidden = true;
    }

    function setCodeStatus(message, type = '') {
        if (!codeStatus) return;
        codeStatus.textContent = message;
        codeStatus.classList.remove('is-error', 'is-success');
        if (type === 'error') codeStatus.classList.add('is-error');
        if (type === 'success') codeStatus.classList.add('is-success');
    }

    function updateAudit() {
        let earnedWeight = 0;
        let totalWeight = 0;
        let completed = 0;
        let urgentRemaining = 0;

        checkboxes.forEach((checkbox) => {
            const item = checkbox.closest('.audit-item');
            const priority = item ? item.getAttribute('data-priority') : 'optional';
            const weight = weights[priority] || 1;
            totalWeight += weight;

            if (checkbox.checked) {
                completed += 1;
                earnedWeight += weight;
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
    }

    function applyAutoCheckResult(data) {
        clearAutoMarkers();
        checkboxes.forEach((checkbox) => {
            checkbox.checked = false;
        });

        const checks = data.checks || {};
        const passLabel = root.getAttribute('data-auto-pass') || 'Auto: Passed';
        const failLabel = root.getAttribute('data-auto-fail') || 'Auto: Needs Fix';

        Object.entries(checks).forEach(([itemId, info]) => {
            const itemEl = root.querySelector(`.audit-item[data-item-id="${itemId}"]`);
            if (!itemEl) return;
            const checkbox = itemEl.querySelector('[data-audit-checkbox]');
            const badge = itemEl.querySelector('[data-audit-auto-badge]');
            const detail = itemEl.querySelector('[data-audit-auto-detail]');

            if (checkbox && info && typeof info.passed === 'boolean') {
                checkbox.checked = info.passed;
            }
            if (badge && info && typeof info.passed === 'boolean') {
                badge.hidden = false;
                badge.textContent = info.passed ? passLabel : failLabel;
                badge.classList.add(info.passed ? 'audit-auto-badge--pass' : 'audit-auto-badge--fail');
            }
            if (detail && info && info.detail) {
                detail.hidden = false;
                detail.textContent = info.detail;
                detail.classList.add(info.passed ? 'audit-auto-detail--pass' : 'audit-auto-detail--fail');
            }
        });

        // Open groups that have failed auto checks so client sees issues immediately
        root.querySelectorAll('[data-audit-group]').forEach((group) => {
            if (group.querySelector('.audit-auto-badge--fail')) {
                group.open = true;
            }
        });

        const place = data.place || {};
        const summary = data.summary || {};

        if (shopNameEl) shopNameEl.textContent = place.name || data.shopName || 'Google Business Profile';
        if (shopAddressEl) shopAddressEl.textContent = place.address || '';

        if (customerTypeEl) {
            if (data.customerType) {
                customerTypeEl.textContent = data.customerType;
                customerTypeEl.hidden = false;
            } else {
                customerTypeEl.hidden = true;
            }
        }

        if (mapsLinkEl) {
            const url = place.googleMapsUri || data.mapsUrl;
            if (url) {
                mapsLinkEl.setAttribute('href', url);
                mapsLinkEl.hidden = false;
            } else {
                mapsLinkEl.hidden = true;
            }
        }

        if (metricRatingEl) {
            metricRatingEl.textContent = typeof place.rating === 'number' ? `${place.rating.toFixed(1)} ★` : '—';
        }
        if (metricReviewsEl) {
            metricReviewsEl.textContent = typeof place.reviewCount === 'number' ? String(place.reviewCount) : '0';
        }
        if (metricPhotosEl) {
            const count = typeof place.photoCount === 'number' ? place.photoCount : 0;
            metricPhotosEl.textContent = count >= 10 ? '10+' : String(count);
        }
        if (metricAutoEl) {
            metricAutoEl.textContent = `${summary.autoPassed || 0}/${summary.autoTotal || 0}`;
        }

        if (easyNoteBox && easyNoteTextEl) {
            if (data.customNote && data.customNote.trim()) {
                easyNoteTextEl.textContent = data.customNote.trim();
                easyNoteBox.hidden = false;
            } else {
                easyNoteBox.hidden = true;
            }
        }

        if (liveResultBox) {
            liveResultBox.hidden = false;
        }

        updateAudit();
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
            clearAutoMarkers();
            if (codeInput) codeInput.value = '';
            setCodeStatus('');
            updateAudit();
        });
    }

    if (codeForm && codeInput && codeBtn) {
        codeForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const rawCode = codeInput.value.trim().toUpperCase();
            codeInput.value = rawCode;

            if (!rawCode) {
                setCodeStatus(root.getAttribute('data-code-empty') || 'Please enter your code.', 'error');
                codeInput.focus();
                return;
            }

            const loadingText = root.getAttribute('data-code-loading') || 'Scanning...';
            const submitText = root.getAttribute('data-code-submit') || 'Check';
            const genericError = root.getAttribute('data-code-error') || 'Unable to check right now.';

            codeBtn.disabled = true;
            codeBtn.textContent = loadingText;
            setCodeStatus(loadingText);

            try {
                const res = await fetch('/api/gbp-audit', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ code: rawCode, lang }),
                });

                const payload = await res.json().catch(() => ({}));
                if (!res.ok || !payload.ok) {
                    setCodeStatus(payload.error || genericError, 'error');
                    trackGaEvent('gbp_audit_code_check', { status: 'failed', reason: payload.code || String(res.status) });
                    return;
                }

                applyAutoCheckResult(payload);
                setCodeStatus(payload.statusMessage || '', 'success');
                trackGaEvent('gbp_audit_code_check', {
                    status: 'success',
                    customer_type: payload.customerType || 'unknown',
                    auto_passed: payload.summary ? payload.summary.autoPassed : 0,
                });
            } catch (_) {
                setCodeStatus(genericError, 'error');
                trackGaEvent('gbp_audit_code_check', { status: 'network_error' });
            } finally {
                codeBtn.disabled = false;
                codeBtn.textContent = submitText;
            }
        });
    }

    updateAudit();
}
