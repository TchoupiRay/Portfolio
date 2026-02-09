document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initScrollEffects();
    initActiveNavLink();
    initCompetenceModal();
    initImageLightbox();
    initSaeAccordion();
});

function initNavigation() {
    const navToggle = document.querySelector('.nav-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (navToggle && navLinks) {
        navToggle.addEventListener('click', () => {
            navLinks.classList.toggle('open');
            navToggle.classList.toggle('active');
        });

        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('open');
                navToggle.classList.remove('active');
            });
        });
    }
}

function initScrollEffects() {
    const header = document.querySelector('.header');
    if (header) {
        window.addEventListener('scroll', () => {
            header.classList.toggle('scrolled', window.scrollY > 50);
        });
    }
}

function initActiveNavLink() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const projetEcolePages = ['but1.html', 'but2.html', 'but3.html'];
    document.querySelectorAll('.nav-links a').forEach(link => {
        const href = link.getAttribute('href');
        const isActive = href === currentPage ||
            (currentPage === '' && href === 'index.html') ||
            (href === 'projet.html' && projetEcolePages.includes(currentPage));
        if (isActive) link.classList.add('active');
    });
}

let competencesData = null;

async function loadCompetencesData() {
    if (competencesData) return competencesData;
    try {
        const response = await fetch('js/data/competences.json');
        competencesData = await response.json();
        return competencesData;
    } catch (error) {
        return null;
    }
}

function initCompetenceModal() {
    if (!document.querySelector('.competence-group')) return;
    if (!document.getElementById('competence-modal')) {
        createModalHTML();
    }
    loadCompetencesData().then(data => {
        if (data) setupClickableYearSections(data);
    });
    setupModalClose();
}

