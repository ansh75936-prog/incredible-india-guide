/* ========================================================
   INCREDIBLE INDIA — PREMIUM HOMEPAGE BEHAVIOUR
   Enhances (never replaces) the existing homepage features.
   ======================================================== */
(function () {
    'use strict';

    const $ = (sel, ctx) => (ctx || document).querySelector(sel);
    const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

    document.addEventListener('DOMContentLoaded', init);

    function init() {
        initMobileMenu();
        initScrollState();
        initReveal();
        initNavSpy();
        initSearch();
        initSmoothScroll();
        initLegacyMenuTriggers();
    }

    /* ---------- Mobile menu ---------- */
    function initMobileMenu() {
        const toggle = $('#pxNavToggle');
        const menu = $('#pxMobileMenu');
        const backdrop = $('#pxBackdrop');
        if (!toggle || !menu) return;

        const setOpen = (open) => {
            menu.classList.toggle('px-open', open);
            toggle.classList.toggle('px-open', open);
            toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
            if (backdrop) backdrop.classList.toggle('px-open', open);
            document.body.style.overflow = open ? 'hidden' : '';
        };

        toggle.addEventListener('click', (e) => {
            e.stopPropagation();
            setOpen(!menu.classList.contains('px-open'));
        });

        if (backdrop) backdrop.addEventListener('click', () => setOpen(false));

        $$('#pxMobileMenu a').forEach((link) => {
            link.addEventListener('click', () => setOpen(false));
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') setOpen(false);
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 1080) setOpen(false);
        });
    }

    /* ---------- Header scroll state ---------- */
    function initScrollState() {
        const header = $('header');
        if (!header) return;
        const onScroll = () => {
            header.classList.toggle('px-nav-scrolled', window.scrollY > 24);
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    }

    /* ---------- Scroll reveal ---------- */
    function initReveal() {
        const items = $$('.px-reveal');
        if (!items.length) return;

        if (!('IntersectionObserver' in window)) {
            items.forEach((el) => el.classList.add('px-in'));
            return;
        }

        const io = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('px-in');
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

        items.forEach((el, i) => {
            el.style.transitionDelay = (Math.min(i % 8, 7) * 60) + 'ms';
            io.observe(el);
        });
    }

    /* ---------- Active nav link on scroll ---------- */
    function initNavSpy() {
        const links = $$('.px-nav-links a[href^="#"]');
        if (!links.length) return;

        const map = links
            .map((a) => ({ link: a, target: document.getElementById(a.getAttribute('href').slice(1)) }))
            .filter((x) => x.target);

        if (!map.length) return;

        const onScroll = () => {
            const y = window.scrollY + 140;
            let current = null;
            map.forEach((item) => {
                if (item.target.offsetTop <= y) current = item;
            });
            links.forEach((a) => a.classList.remove('active'));
            if (current) current.link.classList.add('active');
        };

        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    }

    /* ---------- Working search interface ---------- */
    function initSearch() {
        const input = $('#liveSearchInput');
        const select = $('#directStateSelect');
        const btn = $('#dockSearchBtn');
        const feedback = $('#searchAriaLive');
        const grid = $('#pxPopularGrid');
        if (!grid) return;

        const cards = $$('.px-dest-card', grid);

        const normalise = (v) => (v || '').trim().toLowerCase();

        function filter() {
            const q = normalise(input ? input.value : '');
            const state = normalise(select ? select.value : '');
            let shown = 0;

            cards.forEach((card) => {
                const haystack = normalise(
                    (card.dataset.name || '') + ' ' +
                    (card.dataset.state || '') + ' ' +
                    (card.textContent || '')
                );
                const matchQ = !q || haystack.indexOf(q) > -1;
                const matchState = !state || normalise(card.dataset.state) === state;
                const visible = matchQ && matchState;
                card.style.display = visible ? '' : 'none';
                if (visible) shown++;
            });

            if (feedback) {
                feedback.textContent = shown
                    ? shown + ' destination' + (shown > 1 ? 's' : '') + ' matched your search.'
                    : 'No destinations matched your search. Try Manali, Goa, Jaipur or Kerala.';
            }
            return shown;
        }

        let timer = null;
        if (input) {
            input.addEventListener('input', () => {
                clearTimeout(timer);
                timer = setTimeout(filter, 180);
            });
        }
        if (select) select.addEventListener('change', filter);

        function submit() {
            const shown = filter();
            const section = document.getElementById('popular-destinations');
            if (section) {
                section.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
            if (!shown && feedback) {
                feedback.textContent = 'No destinations matched your search. Try Manali, Goa, Jaipur or Kerala.';
            }
        }

        if (btn) btn.addEventListener('click', submit);
        if (input) {
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    submit();
                }
            });
        }
    }

    /* ---------- Legacy app-menu drawers (kept reachable, no visual overlap) ---------- */
    function initLegacyMenuTriggers() {
        $$('[data-legacy-menu]').forEach((trigger) => {
            trigger.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.getElementById(trigger.getAttribute('data-legacy-menu'));
                if (!target) return;
                // Close the premium drawer first so the legacy drawer is visible.
                const menu = $('#pxMobileMenu');
                const backdrop = $('#pxBackdrop');
                const toggle = $('#pxNavToggle');
                if (menu) menu.classList.remove('px-open');
                if (backdrop) backdrop.classList.remove('px-open');
                if (toggle) toggle.classList.remove('px-open');
                document.body.style.overflow = '';
                target.click();
            });
        });
    }

    /* ---------- Smooth anchor scrolling with sticky offset ---------- */
    function initSmoothScroll() {
        $$('a[href^="#"]').forEach((a) => {
            const href = a.getAttribute('href');
            if (!href || href === '#' || href.length < 2) return;
            const target = document.getElementById(href.slice(1));
            if (!target) return;

            a.addEventListener('click', (e) => {
                e.preventDefault();
                const top = target.getBoundingClientRect().top + window.scrollY - 84;
                window.scrollTo({ top, behavior: 'smooth' });
                history.replaceState(null, '', href);
            });
        });
    }

    })();
