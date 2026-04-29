/* =====================================================
   MiMilo — script.js
   Улучшения: новый слайдер, scroll reveal, бургер-меню,
   sticky header, анимация принципов, touch-поддержка
   ===================================================== */

document.addEventListener('DOMContentLoaded', () => {

    /* ─────────────────────────────────────────
       1. STICKY HEADER — тень при скролле
    ───────────────────────────────────────── */
    const header = document.querySelector('.site-header');
    if (header) {
        window.addEventListener('scroll', () => {
            header.classList.toggle('scrolled', window.scrollY > 20);
        }, { passive: true });
    }


    /* ─────────────────────────────────────────
       2. БУРГЕР-МЕНЮ (мобильное)
    ───────────────────────────────────────── */
    const burger = document.querySelector('.nav-burger');
    const mobileMenu = document.querySelector('.mobile-menu');

    if (burger && mobileMenu) {
        burger.addEventListener('click', () => {
            const isOpen = burger.classList.toggle('open');
            mobileMenu.classList.toggle('open', isOpen);
            burger.setAttribute('aria-expanded', String(isOpen));
        });

        // Закрыть меню при клике на ссылку
        mobileMenu.querySelectorAll('.mobile-link').forEach(link => {
            link.addEventListener('click', () => {
                burger.classList.remove('open');
                mobileMenu.classList.remove('open');
                burger.setAttribute('aria-expanded', 'false');
            });
        });
    }


    /* ─────────────────────────────────────────
       3. СЛАЙДЕР КОЛЛЕКЦИИ
    ───────────────────────────────────────── */
    const track   = document.querySelector('.slider-track');
    const slides  = document.querySelectorAll('.slide');
    const dots    = document.querySelectorAll('.dot');
    const prevBtn = document.querySelector('.slider-btn.prev');
    const nextBtn = document.querySelector('.slider-btn.next');

    if (!track || slides.length === 0) return;  // слайдера нет — выходим

    let current    = 1;          // начинаем со второго (центральный)
    let autoTimer  = null;
    let isDragging = false;
    let startX     = 0;
    let diffX      = 0;

    // Выровнять трек так, чтобы активный слайд был по центру
    function getOffset(index) {
        const viewport   = track.parentElement;
        const viewW      = viewport.offsetWidth;
        const slideEl    = slides[index];
        const slideLeft  = slideEl.offsetLeft;
        const slideW     = slideEl.offsetWidth;
        // Сдвигаем трек так, чтобы центр активного слайда совпал с центром viewport
        return slideLeft - (viewW / 2) + (slideW / 2);
    }

    function goTo(index) {
        // Зациклить
        if (index < 0) index = slides.length - 1;
        if (index >= slides.length) index = 0;

        current = index;

        // Активный класс для слайдов
        slides.forEach((s, i) => s.classList.toggle('active', i === current));

        // Активная точка
        dots.forEach((d, i) => d.classList.toggle('active', i === current));

        // Сдвиг трека
        const offset = getOffset(current);
        track.style.transform = `translateX(-${Math.max(0, offset)}px)`;
    }

    // Кнопки
    if (prevBtn) prevBtn.addEventListener('click', () => { goTo(current - 1); resetAuto(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { goTo(current + 1); resetAuto(); });

    // Точки
    dots.forEach((dot, i) => {
        dot.addEventListener('click', () => { goTo(i); resetAuto(); });
    });

    // Клик по слайду — делаем активным
    slides.forEach((slide, i) => {
        slide.addEventListener('click', () => {
            if (!isDragging) { goTo(i); resetAuto(); }
        });
    });

    // ── Touch / Mouse drag ──
    function onDragStart(e) {
        isDragging = false;
        startX = e.type === 'touchstart' ? e.touches[0].clientX : e.clientX;
        diffX = 0;
    }

    function onDragMove(e) {
        const x = e.type === 'touchmove' ? e.touches[0].clientX : e.clientX;
        diffX = x - startX;
        if (Math.abs(diffX) > 5) isDragging = true;
    }

    function onDragEnd() {
        if (Math.abs(diffX) > 50) {
            goTo(diffX < 0 ? current + 1 : current - 1);
            resetAuto();
        }
        setTimeout(() => { isDragging = false; }, 0);
    }

    track.addEventListener('touchstart', onDragStart, { passive: true });
    track.addEventListener('touchmove',  onDragMove,  { passive: true });
    track.addEventListener('touchend',   onDragEnd);
    track.addEventListener('mousedown',  onDragStart);
    track.addEventListener('mousemove',  onDragMove);
    track.addEventListener('mouseup',    onDragEnd);
    track.addEventListener('mouseleave', onDragEnd);

    // ── Автопрокрутка ──
    function startAuto() {
        autoTimer = setInterval(() => goTo(current + 1), 5000);
    }

    function resetAuto() {
        clearInterval(autoTimer);
        startAuto();
    }

    // Пауза при наведении
    const sliderWrapper = document.querySelector('.slider-wrapper');
    if (sliderWrapper) {
        sliderWrapper.addEventListener('mouseenter', () => clearInterval(autoTimer));
        sliderWrapper.addEventListener('mouseleave', startAuto);
    }

    // Инициализация
    goTo(current);
    startAuto();

    // Пересчёт при ресайзе
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => goTo(current), 100);
    }, { passive: true });


    /* ─────────────────────────────────────────
       4. SCROLL REVEAL — анимация появления
    ───────────────────────────────────────── */
    const revealElements = document.querySelectorAll('.reveal');
    const principles     = document.querySelectorAll('.principle');

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    revealElements.forEach(el => revealObserver.observe(el));

    // Принципы с задержкой появления
    const principleObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const index = Array.from(principles).indexOf(entry.target);
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, index * 150);
                principleObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.2 });

    principles.forEach(p => principleObserver.observe(p));


    /* ─────────────────────────────────────────
       5. ПАРАЛЛАКС для фонового текста (Сияние)
    ───────────────────────────────────────── */
    const bgText = document.querySelector('.radiance-bg-text');
    if (bgText) {
        window.addEventListener('scroll', () => {
            const rect = bgText.getBoundingClientRect();
            if (rect.top < window.innerHeight && rect.bottom > 0) {
                const progress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
                bgText.style.transform = `translateY(${(progress - 0.5) * 40}px)`;
            }
        }, { passive: true });
    }


    /* ─────────────────────────────────────────
       6. ФОРМА — отправка с уведомлением
    ───────────────────────────────────────── */
    const submitBtn = document.querySelector('.submit-btn');
    if (submitBtn) {
        submitBtn.addEventListener('click', () => {
            const nameInput  = document.querySelector('input[name="name"]');
            const phoneInput = document.querySelector('input[name="phone"]');
            const consent    = document.getElementById('checkbox4');

            if (!nameInput.value.trim()) {
                nameInput.style.borderBottomColor = '#c0766a';
                nameInput.focus();
                return;
            }
            if (!phoneInput.value.trim()) {
                phoneInput.style.borderBottomColor = '#c0766a';
                phoneInput.focus();
                return;
            }
            if (!consent.checked) {
                consent.parentElement.style.opacity = '0.5';
                setTimeout(() => consent.parentElement.style.opacity = '1', 800);
                return;
            }

            // Успешная отправка
            submitBtn.textContent = 'отправлено ✓';
            submitBtn.style.background    = 'var(--clr-brown)';
            submitBtn.style.color         = 'var(--clr-bg-warm)';
            submitBtn.disabled = true;

            setTimeout(() => {
                submitBtn.textContent = 'отправить';
                submitBtn.style.background = '';
                submitBtn.style.color      = '';
                submitBtn.disabled = false;
                nameInput.value  = '';
                phoneInput.value = '';
            }, 3000);
        });

        // Сброс ошибки при вводе
        document.querySelectorAll('.input-wrap input').forEach(input => {
            input.addEventListener('input', () => {
                input.style.borderBottomColor = '';
            });
        });
    }

});