function createModalHTML() {
    const modalHTML = `
        <div id="competence-modal" class="modal-overlay">
            <div class="modal-content">
                <div class="modal-header">
                    <div class="modal-header-info">
                        <div class="competence-icon" id="modal-icon"></div>
                        <div>
                            <h3 id="modal-title"></h3>
                            <p id="modal-subtitle"></p>
                        </div>
                    </div>
                    <button class="modal-close" aria-label="Fermer">✕</button>
                </div>
                <div class="modal-body">
                    <ul class="modal-ac-list" id="modal-ac-list"></ul>
                    <div class="modal-situations" id="modal-situations" style="display: none;">
                        <h4>📋 Situations Professionnelles</h4>
                        <ul id="modal-situations-list"></ul>
                    </div>
                </div>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function setupClickableYearSections(data) {
    document.querySelectorAll('.competence-group').forEach(group => {
        const header = group.querySelector('.competence-header');
        const icon = header?.querySelector('.competence-icon');
        const title = header?.querySelector('.competence-title h3')?.textContent;
        const subtitle = header?.querySelector('.competence-title p')?.textContent;

        let competenceId = null;
        if (icon?.classList.contains('administrer')) competenceId = 'administrer';
        else if (icon?.classList.contains('connecter')) competenceId = 'connecter';
        else if (icon?.classList.contains('programmer')) competenceId = 'programmer';
        else if (icon?.classList.contains('securiser')) competenceId = 'securiser';
        else if (icon?.classList.contains('surveiller')) competenceId = 'surveiller';

        const competence = data.competences?.find(c => c.id === competenceId);
        if (!competence) return;

        group.querySelectorAll('.matrix-year-section').forEach(section => {
            const yearTitle = section.querySelector('.matrix-year-title')?.textContent?.trim();
            let yearKey = yearTitle === 'BUT 1' ? 'but1' : yearTitle === 'BUT 2' ? 'but2' : yearTitle === 'BUT 3' ? 'but3' : null;
            if (!yearKey || !competence.acs?.[yearKey]) return;

            section.classList.add('clickable');
            section.addEventListener('click', (e) => {
                if (e.target.closest('.sae-btn')) return;
                openCompetenceModal(competence, yearKey, title, subtitle, icon?.textContent);
            });
        });
    });
}

function openCompetenceModal(competence, yearKey, title, subtitle, iconEmoji) {
    const modal = document.getElementById('competence-modal');
    const modalIcon = document.getElementById('modal-icon');
    const modalTitle = document.getElementById('modal-title');
    const modalSubtitle = document.getElementById('modal-subtitle');
    const modalACList = document.getElementById('modal-ac-list');
    const modalSituations = document.getElementById('modal-situations');
    const modalSituationsList = document.getElementById('modal-situations-list');

    modalIcon.textContent = iconEmoji || '📦';
    modalIcon.className = `competence-icon ${competence.id}`;
    modalTitle.textContent = `${title} — ${yearKey.toUpperCase().replace('BUT', 'BUT ')}`;
    modalSubtitle.textContent = subtitle;

    const acs = competence.acs[yearKey] || [];
    modalACList.innerHTML = acs.map(ac => `
        <li class="modal-ac-item">
            <span class="modal-ac-code">${ac.code}</span>
            <div class="modal-ac-content">
                <div class="modal-ac-name">${ac.shortName}</div>
                <div class="modal-ac-description">${ac.description}</div>
            </div>
        </li>
    `).join('');

    const situations = competence.situations?.[yearKey] || [];
    if (situations.length > 0) {
        modalSituations.style.display = 'block';
        modalSituationsList.innerHTML = situations.map(s => `<li>${s}</li>`).join('');
    } else {
        modalSituations.style.display = 'none';
    }

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeCompetenceModal() {
    const modal = document.getElementById('competence-modal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

function setupModalClose() {
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal-overlay') || e.target.classList.contains('modal-close')) {
            closeCompetenceModal();
        }
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeCompetenceModal();
    });
}

function initSaeAccordion() {
    if (!document.querySelector('.sae-modal-overlay')) {
        const modalHTML = `
            <div class="sae-modal-overlay" id="sae-modal">
                <div class="sae-modal">
                    <div class="sae-modal-header">
                        <h3 id="sae-modal-title"></h3>
                        <button class="sae-modal-close" aria-label="Fermer">×</button>
                    </div>
                    <div class="sae-modal-body" id="sae-modal-body"></div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    const modal = document.getElementById('sae-modal');
    const modalTitle = document.getElementById('sae-modal-title');
    const modalBody = document.getElementById('sae-modal-body');
    const modalClose = modal.querySelector('.sae-modal-close');

    function closeSaeModal() {
        modal.querySelectorAll('video').forEach(v => {
            v.pause();
        });
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }

    modalClose.addEventListener('click', closeSaeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeSaeModal();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeSaeModal();
    });

    document.querySelectorAll('.sae-accordion').forEach(card => {
        const header = card.querySelector('.project-card-header');
        const content = card.querySelector('.project-card-content');
        if (!header || !content) return;

        const sections = Array.from(content.children).filter(el => el !== header);
        if (sections.length === 0) return;

        const body = document.createElement('div');
        body.className = 'sae-accordion-body';
        sections.forEach(s => body.appendChild(s));
        content.appendChild(body);

        header.addEventListener('click', (e) => {
            e.preventDefault();
            const title = header.querySelector('.project-card-title')?.textContent || '';
            const code = header.querySelector('.project-card-code')?.textContent || '';
            modalTitle.textContent = `${code} — ${title}`;
            modalBody.innerHTML = '';
            Array.from(body.children).forEach(el => {
                modalBody.appendChild(el.cloneNode(true));
            });
            const carousel = modalBody.querySelector('.w11-carousel');
            if (carousel) initW11Carousel(carousel);
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    });
}

function initW11Carousel(carousel) {
    const viewport = carousel.querySelector('.w11-carousel-viewport');
    const track = carousel.querySelector('.w11-carousel-track');
    const slides = carousel.querySelectorAll('.w11-carousel-slide');
    const dots = carousel.querySelectorAll('.w11-carousel-dot');
    const prevBtn = carousel.querySelector('.w11-carousel-prev');
    const nextBtn = carousel.querySelector('.w11-carousel-next');
    const total = slides.length;
    if (total === 0 || !track || !viewport) return;
    let index = 0;

    function goTo(i) {
        index = (i + total) % total;
        const viewportWidth = viewport.offsetWidth;
        track.style.transform = 'translateX(-' + (index * viewportWidth) + 'px)';
        slides.forEach(s => s.classList.remove('active'));
        dots.forEach(d => d.classList.remove('active'));
        slides[index].classList.add('active');
        if (dots[index]) dots[index].classList.add('active');
        slides.forEach(s => {
            const vid = s.querySelector('video');
            if (vid) vid.pause();
        });
        const v = slides[index].querySelector('video');
        if (v) v.play().catch(() => {});
    }

    if (prevBtn) prevBtn.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); goTo(index - 1); });
    if (nextBtn) nextBtn.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); goTo(index + 1); });
    dots.forEach((dot, i) => {
        dot.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); goTo(i); });
    });
}

function initImageLightbox() {
    if (!document.querySelector('.image-lightbox')) {
        const lightbox = document.createElement('div');
        lightbox.className = 'image-lightbox';
        lightbox.innerHTML = '<button class="lightbox-close">&times;</button><img src="" alt="Image agrandie">';
        document.body.appendChild(lightbox);

        lightbox.addEventListener('click', () => lightbox.classList.remove('active'));
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && lightbox.classList.contains('active')) {
                lightbox.classList.remove('active');
            }
        });
    }

    const lightbox = document.querySelector('.image-lightbox');
    const lightboxImg = lightbox?.querySelector('img');
    document.querySelectorAll('.zoomable-image').forEach(img => {
        img.addEventListener('click', () => {
            if (lightboxImg) lightboxImg.src = img.src;
            if (lightboxImg) lightboxImg.alt = img.alt;
            lightbox?.classList.add('active');
        });
    });
}
