(function () {
    'use strict';

    const favicon = document.querySelector('link[rel="icon"]');
    const faviconFrames = new Image();
    const faviconMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const faviconCanvas = document.createElement('canvas');
    faviconCanvas.width = faviconCanvas.height = 32;
    const faviconContext = faviconCanvas.getContext('2d');

    if (favicon && faviconContext) {
        faviconFrames.addEventListener('load', function () {
            let frame = 0;
            let previousTime = performance.now();
            let elapsed = 0;
            // Advance sequentially so browser delays never skip the return motion.
            function animateFavicon(now) {
                requestAnimationFrame(animateFavicon);
                const delta = now - previousTime;
                previousTime = now;
                if (document.hidden || faviconMotion.matches) return;
                elapsed += Math.min(delta, 1000 / 60);
                if (elapsed < 1000 / 60 - 0.5) return;
                elapsed = Math.max(0, elapsed - 1000 / 60);
                faviconContext.clearRect(0, 0, 32, 32);
                faviconContext.drawImage(faviconFrames,
                    (frame % 32) * 64, Math.floor(frame / 32) * 64, 64, 64, 0, 0, 32, 32);
                favicon.href = faviconCanvas.toDataURL('image/png');
                frame = (frame + 1) % 480;
            }
            requestAnimationFrame(animateFavicon);
        });
        faviconFrames.src = 'assets/favicon-crt-frames.png?v=larger10';
    }

    const themeToggle = document.getElementById('themeToggle');
    const html        = document.documentElement;

    // initial theme is set by the inline script in <head> so there is no flash

    themeToggle.addEventListener('click', function () {
        const isDark = html.getAttribute('data-theme') === 'dark';
        const next   = isDark ? 'light' : 'dark';
        html.setAttribute('data-theme', next);
        localStorage.setItem('theme', next);
    });

    const navbar = document.getElementById('navbar');

    function onScroll() {
        if (window.scrollY > 10) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll(); 


    const hamburger = document.getElementById('hamburger');
    const navLinks  = document.getElementById('navLinks');
    const navMenu   = document.getElementById('navMenu');

    function closeMenu() {
        navLinks.classList.remove('open');
        navMenu.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
    }

    hamburger.addEventListener('click', function () {
        const isOpen = !navMenu.classList.contains('open');
        navMenu.classList.toggle('open', isOpen);
        // below 640px the nav links live in the same drawer
        navLinks.classList.toggle('open', isOpen);
        hamburger.classList.toggle('open', isOpen);
        hamburger.setAttribute('aria-expanded', String(isOpen));
        positionMenu();
    });

    // on mobile the links drawer is open above the panel, so push the panel below it
    function positionMenu() {
        if (!navMenu.classList.contains('open')) return;
        const stacked = getComputedStyle(navLinks).position === 'absolute';
        navMenu.style.top = stacked
            ? (navLinks.offsetTop + navLinks.offsetHeight + 8) + 'px'
            : '';
    }

    window.addEventListener('resize', positionMenu);

    navLinks.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', closeMenu);
    });

    // switching theme should not dismiss the menu
    navMenu.addEventListener('click', function (e) {
        e.stopPropagation();
    });

    document.addEventListener('click', function (e) {
        if (!navbar.contains(e.target)) closeMenu();
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closeMenu();
    });

   
    const sections   = document.querySelectorAll('section[id]');
    const navAnchors = document.querySelectorAll('.nav-links a');
    const navList    = document.getElementById('navLinks');

    function moveBar(anchor) {
        if (!anchor || !navList) return;
        const listRect   = navList.getBoundingClientRect();
        const linkRect   = anchor.getBoundingClientRect();
        navList.style.setProperty('--bar-left',  (linkRect.left  - listRect.left)  + 'px');
        navList.style.setProperty('--bar-width', linkRect.width + 'px');
    }

    // the About link points at #hero, so treat the #about section as the same target
    const SECTION_ALIAS = { about: 'hero' };

    function setActive(id) {
        const target = SECTION_ALIAS[id] || id;
        let activeAnchor = null;
        navAnchors.forEach(function (a) {
            const isActive = a.getAttribute('href') === '#' + target;
            a.classList.toggle('active', isActive);
            if (isActive) activeAnchor = a;
           
            a.style.color      = '';
            a.style.fontWeight = '';
        });
        moveBar(activeAnchor);
    }

    const observer = new IntersectionObserver(
        function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    setActive(entry.target.id);
                }
            });
        },
        {
            rootMargin: '-50% 0px -45% 0px',
            threshold: 0
        }
    );

    sections.forEach(function (section) {
        observer.observe(section);
    });

    navAnchors.forEach(function (a) {
        a.addEventListener('click', function () {
            navAnchors.forEach(function (x) { x.classList.remove('active'); });
            a.classList.add('active');
            moveBar(a);
        });
    });

   
    window.addEventListener('load', function () {
        var first = navList && navList.querySelector('a.active');
        if (!first) {
          
            first = navList && navList.querySelector('a[href="#hero"]');
            if (first) first.classList.add('active');
        }
        if (first) moveBar(first);
    });

    
    const fadeEls = document.querySelectorAll(
        '.project-card, .research-card, .achievement, .cert, .skill-group, .edu-item, .contact-item, .stat'
    );

    const respectsMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!respectsMotion && 'IntersectionObserver' in window) {
        document.documentElement.classList.add('js-reveal');

        const fadeObserver = new IntersectionObserver(
            function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        fadeObserver.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
        );

        fadeEls.forEach(function (el) {
            fadeObserver.observe(el);
        });
    }

    // scroll progress bar
    const progress = document.getElementById('scrollProgress');

    function onProgress() {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.transform = 'scaleX(' + (max > 0 ? window.scrollY / max : 0) + ')';
    }

    window.addEventListener('scroll', onProgress, { passive: true });
    window.addEventListener('resize', onProgress);
    onProgress();

    // ---------- WEB SLINGER ----------
    const swinger = document.getElementById('swinger');
    const body    = document.getElementById('swingerBody');

    if (swinger && body && !respectsMotion) {
        const ENTER_DELAY = 500;   // stay away this long on load, ms
        const SETTLE      = 600;   // scrolling counts as stopped after this, ms
        const DROP_TIME   = 1100;  // time to settle back into place, ms
        const HANG_MIN    = 360;   // shortest resting web length, px
        const HANG_FIRST  = 445;   // opening entrance hangs a little lower
        // Deepest hang sits a little below the section-heading dashed rule.
        const BOTTOM_GAP  = 130;
        let   HANG        = HANG_MIN;   // current resting length, re-rolled per arrival
        let   firstDrop   = true;       // the opening entrance uses the default height

        // Pick a fresh height each time he settles: anywhere from his usual
        // spot down to comfortably above the bottom of the screen. The very
        // first arrival keeps the default height so the page always opens
        // looking the same.
        function rollHang() {
            if (firstDrop) {
                firstDrop = false;
                HANG = HANG_FIRST;
                return;
            }
            const anchorTop = swinger.getBoundingClientRect().top;
            const spriteH   = body.offsetHeight || 120;
            // longest web that still leaves BOTTOM_GAP below him
            const deepest = window.innerHeight - anchorTop - spriteH - BOTTOM_GAP;
            const hi = Math.max(HANG_MIN, deepest);
            HANG = HANG_MIN + Math.random() * (hi - HANG_MIN);
        }

        const OPEN   = 'assets/spidey-hang.svg';
        const CLOSED = 'assets/spidey-blink.svg';
        const LEFT   = 'assets/spidey-left.svg';
        [CLOSED, LEFT].forEach(function (src) { new Image().src = src; });

        let len = 0, from = 0, to = 0;
        let t0 = 0, dur = DROP_TIME, running = false;
        let stopTimer = null;
        let lastY = window.scrollY;
        let stepFrame = null, bobFrame = null, followFrame = null;
        let followTarget = 0, followTime = 0;
        let glancing = false;      // true while a look-around is playing

        function paint() {
            swinger.style.setProperty('--line', len.toFixed(2) + 'px');
            swinger.style.setProperty('--web-scale', (len / 1000).toFixed(6));
        }

        // is he close enough to his resting spot to count as "in place"?
        function atRest() {
            return Math.abs(len - HANG) < 24;
        }

        let bobT0 = 0;       // shared clock blends idle motion into the spring tail

        function idleOffset(now) {
            const e = Math.max(0, (now - bobT0) / 1000);
            return Math.sin(e * 1.7) * 6 + Math.sin(e * 0.8) * 2;
        }
        let bobbing = false; // idle bob loop is running

        function step(now) {
            if (!running) return;
            const t = Math.min((now - t0) / dur, 1);
            // One damped spring carries the approach directly into the rebound.
            const spring = 1 - Math.exp(-8 * t) *
                (Math.cos(12 * t) + (8 / 12) * Math.sin(12 * t));
            const end = 1 - Math.exp(-8) * (Math.cos(12) + (8 / 12) * Math.sin(12));
            const blend = Math.max(0, Math.min(1, (t - 0.55) / 0.45));
            const idleWeight = blend * blend * (3 - 2 * blend);
            len = from + (to - from) * (spring / end) + idleOffset(now) * idleWeight;
            paint();
            if (t < 1) {
                stepFrame = requestAnimationFrame(step);
            } else {
                running = false;
                if (!bobbing) { bobbing = true; bobFrame = requestAnimationFrame(bob); }
                glanceAround();   // look around once he arrives
            }
        }

        // Continue the same slower idle phase already blended into the spring.
        function bob(now) {
            // stop the moment anything else takes over the thread
            if (running || !bobbing || !atRest()) { bobbing = false; return; }
            len = HANG + idleOffset(now);
            paint();
            bobFrame = requestAnimationFrame(bob);
        }

        function settleBack() {
            rollHang();          // fresh resting height for this arrival
            from = len;
            to   = HANG;
            dur = Math.max(2600, Math.min(3600, 2300 + Math.abs(to - from) * 1.8));
            t0   = performance.now();
            bobT0 = t0 + dur * 0.55;
            if (!running) { running = true; stepFrame = requestAnimationFrame(step); }
        }

        function followScroll(now) {
            const delta = Math.max(0, Math.min(100, now - followTime));
            followTime = now;
            len += (followTarget - len) * (1 - Math.exp(-delta / 45));
            if (Math.abs(followTarget - len) < 0.05) {
                len = followTarget;
                followFrame = null;
            } else {
                followFrame = requestAnimationFrame(followScroll);
            }
            paint();
        }

        window.addEventListener('scroll', function () {
            const dy = window.scrollY - lastY;
            lastY = window.scrollY;
            clearTimeout(stopTimer);
            cancelAnimationFrame(stepFrame);
            cancelAnimationFrame(bobFrame);
            running = false;
            bobbing = false;
            glancing = false;
            const maxLength = window.innerHeight - swinger.getBoundingClientRect().top +
                (body.offsetHeight || 120) + 40;
            if (followFrame === null) {
                followTarget = len;
                followTime = performance.now();
                followFrame = requestAnimationFrame(followScroll);
            }
            followTarget = Math.max(0, Math.min(maxLength, followTarget - dy));
            body.src = OPEN;

            stopTimer = setTimeout(function () {
                cancelAnimationFrame(followFrame);
                followFrame = null;
                swinger.classList.add('visible');
                settleBack();
            }, SETTLE);
        }, { passive: true });

        // First load only: reveal the head below the navbar, blink, then descend.
        function peekHead(now) {
            const t = Math.min((now - t0) / 650, 1);
            len = to * t * t * (3 - 2 * t);
            paint();
            if (t < 1) {
                stepFrame = requestAnimationFrame(peekHead);
                return;
            }
            running = false;
            stopTimer = setTimeout(function () {
                body.src = CLOSED;
                stopTimer = setTimeout(function () {
                    body.src = OPEN;
                    stopTimer = setTimeout(settleBack, 180);
                }, 180);
            }, 140);
        }

        paint();
        stopTimer = setTimeout(function () {
            swinger.classList.add('visible');
            const spriteHeight = body.offsetHeight || 120;
            to = Math.max(0, -swinger.getBoundingClientRect().top -
                spriteHeight / 2 + navbar.offsetHeight);
            t0 = performance.now();
            running = true;
            stepFrame = requestAnimationFrame(peekHead);
        }, ENTER_DELAY);

        // ----- idle behaviour -----
        // He only ever glances left; the right-facing pose read badly
        // against the edge of the screen.
        function glanceAround() {
            if (glancing || !atRest()) return;
            glancing = true;

            setTimeout(function () { if (atRest()) body.src = LEFT; }, 260);
            setTimeout(function () { if (atRest()) body.src = OPEN; }, 1250);
            setTimeout(function () { glancing = false; }, 1400);
        }

        function scheduleGlance() {
            setTimeout(function () {
                if (!running && atRest()) glanceAround();
                scheduleGlance();
            }, 11000 + Math.random() * 9000);
        }

        function blinkOnce(ms) {
            // never blink mid-glance, and never stack blinks
            if (!atRest() || glancing || body.src.indexOf('blink') !== -1) return;
            body.src = CLOSED;
            setTimeout(function () {
                if (atRest() && !glancing) body.src = OPEN;
            }, ms);
        }

        function scheduleBlink() {
            setTimeout(function () {
                blinkOnce(130);
                if (Math.random() < 0.3) setTimeout(function () { blinkOnce(120); }, 380);
                scheduleBlink();
            }, 2400 + Math.random() * 1900);   // ~3.35s average -> ~13 blinks / 45s
        }

        scheduleGlance();
        scheduleBlink();
    }

    // ---------- HUD CLOCK ----------
    const clock = document.getElementById('hudClock');

    function tickClock() {
        const d = new Date();
        const pad = function (n) { return String(n).padStart(2, '0'); };
        clock.textContent = 'SYS ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
    }

    if (clock) {
        tickClock();
        setInterval(tickClock, 1000);
    }

    // ---------- STAT COUNTERS ----------
    const stats = document.querySelectorAll('.stat-value[data-count]');

    function runCount(el) {
        const target   = parseFloat(el.dataset.count);
        const decimals = parseInt(el.dataset.decimals || '0', 10);
        const suffix   = el.dataset.suffix || '';
        const duration = 900;
        const start    = performance.now();

        function frame(now) {
            const t = Math.min((now - start) / duration, 1);
            // ease-out so it settles rather than stopping dead
            const v = target * (1 - Math.pow(1 - t, 3));
            // keep the suffix visible the whole way up so it does not pop in
            el.textContent = v.toFixed(decimals) + suffix;
            if (t < 1) requestAnimationFrame(frame);
        }

        requestAnimationFrame(frame);
    }

    if ('IntersectionObserver' in window && !respectsMotion) {
        const statObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    runCount(entry.target);
                    statObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        stats.forEach(function (el) { statObserver.observe(el); });
    } else {
        // reduced motion or no observer: show the final numbers immediately
        stats.forEach(function (el) {
            const d = parseInt(el.dataset.decimals || '0', 10);
            el.textContent = parseFloat(el.dataset.count).toFixed(d) + (el.dataset.suffix || '');
        });
    }

})();
