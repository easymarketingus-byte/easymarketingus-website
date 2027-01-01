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
    initNavDropdowns();
    initLangSwitcher();
    initCardSpotlight();
    initSmoothScroll();
    initScrollReveal();
    initCounters();
    initTestiCarousel();
    initBlogFilter();
    initGbpChecklist();
    initDesignPrintShop();
    initFlowingJourney();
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
    if (link.closest('#dpcDetailView')) return 'design_print_detail';
    if (link.closest('[data-dp-root]')) return 'design_print_shop';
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
            const productName = link.getAttribute('data-dp-product') || undefined;
            const productCategory = link.getAttribute('data-dp-category') || undefined;
            trackGaEvent('click_messenger', {
                link_location: location,
                link_text: linkText,
                ...(productName ? { product_name: productName } : {}),
                ...(productCategory ? { product_category: productCategory } : {}),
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

        const ctaId = link.getAttribute('data-cta') || undefined;
        if (href.includes('/kiem-tra-google-maps') || href.includes('/en/google-maps-audit')) {
            trackGaEvent('click_maps_audit_cta', {
                link_location: location,
                link_text: linkText,
                target_path: href,
                ...(ctaId ? { cta_id: ctaId } : {}),
            });
            return;
        }

        if (ctaId) {
            trackGaEvent('click_internal_cta', {
                cta_id: ctaId,
                link_location: location,
                link_text: linkText,
                target_path: href,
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
        const threshold = document.body.classList.contains('dp-cinema') ? window.innerHeight * 0.28 : 80;
        header.classList.toggle('scrolled', y > threshold);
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
        '.stats-row', '.cta-inner', '.blog-card',
        '.dp-split-card', '.dp-product-card', '.dp-material-card', '.dp-standard-card'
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
    const metricPostsEl = root.querySelector('[data-audit-metric-posts]');
    const metricAutoEl = root.querySelector('[data-audit-metric-auto]');
    const easyNoteBox = root.querySelector('[data-audit-easy-note]');
    const easyNoteTextEl = root.querySelector('[data-audit-easy-note-text]');
    const saveMsgEl = root.querySelector('[data-audit-save-msg]');
    const saveProgressBtn = root.querySelector('[data-audit-save-progress]');
    const rescanBtn = root.querySelector('[data-audit-rescan]');

    // Always clear legacy browser storage so each fresh page load starts clean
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
    let activeCode = '';
    let saveTimer = null;
    let isApplyingAuto = false;

    function setSaveStatus(message, type = '') {
        if (!saveMsgEl) return;
        saveMsgEl.textContent = message;
        saveMsgEl.classList.remove('is-success', 'is-error');
        if (type === 'success') saveMsgEl.classList.add('is-success');
        if (type === 'error') saveMsgEl.classList.add('is-error');
    }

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
        setSaveStatus('');
    }

    function setCodeStatus(message, type = '') {
        if (!codeStatus) return;
        codeStatus.textContent = message;
        codeStatus.classList.remove('is-error', 'is-success');
        if (type === 'error') codeStatus.classList.add('is-error');
        if (type === 'success') codeStatus.classList.add('is-success');
    }

    function computeAuditSnapshot() {
        let earnedWeight = 0;
        let totalWeight = 0;
        let completed = 0;
        let urgentRemaining = 0;
        const checkedIds = [];

        checkboxes.forEach((checkbox) => {
            const item = checkbox.closest('.audit-item');
            const priority = item ? item.getAttribute('data-priority') : 'optional';
            const weight = weights[priority] || 1;
            totalWeight += weight;

            if (checkbox.checked) {
                completed += 1;
                earnedWeight += weight;
                checkedIds.push(checkbox.value);
            } else if (priority === 'high') {
                urgentRemaining += 1;
            }
        });

        const score = totalWeight ? Math.round((earnedWeight / totalWeight) * 100) : 0;
        const percent = checkboxes.length ? Math.round((completed / checkboxes.length) * 100) : 0;

        return { score, percent, completed, remaining: checkboxes.length - completed, urgentRemaining, checkedIds };
    }

    function updateAudit() {
        const snap = computeAuditSnapshot();

        if (scoreEl) scoreEl.textContent = String(snap.score);
        if (scoreRing) scoreRing.style.setProperty('--score', `${snap.score * 3.6}deg`);
        if (percentEl) percentEl.textContent = `${snap.percent}%`;
        if (progressEl) progressEl.style.width = `${snap.percent}%`;
        if (completedEl) completedEl.textContent = String(snap.completed);
        if (remainingEl) remainingEl.textContent = String(snap.remaining);
        if (urgentEl) urgentEl.textContent = String(snap.urgentRemaining);

        root.querySelectorAll('[data-audit-group]').forEach((group) => {
            const groupDone = group.querySelector('[data-audit-group-done]');
            const checked = group.querySelectorAll('[data-audit-checkbox]:checked').length;
            if (groupDone) groupDone.textContent = String(checked);
        });

        return snap;
    }

    async function saveProgressToSheet(manualTrigger = false) {
        if (!activeCode) return;
        const snap = computeAuditSnapshot();
        const savingText = root.getAttribute('data-saving-text') || 'Saving...';
        const saveBtnLabel = root.getAttribute('data-save-btn') || 'Save Progress';

        setSaveStatus(savingText);
        if (saveProgressBtn && manualTrigger) {
            saveProgressBtn.disabled = true;
            saveProgressBtn.textContent = savingText;
        }

        try {
            const res = await fetch('/api/gbp-audit/save', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    code: activeCode,
                    checkedIds: snap.checkedIds,
                    totalScore: snap.score,
                    completedCount: snap.completed,
                    totalCount: checkboxes.length,
                    lang,
                }),
            });
            const payload = await res.json().catch(() => ({}));
            if (!res.ok || !payload.ok) {
                setSaveStatus(payload.error || 'Could not save progress.', 'error');
                return;
            }
            setSaveStatus(`✓ ${payload.message || 'Saved'}`, 'success');
            if (manualTrigger) {
                trackGaEvent('gbp_audit_save_progress', {
                    code_active: true,
                    total_score: snap.score,
                    completed_count: snap.completed,
                });
            }
        } catch (_) {
            setSaveStatus(lang === 'vi' ? 'Lỗi mạng khi lưu tiến độ.' : 'Network error while saving.', 'error');
        } finally {
            if (saveProgressBtn && manualTrigger) {
                saveProgressBtn.disabled = false;
                saveProgressBtn.textContent = saveBtnLabel;
            }
        }
    }

    function scheduleSaveProgress() {
        if (!activeCode || isApplyingAuto) return;
        if (saveTimer) clearTimeout(saveTimer);
        setSaveStatus(root.getAttribute('data-saving-text') || 'Saving...');
        saveTimer = setTimeout(() => {
            saveProgressToSheet(false);
        }, 900);
    }

    function applyAutoCheckResult(data) {
        isApplyingAuto = true;
        clearAutoMarkers();

        activeCode = (data.code || '').trim().toUpperCase();
        const savedSet = new Set(Array.isArray(data.savedCheckedIds) ? data.savedCheckedIds : []);

        // Start from saved progress for this specific Access Code
        checkboxes.forEach((checkbox) => {
            checkbox.checked = savedSet.has(checkbox.value);
        });

        const checks = data.checks || {};
        const passLabel = root.getAttribute('data-auto-pass') || 'Auto: Passed';
        const failLabel = root.getAttribute('data-auto-fail') || 'Auto: Needs Fix';

        let newlyUpgradedByAuto = false;

        Object.entries(checks).forEach(([itemId, info]) => {
            const itemEl = root.querySelector(`.audit-item[data-item-id="${itemId}"]`);
            if (!itemEl || !info || typeof info.passed !== 'boolean') return;
            const checkbox = itemEl.querySelector('[data-audit-checkbox]');
            const badge = itemEl.querySelector('[data-audit-auto-badge]');
            const detail = itemEl.querySelector('[data-audit-auto-detail]');

            if (checkbox) {
                if (info.passed) {
                    if (!checkbox.checked) newlyUpgradedByAuto = true;
                    checkbox.checked = true;
                } else if (!savedSet.has(itemId)) {
                    checkbox.checked = false;
                }
            }
            if (badge) {
                badge.hidden = false;
                badge.textContent = info.passed ? passLabel : failLabel;
                badge.classList.add(info.passed ? 'audit-auto-badge--pass' : 'audit-auto-badge--fail');
            }
            if (detail && info.detail) {
                detail.hidden = false;
                detail.textContent = info.detail;
                detail.classList.add(info.passed ? 'audit-auto-detail--pass' : 'audit-auto-detail--fail');
            }
        });

        // Open groups that still have failed auto checks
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
        if (metricPostsEl) {
            const pCount = typeof place.postsCount === 'number' ? place.postsCount : 0;
            const activeLabel = root.getAttribute('data-posts-active') || 'Active';
            const noneLabel = root.getAttribute('data-posts-none') || 'None';
            metricPostsEl.textContent = pCount > 0 ? activeLabel : noneLabel;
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

        const snap = updateAudit();
        isApplyingAuto = false;

        if (newlyUpgradedByAuto || savedSet.size === 0) {
            saveProgressToSheet(false);
        } else {
            setSaveStatus(
                lang === 'vi'
                    ? `✓ Đã khôi phục ${savedSet.size} mục đã lưu (${snap.score}/100) cho mã ${activeCode}.`
                    : `✓ Restored ${savedSet.size} saved checks (${snap.score}/100) for ${activeCode}.`,
                'success'
            );
        }
    }

    async function runCodeScan(rawCode) {
        const loadingText = root.getAttribute('data-code-loading') || 'Scanning...';
        const submitText = root.getAttribute('data-code-submit') || 'Check';
        const genericError = root.getAttribute('data-code-error') || 'Unable to check right now.';

        if (codeBtn) {
            codeBtn.disabled = true;
            codeBtn.textContent = loadingText;
        }
        if (rescanBtn) rescanBtn.disabled = true;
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
            if (codeBtn) {
                codeBtn.disabled = false;
                codeBtn.textContent = submitText;
            }
            if (rescanBtn) rescanBtn.disabled = false;
        }
    }

    checkboxes.forEach((checkbox) => checkbox.addEventListener('change', () => {
        const snap = updateAudit();
        scheduleSaveProgress();

        if (!auditStartTracked && snap.completed > 0) {
            auditStartTracked = true;
            trackGaEvent('gbp_audit_start', { completed_count: snap.completed });
        }

        [25, 50, 100].forEach((milestone) => {
            if (snap.percent >= milestone && !trackedMilestones.has(milestone)) {
                trackedMilestones.add(milestone);
                trackGaEvent('gbp_audit_milestone', {
                    milestone_percent: milestone,
                    audit_score: snap.score,
                });
            }
        });
    }));

    if (saveProgressBtn) {
        saveProgressBtn.addEventListener('click', () => {
            if (saveTimer) clearTimeout(saveTimer);
            saveProgressToSheet(true);
        });
    }

    if (rescanBtn) {
        rescanBtn.addEventListener('click', () => {
            if (!activeCode) return;
            runCodeScan(activeCode);
        });
    }

    if (resetButton) {
        resetButton.addEventListener('click', () => {
            const message = root.getAttribute('data-reset-confirm') || 'Reset checklist?';
            if (!window.confirm(message)) return;
            if (saveTimer) clearTimeout(saveTimer);
            activeCode = '';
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

            await runCodeScan(rawCode);
        });
    }

    updateAudit();
}

