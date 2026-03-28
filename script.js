document.addEventListener('DOMContentLoaded', () => {

    /* =========================================
       1. Navbar Scroll Effect & Scrollspy logic
       ========================================= */
    const navbar = document.getElementById('navbar');
    const sections = document.querySelectorAll('.section-tracker');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        // Sticky behavior
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Active Link Highlighting (Scrollspy)
        let currentSectionId = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (window.scrollY >= (sectionTop - 200)) {
                currentSectionId = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    });

    /* =========================================
       2. Scroll Reveal Animations (Intersection Observer)
       ========================================= */
    const fadeElements = document.querySelectorAll('.reveal');
    const heroContent = document.querySelector('.hero-content.fade-in-up');

    setTimeout(() => {
        if(heroContent) heroContent.classList.add('active');
    }, 100);

    const observerOptions = { root: null, rootMargin: '0px', threshold: 0.15 };
    const sectionObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                
                // Staggered grid items
                if (entry.target.classList.contains('cards-grid') || 
                    entry.target.classList.contains('regions-grid') || 
                    entry.target.classList.contains('masonry-grid') ||
                    entry.target.classList.contains('stagger-alt')) {
                    const children = entry.target.children;
                    for (let i = 0; i < children.length; i++) {
                        setTimeout(() => {
                            children[i].classList.add('active');
                        }, i * 150);
                    }
                }
            }
        });
    }, observerOptions);

    fadeElements.forEach(el => sectionObserver.observe(el));
    document.querySelectorAll('.card-stagger').forEach(card => sectionObserver.observe(card));

    const altRows = document.querySelectorAll('.alt-row');
    altRows.forEach(row => {
       if(row.classList.contains('reverse')) row.classList.add('right-fade');
       else row.classList.add('left-fade');
    });

    /* =========================================
       3. Read More / Read Less Toggle
       ========================================= */
    const readMoreBtns = document.querySelectorAll('.read-more-toggle');
    readMoreBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const cardBody = e.target.parentElement;
            const fullStory = cardBody.querySelector('.story-full');
            
            if (fullStory.classList.contains('hidden')) {
                fullStory.classList.remove('hidden');
                btn.textContent = 'Read Less';
            } else {
                fullStory.classList.add('hidden');
                btn.textContent = 'Read More...';
            }
        });
    });

    /* =========================================
       4. Video Play/Pause Controls
       ========================================= */
    const videoBtns = document.querySelectorAll('.play-pause-btn');
    videoBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const videoId = btn.getAttribute('data-target');
            const video = document.getElementById(videoId);
            const playIcon = btn.querySelector('.play-icon');
            const pauseIcon = btn.querySelector('.pause-icon');

            if (video.paused) {
                video.play();
                playIcon.classList.add('hidden');
                pauseIcon.classList.remove('hidden');
            } else {
                video.pause();
                pauseIcon.classList.add('hidden');
                playIcon.classList.remove('hidden');
            }
        });
    });

    /* =========================================
       5. Interactive Lightbox Gallery
       ========================================= */
    const lightbox = document.getElementById('lightbox');
    const lightboxContentContainer = document.querySelector('.lightbox-content');
    const closeBtn = document.querySelector('.lightbox-close');
    const nextBtn = document.querySelector('.lightbox-nav.next');
    const prevBtn = document.querySelector('.lightbox-nav.prev');
    
    // Also bind click on alternative images outside gallery to open lightbox
    const galleryItems = Array.from(document.querySelectorAll('.gallery-item, .alt-img img, .stack-img'));
    let currentLightboxIndex = 0;

    function extractMediaInfo(el) {
        if(el.classList.contains('gallery-item')){
            return { type: el.dataset.type, src: el.dataset.src };
        } else if (el.tagName === 'IMG') {
            return { type: 'image', src: el.getAttribute('src') };
        }
    }

    // Filter valid items if needed, here we just use what we have
    const mediaList = galleryItems.map(item => extractMediaInfo(item)).filter(Boolean);

    galleryItems.forEach((item, index) => {
        item.addEventListener('click', () => {
            // Find true index in mediaList
            const info = extractMediaInfo(item);
            currentLightboxIndex = mediaList.findIndex(m => m.src === info.src);
            if(currentLightboxIndex === -1) currentLightboxIndex = 0;
            openLightbox(currentLightboxIndex);
        });
    });

    function openLightbox(index) {
        renderLightboxItem(index);
        lightbox.classList.remove('hidden');
        // minor delay to allow display flex to apply before opacity transition
        setTimeout(() => lightbox.classList.add('visible'), 50);
        document.body.style.overflow = 'hidden'; // prevent bg scroll
    }

    function closeLightbox() {
        lightbox.classList.remove('visible');
        setTimeout(() => {
            lightbox.classList.add('hidden');
            lightboxContentContainer.innerHTML = ''; // stop videos
            document.body.style.overflow = 'auto';
        }, 400); // Wait for transition
    }

    function renderLightboxItem(index) {
        const item = mediaList[index];
        lightboxContentContainer.innerHTML = ''; // clear previous
        
        // simple scale transition effect
        lightboxContentContainer.style.transform = 'scale(0.95)';
        lightboxContentContainer.style.opacity = '0';

        if (item.type === 'video') {
            const vid = document.createElement('video');
            vid.src = item.src;
            vid.controls = true;
            vid.autoplay = true;
            vid.className = 'lightbox-media';
            lightboxContentContainer.appendChild(vid);
        } else {
            const img = document.createElement('img');
            img.src = item.src;
            img.className = 'lightbox-media';
            lightboxContentContainer.appendChild(img);
        }

        setTimeout(() => {
            lightboxContentContainer.style.transition = 'all 0.4s ease';
            lightboxContentContainer.style.transform = 'scale(1)';
            lightboxContentContainer.style.opacity = '1';
        }, 50);
    }

    function showNext() {
        currentLightboxIndex = (currentLightboxIndex + 1) % mediaList.length;
        renderLightboxItem(currentLightboxIndex);
    }

    function showPrev() {
        currentLightboxIndex = (currentLightboxIndex - 1 + mediaList.length) % mediaList.length;
        renderLightboxItem(currentLightboxIndex);
    }

    // Lightbox Event Listeners
    closeBtn.addEventListener('click', closeLightbox);
    nextBtn.addEventListener('click', showNext);
    prevBtn.addEventListener('click', showPrev);

    // Close on outside click
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
            closeLightbox();
        }
    });

    // Keyboard Navigation
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('hidden')) {
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowRight') showNext();
            if (e.key === 'ArrowLeft') showPrev();
        }
    });

});
