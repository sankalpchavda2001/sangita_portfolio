document.addEventListener("DOMContentLoaded", () => {
    
    // 1. Initialize Lenis (Smooth Scrolling)
    const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // https://www.desmos.com/calculator/brs54l4xou
        direction: 'vertical',
        gestureDirection: 'vertical',
        smooth: true,
        mouseMultiplier: 1,
        smoothTouch: false,
        touchMultiplier: 2,
        infinite: false,
    });

    // Get scroll value for ScrollTrigger
    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // Sync Lenis with GSAP ScrollTrigger
    gsap.registerPlugin(ScrollTrigger);

    lenis.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time)=>{
      lenis.raf(time * 1000);
    });
    
    gsap.ticker.lagSmoothing(0);

    // 2. Simple Split Text Implementation (Since we don't have premium plugin)
    const splitTexts = document.querySelectorAll('.split-text');
    splitTexts.forEach(el => {
        const text = el.innerText;
        el.innerHTML = '';
        const words = text.split(' ');
        words.forEach(word => {
            const wordSpan = document.createElement('span');
            wordSpan.style.display = 'inline-block';
            wordSpan.style.overflow = 'hidden';
            wordSpan.style.verticalAlign = 'top';
            
            const innerSpan = document.createElement('span');
            innerSpan.style.display = 'inline-block';
            innerSpan.style.transform = 'translateY(100%)';
            innerSpan.style.opacity = '0';
            innerSpan.className = 'word-inner';
            innerSpan.innerHTML = word + '&nbsp;';
            
            wordSpan.appendChild(innerSpan);
            el.appendChild(wordSpan);
        });
        el.style.opacity = 1; // Unhide the wrapper
        el.style.transform = 'translateY(0)';
    });


    // 3. Initial Hero Animations
    const tl = gsap.timeline({ defaults: { ease: "power4.out" } });

    // Animate split text
    tl.to('.word-inner', {
        y: '0%',
        opacity: 1,
        duration: 1.2,
        stagger: 0.05,
        delay: 0.2
    });

    // Animate fade ups
    tl.to(['.hero .fade-up:not(.badge)'], {
        y: 0,
        opacity: 1,
        duration: 1,
        stagger: 0.2
    }, "-=0.8");
    
    tl.to('.hero .badge', {
        y: 0,
        opacity: 1,
        duration: 0.8
    }, "-=1");

    // Animate hero image from the right
    tl.fromTo('.hero-visual', 
        { x: 60, opacity: 0 },
        { x: 0, opacity: 1, duration: 1.2, ease: "power3.out" },
    "-=0.8");

    // 4. Scroll Animations
    
    // Fade Up Elements
    gsap.utils.toArray('.fade-up:not(.hero *)').forEach(el => {
        gsap.to(el, {
            scrollTrigger: {
                trigger: el,
                start: "top 85%",
                toggleActions: "play none none reverse"
            },
            y: 0,
            opacity: 1,
            duration: 1,
            ease: "power3.out"
        });
    });

    // Marquee Container Reveal
    gsap.utils.toArray('.marquee-container').forEach(marquee => {
        gsap.from(marquee, {
            scrollTrigger: {
                trigger: marquee,
                start: "top 85%",
            },
            y: 30,
            opacity: 0,
            duration: 1,
            ease: "power3.out"
        });
    });

    // List Items Left Group
    gsap.utils.toArray('.style-list').forEach(list => {
        const items = list.querySelectorAll('.fade-left');
        gsap.to(items, {
            scrollTrigger: {
                trigger: list,
                start: "top 80%",
            },
            x: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.1,
            ease: "power3.out"
        });
    });

    // Project Cards Reveal
    gsap.utils.toArray('.reveal-card').forEach(card => {
        gsap.set(card, { y: 100, opacity: 0 });
        gsap.to(card, {
            scrollTrigger: {
                trigger: card,
                start: "top 85%",
            },
            y: 0,
            opacity: 1,
            duration: 1.2,
            ease: "power3.out"
        });

        // Parallax visual inside card
        const visual = card.querySelector('.card-visual');
        if(visual) {
            gsap.to(visual, {
                scrollTrigger: {
                    trigger: card,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: true
                },
                y: 20, /* Slight downward parallax */
                ease: "none"
            });
        }
    });

    // 5. Magnetic Hover Effect
    const magneticElements = document.querySelectorAll('[data-magnetic]');
    
    magneticElements.forEach((el) => {
        el.addEventListener('mousemove', (e) => {
            const rect = el.getBoundingClientRect();
            const h = rect.width / 2;
            const v = rect.height / 2;
            
            const x = e.clientX - rect.left - h;
            const y = e.clientY - rect.top - v;
            
            gsap.to(el, {
                x: x * 0.3, // Strength of the magnetic pull
                y: y * 0.3,
                duration: 0.4,
                ease: "power3.out"
            });
        });
        
        el.addEventListener('mouseleave', () => {
            gsap.to(el, {
                x: 0,
                y: 0,
                duration: 0.7,
                ease: "elastic.out(1, 0.3)"
            });
        });
    });

    // 6. Custom Cursor Logic
    const cursor = document.querySelector('.custom-cursor');
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

    if (cursor && !isTouchDevice) {
        cursor.style.display = 'block';

        // Follow mouse
        window.addEventListener('mousemove', (e) => {
            gsap.to(cursor, {
                x: e.clientX,
                y: e.clientY,
                duration: 0.1,
                ease: "power2.out"
            });
        });

        // Hover effects on interactive elements
        const interactiveElements = document.querySelectorAll('a, button, [data-magnetic]');
        interactiveElements.forEach(el => {
            el.addEventListener('mouseenter', () => cursor.classList.add('hovering'));
            el.addEventListener('mouseleave', () => cursor.classList.remove('hovering'));
        });
    }

    // 7. Dynamic 3D Card Tilt & Spotlight
    const cards = document.querySelectorAll('.work-card');
    
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            if(isTouchDevice) return;

            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            // Calculate rotation (max 5 degrees)
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = ((y - centerY) / centerY) * -5;
            const rotateY = ((x - centerX) / centerX) * 5;

            // Apply 3D rotation and glare gradient dynamically
            gsap.to(card, {
                rotateX: rotateX,
                rotateY: rotateY,
                transformPerspective: 1000,
                transformOrigin: "center center",
                duration: 0.4,
                ease: "power2.out",
                background: `
                    radial-gradient(
                        circle at ${x}px ${y}px, 
                        rgba(255,255,255,0.1) 0%, 
                        rgba(255,255,255,0.02) 40%, 
                        rgba(0,0,0,0) 80%
                    ), var(--bg-surface)
                `
            });
        });

        card.addEventListener('mouseleave', () => {
            if(isTouchDevice) return;
            
            gsap.to(card, {
                rotateX: 0,
                rotateY: 0,
                duration: 0.8,
                ease: "elastic.out(1, 0.3)",
                background: "var(--bg-surface)"
            });
        });
    });
});