function initNavDropdowns() {
    const dropdowns = Array.from(document.querySelectorAll('[data-nav-dropdown]'));
    if (!dropdowns.length) return;

    dropdowns.forEach((dropdown) => {
        const toggleBtn = dropdown.querySelector('.nav-dropdown-toggle');
        if (!toggleBtn) return;

        toggleBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const isOpen = dropdown.classList.toggle('open');
            toggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        });
    });

    document.addEventListener('click', (e) => {
        const target = e.target;
        dropdowns.forEach((dropdown) => {
            if (target instanceof Node && dropdown.contains(target)) return;
            dropdown.classList.remove('open');
            const toggleBtn = dropdown.querySelector('.nav-dropdown-toggle');
            if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'false');
        });
    });

    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        dropdowns.forEach((dropdown) => {
            dropdown.classList.remove('open');
            const toggleBtn = dropdown.querySelector('.nav-dropdown-toggle');
            if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'false');
        });
    });
}

function initDesignPrintShop() {
    const root = document.querySelector('[data-dp-root]');
    if (!root) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    // ─── 1. CUSTOM TACTILE CURSOR (Desktop fine-pointer only) ───
    const cursorEl = root.querySelector('[data-dpc-cursor]');
    const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (cursorEl instanceof HTMLElement && isFinePointer && !prefersReduced) {
        if (window.location.search.includes('rec')) {
            document.body.classList.add('dpc-rec');
        }
        document.body.classList.add('dpc-has-cursor');
        let cx = -100;
        let cy = -100;
        let visible = false;

        document.addEventListener('pointermove', (e) => {
            cx = e.clientX;
            cy = e.clientY;
            cursorEl.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
            if (!visible) {
                visible = true;
                cursorEl.classList.add('is-visible');
            }
            const target = e.target;
            const clickable =
                target instanceof Element &&
                Boolean(target.closest('a, button, summary, [data-dpc-card], [data-dpc-thumb], [data-dpc-field], .dp-journey-node'));
            cursorEl.classList.toggle('is-hover', clickable);
        }, { passive: true });

        document.addEventListener('pointerdown', () => cursorEl.classList.add('is-down'));
        document.addEventListener('pointerup', () => cursorEl.classList.remove('is-down'));
        document.addEventListener('pointerleave', () => {
            visible = false;
            cursorEl.classList.remove('is-visible', 'is-down', 'is-hover');
        });
    }

    // ─── 2. CINEMATIC 3-SLIDE HERO + MISTY WIPE + CONCENTRIC RING RAIL ───
    const hero = root.querySelector('[data-dpc-hero]');
    const slidesWrap = root.querySelector('[data-dpc-slides]');
    const slideEls = Array.from(root.querySelectorAll('[data-dpc-slide]'));
    const mistEl = root.querySelector('[data-dpc-mist]');
    const cloudsBottom = root.querySelector('[data-dpc-clouds-bottom]');
    const cloudsTop = root.querySelector('[data-dpc-clouds-top]');
    const rail = root.querySelector('[data-dpc-rail]');
    const ringInner = root.querySelector('[data-dpc-ring-inner]');
    const ringOuter = root.querySelector('[data-dpc-ring-outer]');
    const connector = root.querySelector('[data-dpc-connector]');
    const caption = root.querySelector('[data-dpc-caption]');
    const capTitle = root.querySelector('[data-dpc-cap-title]');
    const capDesc = root.querySelector('[data-dpc-cap-desc]');
    const thumbs = Array.from(root.querySelectorAll('[data-dpc-thumb]'));
    const slidesPayloadEl = document.getElementById('dpcSlidesPayload');

    let slidesMeta = [];
    try {
        slidesMeta = JSON.parse(slidesPayloadEl?.textContent || '[]');
    } catch (_) {
        slidesMeta = [];
    }

    let activeSlide = 0;
    let isWiping = false;
    let autoTimer = null;
    let kenStart = performance.now();
    let mouseX = 0;
    let mouseY = 0;
    let detailOpen = false;

    function layoutRail(activeIdx) {
        if (!(hero instanceof HTMLElement) || !thumbs.length) return;
        const vw = hero.clientWidth || window.innerWidth;
        const vh = hero.clientHeight || window.innerHeight;
        const isSmall = vw <= 640;

        let activeSize = isSmall
            ? Math.max(62, Math.min(82, vw * 0.18))
            : Math.max(82, Math.min(136, vw * 0.084));
        let inactiveSize = isSmall
            ? Math.max(36, Math.min(46, vw * 0.1))
            : Math.max(40, Math.min(64, vw * 0.04));
        let gap = Math.max(8, vw * 0.008);
        const centerX = vw * 0.86;

        // Measure the floating search bar so thumbnails & caption NEVER collide with title OR search bar
        const barEl = root.querySelector('[data-dpc-search-wrap]');
        const searchTop = barEl instanceof HTMLElement && barEl.offsetTop > 0
            ? barEl.offsetTop
            : vh * 0.72;
        const titleSafeTop = isSmall ? Math.max(168, vh * 0.28) : Math.max(174, vh * 0.25);
        const maxBottom = Math.max(titleSafeTop + 140, searchTop - (isSmall ? 18 : 24));
        let totalStackH = activeSize + inactiveSize * 2 + gap * 2;
        const availableH = maxBottom - titleSafeTop;

        if (!isSmall && availableH < totalStackH) {
            const scale = Math.max(0.72, availableH / totalStackH);
            activeSize *= scale;
            inactiveSize *= scale;
            gap *= scale;
            totalStackH = activeSize + inactiveSize * 2 + gap * 2;
        }

        let curY = titleSafeTop + Math.max(0, (availableH - totalStackH) * 0.42);

        let activeCenterY = curY + activeSize / 2;

        // DOM order of thumbnails: top = slide 2, middle = slide 1, bottom = slide 0
        thumbs.forEach((btn) => {
            if (!(btn instanceof HTMLElement)) return;
            const sIdx = parseInt(btn.getAttribute('data-dpc-thumb') || '0', 10);
            const isAct = sIdx === activeIdx;
            const size = isAct ? activeSize : inactiveSize;
            btn.classList.toggle('is-active', isAct);
            btn.style.width = `${size}px`;
            btn.style.height = `${size}px`;
            btn.style.left = `${centerX - size / 2}px`;
            btn.style.top = `${curY}px`;
            if (isAct) {
                activeCenterY = curY + size / 2;
            }
            curY += size + gap;
        });

        // Concentric rings centered on active thumbnail
        const innerD = activeSize + vw * (isSmall ? 0.12 : 0.1);
        const outerD = activeSize + vw * (isSmall ? 0.25 : 0.216);
        if (ringInner instanceof HTMLElement) {
            ringInner.style.left = `${centerX}px`;
            ringInner.style.top = `${activeCenterY}px`;
            ringInner.style.width = `${innerD}px`;
            ringInner.style.height = `${innerD}px`;
        }
        if (ringOuter instanceof HTMLElement) {
            ringOuter.style.left = `${centerX}px`;
            ringOuter.style.top = `${activeCenterY}px`;
            ringOuter.style.width = `${outerD}px`;
            ringOuter.style.height = `${outerD}px`;
        }

        // Connector bar & Editorial Caption anchored left of active thumbnail
        const connLen = Math.max(40, vw * 0.047);
        const connGap = vw * 0.008;
        const connRight = centerX - activeSize / 2 - connGap;
        const connLeft = connRight - connLen;

        if (connector instanceof HTMLElement) {
            connector.style.width = `${connLen}px`;
            connector.style.left = `${connLeft}px`;
            connector.style.top = `${activeCenterY - 1.5}px`;
        }
        if (caption instanceof HTMLElement) {
            const capRightDist = vw - connLeft + Math.max(16, vw * 0.014);
            caption.style.right = `${capRightDist}px`;
            caption.style.top = `${activeCenterY}px`;
        }
    }

    function updateCaptionText(idx) {
        const meta = slidesMeta[idx];
        if (!meta) return;
        if (capTitle) capTitle.textContent = meta.captionTitle || '';
        if (capDesc) capDesc.textContent = meta.captionDesc || '';
    }

    function goToSlide(nextIdx) {
        if (isWiping || nextIdx === activeSlide || !slideEls[nextIdx]) return;
        const fromEl = slideEls[activeSlide];
        const toEl = slideEls[nextIdx];
        if (!(fromEl instanceof HTMLElement) || !(toEl instanceof HTMLElement)) return;

        isWiping = true;
        const fromPhoto = fromEl.querySelector('.dpc-slide-photo');
        const toPhoto = toEl.querySelector('.dpc-slide-photo');

        // Reflow rail & hide connector/caption before revealing new caption
        layoutRail(nextIdx);
        if (connector) connector.classList.remove('is-shown');
        if (caption) caption.classList.remove('is-shown');

        if (prefersReduced) {
            fromEl.classList.remove('is-current');
            toEl.classList.add('is-current');
            activeSlide = nextIdx;
            updateCaptionText(nextIdx);
            if (connector) connector.classList.add('is-shown');
            if (caption) caption.classList.add('is-shown');
            isWiping = false;
            return;
        }

        // Ensure words inside incoming slide are fully risen during wipe
        toEl.querySelectorAll('.dpc-word').forEach((w) => {
            if (w instanceof HTMLElement) w.style.transform = 'translateY(0)';
        });

        toEl.classList.add('is-incoming');
        const duration = 1250;
        const start = performance.now();

        setTimeout(() => {
            updateCaptionText(nextIdx);
            if (connector) connector.classList.add('is-shown');
            if (caption) caption.classList.add('is-shown');
        }, 650);

        function tick(now) {
            const rawT = Math.min((now - start) / duration, 1);
            const p = easeInOutCubic(rawT);

            // Soft right-to-left misty mask wipe (photo + giant frosted title wipe together!)
            const p1 = p * 135 - 35;
            const p2 = p * 135;
            const mid = (p1 + p2) * 0.5;
            const maskGrad = `linear-gradient(to left, #000 ${p1.toFixed(2)}%, rgba(0,0,0,0.6) ${mid.toFixed(2)}%, transparent ${p2.toFixed(2)}%)`;
            toEl.style.maskImage = maskGrad;
            toEl.style.webkitMaskImage = maskGrad;

            if (toPhoto instanceof HTMLElement) {
                const sc = 1.12 - 0.08 * p;
                const tx = 2 - 2 * p;
                toPhoto.style.transform = `translate3d(${tx.toFixed(3)}%, 0, 0) scale(${sc.toFixed(4)})`;
            }
            if (fromPhoto instanceof HTMLElement) {
                const sc = 1.04 + 0.05 * p;
                const tx = -2 * p;
                fromPhoto.style.transform = `translate3d(${tx.toFixed(3)}%, 0, 0) scale(${sc.toFixed(4)})`;
            }
            if (mistEl instanceof HTMLElement) {
                const mistLeft = 100 - p * 100;
                const mistOp = Math.sin(Math.PI * rawT) * 0.95;
                mistEl.style.left = `${mistLeft.toFixed(2)}%`;
                mistEl.style.opacity = mistOp.toFixed(3);
            }

            if (rawT < 1) {
                requestAnimationFrame(tick);
            } else {
                fromEl.classList.remove('is-current');
                if (fromPhoto instanceof HTMLElement) fromPhoto.style.transform = 'scale(1.04)';
                toEl.classList.remove('is-incoming');
                toEl.classList.add('is-current');
                toEl.style.maskImage = '';
                toEl.style.webkitMaskImage = '';
                if (toPhoto instanceof HTMLElement) toPhoto.style.transform = 'scale(1.04)';
                if (mistEl instanceof HTMLElement) mistEl.style.opacity = '0';

                activeSlide = nextIdx;
                kenStart = performance.now();
                isWiping = false;
            }
        }

        requestAnimationFrame(tick);
    }

    function startAutoSlides() {
        if (prefersReduced || slideEls.length < 2) return;
        if (autoTimer) clearInterval(autoTimer);
        autoTimer = setInterval(() => {
            if (detailOpen || document.hidden || isWiping) return;
            goToSlide((activeSlide + 1) % slideEls.length);
        }, 5200);
    }

    thumbs.forEach((btn) => {
        btn.addEventListener('click', () => {
            const targetIdx = parseInt(btn.getAttribute('data-dpc-thumb') || '0', 10);
            if (targetIdx === activeSlide) return;
            startAutoSlides();
            goToSlide(targetIdx);
        });
    });

    // Subtle Ken Burns + Pointer Parallax on active hero photo
    if (hero instanceof HTMLElement && !prefersReduced) {
        hero.addEventListener('pointermove', (e) => {
            const rect = hero.getBoundingClientRect();
            mouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
            mouseY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        }, { passive: true });

        function kenLoop(now) {
            if (!isWiping && !detailOpen && window.scrollY < window.innerHeight * 1.1) {
                const curPhoto = slideEls[activeSlide]?.querySelector('.dpc-slide-photo');
                if (curPhoto instanceof HTMLElement) {
                    const elapsedSec = Math.min((now - kenStart) / 1000, 12);
                    const sc = 1.04 + elapsedSec * 0.0035;
                    const px = -mouseX * 0.6;
                    const py = -mouseY * 0.5;
                    curPhoto.style.transform = `translate3d(${px.toFixed(3)}%, ${py.toFixed(3)}%, 0) scale(${sc.toFixed(4)})`;
                }
            }
            requestAnimationFrame(kenLoop);
        }
        requestAnimationFrame(kenLoop);
    }

    // Intro Choreography + Initial Rail Geometry
    if (hero instanceof HTMLElement) {
        layoutRail(0);
        window.addEventListener('resize', () => layoutRail(activeSlide));

        if (prefersReduced) {
            hero.classList.add('is-intro-done');
            if (connector) connector.classList.add('is-shown');
            if (caption) caption.classList.add('is-shown');
        } else {
            hero.classList.add('is-intro-ready');
            // Stagger title words
            slideEls[0]?.querySelectorAll('.dpc-word').forEach((w, i) => {
                if (w instanceof HTMLElement) w.style.transitionDelay = `${i * 90}ms`;
            });
            thumbs.forEach((btn, i) => {
                if (btn instanceof HTMLElement) btn.style.transitionDelay = `${320 + i * 130}ms`;
            });

            setTimeout(() => {
                hero.classList.remove('is-intro-ready');
                hero.classList.add('is-intro-done');
                // Clear intro delays on thumbs after entrance so slide switching stays snappy
                setTimeout(() => {
                    thumbs.forEach((btn) => {
                        if (btn instanceof HTMLElement) btn.style.transitionDelay = '0ms';
                    });
                }, 1050);
            }, 220);

            setTimeout(() => {
                if (connector) connector.classList.add('is-shown');
                if (caption) caption.classList.add('is-shown');
            }, 860);
        }

        startAutoSlides();
    }

    // ─── 3. SCROLL CHOREOGRAPHY (Clouds rise, hero lags, rail fades, header transitions) ───
    const headerEl = document.getElementById('header');
    let scrollTicking = false;

    function updateScrollEffects() {
        scrollTicking = false;
        const y = window.scrollY;
        const vh = window.innerHeight || 800;

        if (headerEl) {
            headerEl.classList.toggle('dpc-header-solid', detailOpen || y > vh * 0.28);
        }
        if (prefersReduced || detailOpen) return;

        if (y <= vh * 1.4) {
            if (slidesWrap instanceof HTMLElement) {
                slidesWrap.style.transform = `translate3d(0, ${(y * 0.42).toFixed(1)}px, 0)`;
            }
            if (cloudsBottom instanceof HTMLElement) {
                const cScale = 1 + (0.34 * y) / vh;
                cloudsBottom.style.transform = `translate3d(0, ${(-y * 0.36).toFixed(1)}px, 0) scale(${cScale.toFixed(4)})`;
            }
            if (cloudsTop instanceof HTMLElement) {
                const topOp = Math.min(1, y / (0.45 * vh));
                cloudsTop.style.opacity = topOp.toFixed(3);
                cloudsTop.style.transform = `translate3d(0, ${(-y * 0.14).toFixed(1)}px, 0)`;
            }
            if (rail instanceof HTMLElement) {
                const railOp = Math.max(0, 1 - y / (0.5 * vh));
                rail.style.opacity = railOp.toFixed(3);
                rail.style.transform = `translate3d(0, ${(y * 0.2).toFixed(1)}px, 0)`;
            }
        }
    }

    window.addEventListener('scroll', () => {
        if (!scrollTicking) {
            scrollTicking = true;
            requestAnimationFrame(updateScrollEffects);
        }
    }, { passive: true });
    updateScrollEffects();

    // ─── 4. FLOATING SHOP COMMAND BAR POPOVERS & LIVE FILTERING ───
    const searchWrap = root.querySelector('[data-dpc-search-wrap]');
    const fields = Array.from(root.querySelectorAll('[data-dpc-field]'));
    const popovers = Array.from(root.querySelectorAll('[data-dpc-popover]'));
    const selectedFilterLabel = root.querySelector('[data-dpc-selected-filter]');
    const selectedIndustryLabel = root.querySelector('[data-dpc-selected-industry]');
    const filterChips = Array.from(root.querySelectorAll('[data-dpc-filter]'));
    const popFilterTriggers = Array.from(root.querySelectorAll('[data-dpc-filter-trigger]'));
    const cardsGrid = root.querySelector('[data-dpc-cards-grid]');
    const shopCards = Array.from(cardsGrid ? cardsGrid.querySelectorAll('[data-dpc-card]') : []);

    let activeIndustry = selectedIndustryLabel?.textContent?.trim() || '';

    function closeAllPopovers() {
        popovers.forEach((p) => {
            if (p instanceof HTMLElement) p.hidden = true;
        });
    }

    fields.forEach((field) => {
        field.addEventListener('click', (e) => {
            e.stopPropagation();
            const key = field.getAttribute('data-dpc-field');
            const targetPop = root.querySelector(`[data-dpc-popover="${key}"]`);
            const wasOpen = targetPop instanceof HTMLElement && !targetPop.hidden;

            fields.forEach((f) => f.classList.remove('is-raised'));
            field.classList.add('is-raised');
            closeAllPopovers();

            if (targetPop instanceof HTMLElement && !wasOpen) {
                targetPop.hidden = false;
            }
        });
    });

    document.addEventListener('click', (e) => {
        const t = e.target;
        if (searchWrap && t instanceof Node && searchWrap.contains(t)) return;
        closeAllPopovers();
    });

    function applyShopFilter(filterKey, labelText) {
        if (selectedFilterLabel && labelText) {
            selectedFilterLabel.textContent = labelText;
        }
        filterChips.forEach((chip) => {
            chip.classList.toggle('active', chip.getAttribute('data-dpc-filter') === filterKey);
        });
        popFilterTriggers.forEach((btn) => {
            btn.classList.toggle('active', btn.getAttribute('data-dpc-filter-trigger') === filterKey);
        });

        shopCards.forEach((card) => {
            if (!(card instanceof HTMLElement)) return;
            const cat = card.getAttribute('data-category');
            const fKey = card.getAttribute('data-filter-key');
            let show = true;
            if (filterKey && filterKey !== 'all') {
                if (filterKey.startsWith('cat:')) {
                    show = cat === filterKey.slice(4);
                } else {
                    show = fKey === filterKey;
                }
            }
            card.style.display = show ? '' : 'none';
            if (show) card.classList.add('is-visible');
        });
    }

    filterChips.forEach((chip) => {
        chip.addEventListener('click', () => {
            applyShopFilter(
                chip.getAttribute('data-dpc-filter') || 'all',
                chip.getAttribute('data-dpc-filter-label') || chip.textContent?.trim() || ''
            );
        });
    });

    popFilterTriggers.forEach((btn) => {
        btn.addEventListener('click', () => {
            applyShopFilter(
                btn.getAttribute('data-dpc-filter-trigger') || 'all',
                btn.getAttribute('data-dpc-filter-label') || btn.textContent?.trim() || ''
            );
            closeAllPopovers();
            const catalog = document.getElementById('dpc-catalog');
            if (catalog) catalog.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });

    root.querySelectorAll('[data-dpc-industry-opt]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const val = btn.getAttribute('data-dpc-industry-opt') || '';
            activeIndustry = val;
            if (selectedIndustryLabel) selectedIndustryLabel.textContent = val;
            root.querySelectorAll('[data-dpc-industry-opt]').forEach((b) => {
                b.classList.toggle('active', b === btn);
            });
            closeAllPopovers();
        });
    });

    const scrollCatalogBtn = root.querySelector('[data-dpc-scroll-catalog]');
    if (scrollCatalogBtn) {
        scrollCatalogBtn.addEventListener('click', () => {
            closeAllPopovers();
            const catalog = document.getElementById('dpc-catalog');
            if (catalog) catalog.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    }

    // ─── 5. STAGGERED PORTRAIT CARD ENTRANCE + HEART FAVORITES ───
    if (!prefersReduced && 'IntersectionObserver' in window && shopCards.length) {
        shopCards.forEach((card) => card.classList.add('is-staged'));
        const cardObs = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        cardObs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12 }
        );
        shopCards.forEach((card) => cardObs.observe(card));
    }

    const likedSet = new Set();
    function bindHeartButton(btn, productId) {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const liked = btn.classList.toggle('is-liked');
            btn.setAttribute('aria-pressed', liked ? 'true' : 'false');
            if (productId) {
                if (liked) likedSet.add(productId);
                else likedSet.delete(productId);
            }
        });
    }

    shopCards.forEach((card) => {
        const pid = card.getAttribute('data-product-id') || '';
        const heart = card.querySelector('[data-dpc-heart]');
        if (heart) bindHeartButton(heart, pid);
    });

    // ─── 5B. AUTO-ROTATING GALLERY CROSSFADE ON SHOP CARDS ───
    const cardActiveSrcMap = new Map();
    if (!prefersReduced && shopCards.length) {
        shopCards.forEach((card, cardIndex) => {
            const rawGallery = card.getAttribute('data-gallery');
            let imgs = [];
            try {
                imgs = JSON.parse(rawGallery || '[]');
            } catch (_) {
                imgs = [];
            }
            if (!Array.isArray(imgs) || imgs.length < 2) return;

            const imgA = card.querySelector('[data-dpc-card-img]');
            const imgB = card.querySelector('[data-dpc-card-img-alt]');
            if (!(imgA instanceof HTMLImageElement) || !(imgB instanceof HTMLImageElement)) return;

            let idx = 0;
            let showingA = true;
            let isHovered = false;
            cardActiveSrcMap.set(card, imgs[0]);

            card.addEventListener('mouseenter', () => { isHovered = true; });
            card.addEventListener('mouseleave', () => { isHovered = false; });

            const intervalMs = 3400 + (cardIndex % 4) * 550;
            const startDelay = 1200 + cardIndex * 450;

            setTimeout(() => {
                setInterval(() => {
                    if (isHovered || detailOpen || document.hidden) return;
                    if (card instanceof HTMLElement && card.style.display === 'none') return;

                    idx = (idx + 1) % imgs.length;
                    const nextSrc = imgs[idx];
                    cardActiveSrcMap.set(card, nextSrc);

                    if (showingA) {
                        imgB.src = nextSrc;
                        imgB.classList.add('is-active');
                        imgA.classList.remove('is-active');
                    } else {
                        imgA.src = nextSrc;
                        imgA.classList.add('is-active');
                        imgB.classList.remove('is-active');
                    }
                    showingA = !showingA;
                }, intervalMs);
            }, startDelay);
        });
    }

    // ─── 6. SHARED-ELEMENT CARD -> FULL-SCREEN DETAIL FLIGHT ───
    const payloadEl = document.getElementById('dpProductsPayload');
    const detailView = document.getElementById('dpcDetailView');
    if (!payloadEl || !(detailView instanceof HTMLElement)) return;

    let payload = {};
    try {
        payload = JSON.parse(payloadEl.textContent || '{}');
    } catch (_) {
        payload = {};
    }
    const products = Array.isArray(payload.products) ? payload.products : [];
    const productMap = new Map(products.map((p) => [p.id, p]));

    const detailTarget = document.getElementById('dpcDetailTarget');
    const detailMainImg = document.getElementById('dpcDetailMainImg');
    const detailThumbs = document.getElementById('dpcDetailThumbs');
    const thumbsCountEl = document.getElementById('dpcThumbsCount');
    const galleryPrevBtn = document.getElementById('dpcGalleryPrev');
    const galleryNextBtn = document.getElementById('dpcGalleryNext');
    const galleryCounterEl = document.getElementById('dpcGalleryCounter');
    const detailTitle = document.getElementById('dpcDetailTitle');
    const detailAboutName = document.getElementById('dpcDetailAboutName');
    const detailDesc = document.getElementById('dpcDetailDesc');
    const detailCatCrumb = document.getElementById('dpcDetailCatCrumb');
    const detailNameCrumb = document.getElementById('dpcDetailNameCrumb');
    const detailDeliveryTag = document.getElementById('dpcDetailDeliveryTag');
    const detailKicker = document.getElementById('dpcDetailKicker');
    const detailTurnaround = document.getElementById('dpcDetailTurnaround');
    const detailBestFor = document.getElementById('dpcDetailBestFor');
    const detailDeliverables = document.getElementById('dpcDetailDeliverables');
    const detailOrderBtn = document.getElementById('dpcDetailOrderBtn');
    const detailAmenities = document.getElementById('dpcDetailAmenities');
    const similarGrid = document.getElementById('dpcSimilarGrid');
    const detailHeart = detailView.querySelector('[data-dpc-heart]');
    const revealBlocks = Array.from(detailView.querySelectorAll('.dpc-reveal-block'));

    let currentDetailId = '';
    let activeGallery = [];
    let activeGalleryIdx = 0;

    function showDetailImage(idx) {
        if (!activeGallery.length) return;
        activeGalleryIdx = (idx + activeGallery.length) % activeGallery.length;
        const src = activeGallery[activeGalleryIdx];
        if (detailMainImg instanceof HTMLImageElement) {
            detailMainImg.src = src;
        }
        if (galleryCounterEl) {
            galleryCounterEl.textContent = `${activeGalleryIdx + 1} / ${activeGallery.length}`;
        }
        if (detailThumbs) {
            detailThumbs.querySelectorAll('.dpc-detail-thumb-btn').forEach((b, i) => {
                b.classList.toggle('is-active', i === activeGalleryIdx);
            });
        }
    }

    if (galleryPrevBtn) {
        galleryPrevBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            showDetailImage(activeGalleryIdx - 1);
        });
    }
    if (galleryNextBtn) {
        galleryNextBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            showDetailImage(activeGalleryIdx + 1);
        });
    }

    if (detailHeart) {
        detailHeart.addEventListener('click', (e) => {
            e.stopPropagation();
            const liked = detailHeart.classList.toggle('is-liked');
            detailHeart.setAttribute('aria-pressed', liked ? 'true' : 'false');
            if (currentDetailId) {
                if (liked) likedSet.add(currentDetailId);
                else likedSet.delete(currentDetailId);
                const cardHeart = root.querySelector(`[data-dpc-card][data-product-id="${currentDetailId}"] [data-dpc-heart]`);
                if (cardHeart) {
                    cardHeart.classList.toggle('is-liked', liked);
                    cardHeart.setAttribute('aria-pressed', liked ? 'true' : 'false');
                }
            }
        });
    }

    if (detailOrderBtn) {
        detailOrderBtn.addEventListener('click', () => {
            const bookedText = detailOrderBtn.getAttribute('data-booked-label') || 'Opening Messenger ✓';
            const defText = detailOrderBtn.getAttribute('data-default-label') || 'Order on Messenger';
            detailOrderBtn.classList.add('is-booked');
            detailOrderBtn.textContent = bookedText;
            setTimeout(() => {
                detailOrderBtn.classList.remove('is-booked');
                detailOrderBtn.textContent = defText;
            }, 3200);
        });
    }

    function populateDetail(product, initialSrc) {
        currentDetailId = product.id;
        const gallery = Array.isArray(product.gallery) && product.gallery.length
            ? product.gallery
            : [product.image];
        activeGallery = gallery;
        const startIdx = initialSrc ? Math.max(0, gallery.indexOf(initialSrc)) : 0;
        activeGalleryIdx = startIdx;

        if (detailMainImg instanceof HTMLImageElement) {
            detailMainImg.src = gallery[startIdx];
            detailMainImg.alt = product.name;
        }
        if (galleryCounterEl) {
            galleryCounterEl.textContent = `${startIdx + 1} / ${gallery.length}`;
        }
        if (galleryPrevBtn) galleryPrevBtn.hidden = gallery.length < 2;
        if (galleryNextBtn) galleryNextBtn.hidden = gallery.length < 2;
        if (thumbsCountEl) {
            const isVi = (root.getAttribute('data-dp-lang') || 'vi') === 'vi';
            thumbsCountEl.textContent = `${gallery.length} ${isVi ? 'mẫu thiết kế' : 'samples'}`;
        }

        if (detailTitle) detailTitle.textContent = product.name;
        if (detailAboutName) detailAboutName.textContent = product.name;
        if (detailDesc) detailDesc.textContent = product.fullDesc;
        if (detailCatCrumb) {
            detailCatCrumb.textContent =
                product.category === 'window-decal' ? payload.decalCrumb || 'Window Decal' : payload.printCrumb || 'Ready-to-Print';
        }
        if (detailNameCrumb) detailNameCrumb.textContent = product.name;
        if (detailDeliveryTag) detailDeliveryTag.textContent = product.deliveryTag;
        if (detailKicker) detailKicker.textContent = product.kicker;
        if (detailTurnaround) detailTurnaround.textContent = product.turnaround;
        if (detailBestFor) {
            detailBestFor.textContent = activeIndustry ? `${activeIndustry} · ${product.bestFor}` : product.bestFor;
        }
        if (detailHeart) {
            const isLiked = likedSet.has(product.id);
            detailHeart.classList.toggle('is-liked', isLiked);
            detailHeart.setAttribute('aria-pressed', isLiked ? 'true' : 'false');
        }
        if (detailDeliverables) {
            detailDeliverables.innerHTML = '';
            (product.deliverables || []).forEach((line) => {
                const li = document.createElement('li');
                li.textContent = line;
                detailDeliverables.appendChild(li);
            });
        }
        if (detailOrderBtn) {
            detailOrderBtn.classList.remove('is-booked');
            detailOrderBtn.textContent = detailOrderBtn.getAttribute('data-default-label') || 'Order on Messenger';
            detailOrderBtn.setAttribute('data-dp-product', product.name);
            detailOrderBtn.setAttribute('data-dp-category', product.category);
        }

        // Full clickable sample gallery (every single sample in product.gallery!)
        if (detailThumbs) {
            detailThumbs.innerHTML = '';
            gallery.forEach((src, i) => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = `dpc-detail-thumb-btn ${i === startIdx ? 'is-active' : ''}`;
                btn.setAttribute('aria-label', `${product.name} #${i + 1}`);
                btn.innerHTML = `<img src="${src}" alt="${product.name} #${i + 1}" loading="lazy" />`;
                btn.addEventListener('click', () => showDetailImage(i));
                detailThumbs.appendChild(btn);
            });
        }

        // 3x2 Amenities
        if (detailAmenities) {
            detailAmenities.innerHTML = '';
            const list = product.category === 'window-decal' ? payload.decalAmenities || [] : payload.printAmenities || [];
            list.forEach((label) => {
                const item = document.createElement('div');
                item.className = 'dpc-amenity-item';
                item.innerHTML = `<span class="dpc-amenity-dot">✓</span><span>${label}</span>`;
                detailAmenities.appendChild(item);
            });
        }

        // Similar Designs (4 portrait cards)
        if (similarGrid) {
            similarGrid.innerHTML = '';
            const sameCat = products.filter((p) => p.id !== product.id && p.category === product.category);
            const others = products.filter((p) => p.id !== product.id && p.category !== product.category);
            const picks = [...sameCat, ...others].slice(0, 4);

            picks.forEach((sim) => {
                const card = document.createElement('article');
                card.className = 'dpc-card';
                card.setAttribute('data-dpc-card', '');
                card.innerHTML = `
                    <div class="dpc-card-media">
                        <img src="${sim.image}" alt="${sim.name}" loading="lazy" class="dpc-card-img is-active" data-dpc-card-img />
                        <div class="dpc-card-grad"></div>
                        <span class="dpc-card-pill ${sim.deliveryType === 'freeship' ? 'dpc-card-pill--free' : 'dpc-card-pill--print'}">
                            <span class="dpc-pill-dot"></span>${sim.deliveryTag}
                        </span>
                        <div class="dpc-card-overlay">
                            <h4 class="dpc-card-name">${sim.name}</h4>
                            <p class="dpc-card-area"><span>${sim.kicker}</span></p>
                            <div class="dpc-card-rating"><span class="dpc-stars">★★★★★</span><span class="dpc-score">4,9</span></div>
                        </div>
                    </div>
                `;
                card.addEventListener('click', () => {
                    const imgEl = card.querySelector('[data-dpc-card-img]');
                    openDetailWithFlight(sim.id, imgEl, sim.image);
                });
                similarGrid.appendChild(card);
            });
        }
    }

    function openDetailWithFlight(productId, sourceImgEl, flightSrc) {
        const product = productMap.get(productId);
        if (!product) return;

        const chosenSrc = flightSrc || product.image;
        const srcRect = sourceImgEl instanceof HTMLElement ? sourceImgEl.getBoundingClientRect() : null;
        populateDetail(product, chosenSrc);

        detailOpen = true;
        document.body.classList.add('dpc-detail-open');
        document.body.style.overflow = 'hidden';
        if (headerEl) headerEl.classList.add('dpc-header-solid');

        detailView.classList.remove('is-revealed', 'is-open');
        revealBlocks.forEach((b, i) => {
            if (b instanceof HTMLElement) b.style.transitionDelay = `${240 + i * 70}ms`;
        });

        detailView.hidden = false;
        detailView.scrollTop = 0;

        const canFly = Boolean(srcRect && srcRect.width > 20 && detailTarget instanceof HTMLElement && !prefersReduced);

        if (canFly && detailTarget instanceof HTMLElement && srcRect) {
            detailTarget.classList.add('is-flight-hidden');
            const dstRect = detailTarget.getBoundingClientRect();

            const clone = document.createElement('img');
            clone.src = chosenSrc;
            clone.alt = '';
            clone.className = 'dpc-flight-clone';
            clone.style.top = `${srcRect.top}px`;
            clone.style.left = `${srcRect.left}px`;
            clone.style.width = `${srcRect.width}px`;
            clone.style.height = `${srcRect.height}px`;
            clone.style.borderRadius = '14px';
            document.body.appendChild(clone);

            requestAnimationFrame(() => {
                detailView.classList.add('is-open');
            });

            const flightDur = 850;
            const start = performance.now();

            function fly(now) {
                const t = Math.min((now - start) / flightDur, 1);
                const p = easeInOutCubic(t);

                clone.style.top = `${srcRect.top + (dstRect.top - srcRect.top) * p}px`;
                clone.style.left = `${srcRect.left + (dstRect.left - srcRect.left) * p}px`;
                clone.style.width = `${srcRect.width + (dstRect.width - srcRect.width) * p}px`;
                clone.style.height = `${srcRect.height + (dstRect.height - srcRect.height) * p}px`;
                clone.style.borderRadius = `${14 - 2 * p}px`;

                if (t < 1) {
                    requestAnimationFrame(fly);
                } else {
                    detailTarget.classList.remove('is-flight-hidden');
                    clone.remove();
                }
            }
            requestAnimationFrame(fly);
            setTimeout(() => detailView.classList.add('is-revealed'), 80);
        } else {
            requestAnimationFrame(() => {
                detailView.classList.add('is-open', 'is-revealed');
            });
        }

        trackGaEvent('view_shop_product', {
            product_id: product.id,
            product_name: product.name,
            product_category: product.category,
        });
    }

    function closeDetail() {
        if (!detailOpen) return;
        detailOpen = false;
        detailView.classList.remove('is-open', 'is-revealed');
        document.body.classList.remove('dpc-detail-open');
        document.body.style.overflow = '';
        updateScrollEffects();
        setTimeout(() => {
            if (!detailOpen) detailView.hidden = true;
        }, 420);
    }

    shopCards.forEach((card) => {
        card.addEventListener('click', () => {
            const pid = card.getAttribute('data-product-id');
            const activeImg = card.querySelector('.dpc-card-img.is-active') || card.querySelector('[data-dpc-card-img]');
            const currentSrc = cardActiveSrcMap.get(card) || (activeImg instanceof HTMLImageElement ? activeImg.getAttribute('src') : null);
            if (pid) openDetailWithFlight(pid, activeImg, currentSrc);
        });
    });

    detailView.querySelectorAll('[data-dpc-close-detail]').forEach((btn) => {
        btn.addEventListener('click', closeDetail);
    });

    // Clicking nav logo while detail view is open closes detail cleanly
    const navLogo = document.querySelector('.nav-logo');
    if (navLogo) {
        navLogo.addEventListener('click', (e) => {
            if (detailOpen) {
                e.preventDefault();
                closeDetail();
            }
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeAllPopovers();
            if (detailOpen) closeDetail();
        } else if (detailOpen && e.key === 'ArrowRight') {
            showDetailImage(activeGalleryIdx + 1);
        } else if (detailOpen && e.key === 'ArrowLeft') {
            showDetailImage(activeGalleryIdx - 1);
        }
    });
}

