/* ===================================
   Nova Studio — Main JavaScript
   GSAP animations, interactions, effects
   =================================== */

document.addEventListener('DOMContentLoaded', () => {

    const hasGSAP = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';

    if (hasGSAP) {
        gsap.registerPlugin(ScrollTrigger);
    }

    // Initialize all modules
    initLoader();
    initCursor();
    initNav();
    initScrollReveal();
    initCounters();
    initFilters();
    initTestimonials();
    initContactForm();

    /* --- Loader --- */
    function initLoader() {
        const loader = document.getElementById('loader');
        const progress = document.getElementById('loader-progress');
        if (!loader || !progress) return;

        let width = 0;
        const interval = setInterval(() => {
            width += Math.random() * 15 + 5;
            if (width >= 100) {
                width = 100;
                clearInterval(interval);
                setTimeout(() => {
                    loader.classList.add('hidden');
                    animateHeroEntry();
                }, 400);
            }
            progress.style.width = width + '%';
        }, 120);
    }

    /* --- Hero Entry Animation --- */
    function animateHeroEntry() {
        const heroElements = [
            '.hero__tag',
            '.hero__title',
            '.hero__subtitle',
            '.hero__actions',
            '.hero__scroll'
        ];

        if (hasGSAP) {
            const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
            tl.from('.nav', { y: -80, opacity: 0, duration: 0.8 })
                .from('.hero__tag', { y: 40, opacity: 0, duration: 0.8 }, '-=0.5')
                .from('.hero__title', { y: 60, opacity: 0, duration: 1 }, '-=0.5')
                .from('.hero__subtitle', { y: 30, opacity: 0, duration: 0.8 }, '-=0.6')
                .from('.hero__actions', { y: 30, opacity: 0, duration: 0.6 }, '-=0.5')
                .from('.hero__scroll', { opacity: 0, duration: 0.8 }, '-=0.3');
        } else {
            // CSS fallback — just ensure they're visible
            heroElements.forEach((sel, i) => {
                const el = document.querySelector(sel);
                if (el) {
                    setTimeout(() => {
                        el.style.opacity = '1';
                        el.style.transform = 'translateY(0)';
                    }, i * 100);
                }
            });
        }
    }

    /* --- Custom Cursor --- */
    function initCursor() {
        const cursor = document.getElementById('cursor');
        const follower = document.getElementById('cursor-follower');
        if (!cursor || !follower) return;
        if (window.matchMedia('(max-width: 768px)').matches) return;

        let cursorX = 0, cursorY = 0;
        let followerX = 0, followerY = 0;

        document.addEventListener('mousemove', (e) => {
            cursorX = e.clientX;
            cursorY = e.clientY;
            cursor.style.left = cursorX + 'px';
            cursor.style.top = cursorY + 'px';
        });

        function moveFollower() {
            followerX += (cursorX - followerX) * 0.12;
            followerY += (cursorY - followerY) * 0.12;
            follower.style.left = followerX + 'px';
            follower.style.top = followerY + 'px';
            requestAnimationFrame(moveFollower);
        }
        moveFollower();

        const hoverTargets = document.querySelectorAll('a, button, .work-card, .service-card, input, select, textarea');
        hoverTargets.forEach(el => {
            el.addEventListener('mouseenter', () => follower.classList.add('hover'));
            el.addEventListener('mouseleave', () => follower.classList.remove('hover'));
        });
    }

    /* --- Navigation --- */
    function initNav() {
        const nav = document.getElementById('nav');
        const toggle = document.getElementById('nav-toggle');
        const menu = document.getElementById('nav-menu');
        const links = document.querySelectorAll('.nav__link');

        if (nav) {
            window.addEventListener('scroll', () => {
                nav.classList.toggle('scrolled', window.scrollY > 80);
            });
        }

        if (toggle && menu) {
            toggle.addEventListener('click', () => {
                toggle.classList.toggle('active');
                menu.classList.toggle('open');
            });

            links.forEach(link => {
                link.addEventListener('click', () => {
                    toggle.classList.remove('active');
                    menu.classList.remove('open');
                });
            });
        }

        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(anchor.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            });
        });
    }

    /* --- Scroll Reveal (IntersectionObserver + optional GSAP) --- */
    function initScrollReveal() {
        const elements = document.querySelectorAll('[data-animate]');

        // Hero scroll parallax (GSAP only)
        if (hasGSAP) {
            gsap.to('.hero__content', {
                scrollTrigger: {
                    trigger: '.hero',
                    start: 'top top',
                    end: 'bottom top',
                    scrub: 1
                },
                y: 100,
                opacity: 0.3
            });
        }

        // Use IntersectionObserver for reliable reveal on all browsers
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animated');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });

        elements.forEach(el => observer.observe(el));
    }

    /* --- Animated Counters --- */
    function initCounters() {
        const counters = document.querySelectorAll('[data-count]');

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const counter = entry.target;
                    const target = parseInt(counter.getAttribute('data-count'));

                    if (hasGSAP) {
                        gsap.to(counter, {
                            innerText: target,
                            duration: 2,
                            snap: { innerText: 1 },
                            ease: 'power2.out'
                        });
                    } else {
                        // Simple counter fallback
                        let current = 0;
                        const step = target / 60;
                        const interval = setInterval(() => {
                            current += step;
                            if (current >= target) {
                                counter.textContent = target;
                                clearInterval(interval);
                            } else {
                                counter.textContent = Math.floor(current);
                            }
                        }, 33);
                    }
                    observer.unobserve(counter);
                }
            });
        }, { threshold: 0.5 });

        counters.forEach(c => observer.observe(c));
    }

    /* --- Portfolio Filters --- */
    function initFilters() {
        const filterBtns = document.querySelectorAll('.work__filter');
        const cards = document.querySelectorAll('.work-card');

        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const filter = btn.getAttribute('data-filter');

                cards.forEach(card => {
                    const category = card.getAttribute('data-category');
                    if (filter === 'all' || category === filter) {
                        card.classList.remove('hidden');
                        card.style.animation = 'fadeInUp 0.5s ease forwards';
                    } else {
                        card.classList.add('hidden');
                    }
                });
            });
        });
    }

    /* --- Testimonials Carousel --- */
    function initTestimonials() {
        const testimonials = document.querySelectorAll('.testimonial');
        const dots = document.querySelectorAll('.testimonials__dot');
        if (!testimonials.length) return;

        let current = 0;
        let autoPlayInterval;

        function showTestimonial(index) {
            testimonials.forEach(t => t.classList.remove('active'));
            dots.forEach(d => d.classList.remove('active'));
            testimonials[index].classList.add('active');
            dots[index].classList.add('active');
            current = index;
        }

        dots.forEach(dot => {
            dot.addEventListener('click', () => {
                const index = parseInt(dot.getAttribute('data-index'));
                showTestimonial(index);
                resetAutoPlay();
            });
        });

        function autoPlay() {
            autoPlayInterval = setInterval(() => {
                const next = (current + 1) % testimonials.length;
                showTestimonial(next);
            }, 5000);
        }

        function resetAutoPlay() {
            clearInterval(autoPlayInterval);
            autoPlay();
        }

        autoPlay();
    }

    /* --- Contact Form --- */
    function initContactForm() {
        const form = document.getElementById('contact-form');
        if (!form) return;

        form.addEventListener('submit', (e) => {
            e.preventDefault();

            const btn = form.querySelector('button[type="submit"]');
            const originalText = btn.textContent;

            btn.textContent = 'Sending...';
            btn.style.opacity = '0.7';

            setTimeout(() => {
                btn.textContent = 'Message Sent! ✓';
                btn.style.background = 'linear-gradient(135deg, #06d6a0, #34d399)';

                setTimeout(() => {
                    btn.textContent = originalText;
                    btn.style.background = '';
                    btn.style.opacity = '';
                    form.reset();
                }, 3000);
            }, 1500);
        });
    }

});