function initFlowingJourney() {
    const journeys = Array.from(document.querySelectorAll('[data-dp-journey]'));
    if (!journeys.length) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    journeys.forEach((journey) => {
        const items = Array.from(journey.querySelectorAll('[data-dp-step]'));
        const nodes = Array.from(journey.querySelectorAll('[data-dp-node]'));
        const desktopPath = journey.querySelector('[data-dp-path-desktop]');
        const mobilePath = journey.querySelector('[data-dp-path-mobile]');
        const spark = journey.querySelector('[data-dp-spark]');

        // Bidirectional hover sync between step content and SVG curve node
        function setHover(stepNum, active) {
            const item = journey.querySelector(`[data-dp-step="${stepNum}"]`);
            const node = journey.querySelector(`[data-dp-node="${stepNum}"]`);
            if (item) item.classList.toggle('is-hovered', active);
            if (node) node.classList.toggle('is-hovered', active);
        }

        items.forEach((item) => {
            const num = item.getAttribute('data-dp-step');
            if (!num) return;
            item.addEventListener('mouseenter', () => setHover(num, true));
            item.addEventListener('mouseleave', () => setHover(num, false));
        });

        nodes.forEach((node) => {
            const num = node.getAttribute('data-dp-node');
            if (!num) return;
            node.addEventListener('mouseenter', () => setHover(num, true));
            node.addEventListener('mouseleave', () => setHover(num, false));
        });

        if (prefersReduced) return;

        // Prepare normalized stroke dash (pathLength="100") so both desktop & mobile work across resizes
        [desktopPath, mobilePath].forEach((pathEl) => {
            if (!(pathEl instanceof SVGPathElement)) return;
            pathEl.style.strokeDasharray = '100';
            pathEl.style.strokeDashoffset = '100';
        });

        journey.classList.add('is-animated');

        let hasPlayed = false;

        function animateSpark(pathEl, durationMs) {
            if (!(pathEl instanceof SVGPathElement) || !(spark instanceof HTMLElement)) return;
            if (window.matchMedia('(max-width: 860px)').matches) return;
            const totalLen = pathEl.getTotalLength();
            if (!totalLen) return;

            const start = performance.now();
            spark.classList.add('is-moving');

            function tick(now) {
                const t = Math.min((now - start) / durationMs, 1);
                // Matches CSS cubic-bezier(.22, 1, .36, 1) ease-out curve cleanly
                const eased = 1 - Math.pow(1 - t, 3.2);
                const pt = pathEl.getPointAtLength(eased * totalLen);
                spark.style.left = `${(pt.x / 1200) * 100}%`;
                spark.style.top = `${(pt.y / 144) * 100}%`;

                if (t < 1) {
                    requestAnimationFrame(tick);
                } else {
                    setTimeout(() => {
                        spark.classList.remove('is-moving');
                    }, 180);
                }
            }

            requestAnimationFrame(tick);
        }

        function playJourney() {
            if (hasPlayed) return;
            hasPlayed = true;

            requestAnimationFrame(() => {
                if (desktopPath instanceof SVGPathElement) {
                    desktopPath.style.strokeDashoffset = '0';
                    animateSpark(desktopPath, 1600);
                }
                if (mobilePath instanceof SVGPathElement) {
                    mobilePath.style.strokeDashoffset = '0';
                }

                // Sequentially activate nodes & steps synchronized with path progress
                const delays = [140, 480, 860, 1220];
                items.forEach((item, idx) => {
                    const delay = delays[idx] ?? idx * 340;
                    setTimeout(() => {
                        item.classList.add('is-active');
                        const num = item.getAttribute('data-dp-step');
                        const node = num ? journey.querySelector(`[data-dp-node="${num}"]`) : null;
                        if (node) node.classList.add('is-active');
                    }, delay);
                });
            });
        }

        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            playJourney();
                            observer.unobserve(entry.target);
                        }
                    });
                },
                { threshold: 0.22, rootMargin: '0px 0px -40px 0px' }
            );
            observer.observe(journey);
        } else {
            playJourney();
        }
    });
}
