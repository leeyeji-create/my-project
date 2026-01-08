$(function () {
    const $win    = $(window);
    const $doc    = $('html');  
    const $body   = $('body');
    const $pages  = $('.page');      
    const $header = $('.header');

    let isAnimating = false;  
    let snapEnabled = false;  

    // #intro
    $body.addClass('no-scroll');
    $header.removeClass('show');

    function getCurrentIndexByScroll() {
        const scrollMid = $win.scrollTop() + $win.height() / 2;
        let foundIndex = 0;

        $pages.each(function (i) {
            const top = $(this).offset().top || 0;
            if (scrollMid >= top) {
                foundIndex = i;
            }
        });
        return foundIndex;
    }

    $('.card').on('click', function () {
        $('#intro').fadeOut(700, function () {
            $('#home').addClass('show');
            $body.removeClass('no-scroll');
            $header.addClass('show');

            snapEnabled = true;  

            const $home = $('#home');
            const top   = $home.length ? ($home.offset().top || 0) : 0;
            $doc.stop(true).scrollTop(top); 
        });
    });


    // 페이지 스크롤
    function snapToPage(deltaY) {
        if (!snapEnabled || isAnimating || !deltaY) return;

        const currentIndex = getCurrentIndexByScroll();
        let targetIndex    = currentIndex;

        if (deltaY > 0) { 
            if (currentIndex >= $pages.length - 1) return;
            targetIndex = currentIndex + 1;
        } else if (deltaY < 0) { 
            if (currentIndex <= 0) return;
            targetIndex = currentIndex - 1;
        } else {
            return;
        }

        const targetTop = $pages.eq(targetIndex).offset().top || 0;

        isAnimating = true;
        $doc.stop(true).animate(
            { scrollTop: targetTop },
            650,
            function () { isAnimating = false; }
        );
    }

    // 휠 이벤트로 스냅 이동
    function onWheel(event) {
        if (!snapEnabled) return;
        if ($body.hasClass('modal-open')) return; 

        event.preventDefault();
        const oe     = event;
        const deltaY = oe.deltaY || (oe.wheelDelta * -1);

        snapToPage(deltaY);
    }

    window.addEventListener('wheel', onWheel, { passive: false });

    // 키보드 휠 이동
    $(document).on('keydown', function (e) {
        if (!snapEnabled) return;
        if (isAnimating) return;
        if ($body.hasClass('modal-open')) return;

        const tag = e.target.tagName.toLowerCase();
        if (tag === 'input' || tag === 'textarea' || e.target.isContentEditable) return;

        if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
            e.preventDefault();
            snapToPage(120);
            return;
        }

        if (e.key === 'ArrowUp' || e.key === 'PageUp') {
            e.preventDefault();
            snapToPage(-120);
            return;
        }
    });

    $win.on('resize', function () {
        if (!snapEnabled || isAnimating) return;

        const idx = getCurrentIndexByScroll();
        const top = $pages.eq(idx).offset().top || 0;

        $doc.stop(true).scrollTop(top);   
    });


    // 헤더 클릭 -> 부드러운 이동
    $('.header a[href^="#"]').on('click', function (e) {
        e.preventDefault();
        if (!snapEnabled) return;

        const targetId = $(this).attr('href');
        const $target  = $(targetId);
        if (!$target.length) return;

        const top = $target.offset().top || 0;

        isAnimating = true;
        $doc.stop(true).animate(
            { scrollTop: top },
            650,
            function () { isAnimating = false; }
        );
    });


    // graphic + 모달
    const $slider   = $('.graphic-slider');
    const hasSlider = $slider.length > 0;

    if (hasSlider) {
        const $track = $slider.find('.g-track');
        const $items = $track.find('.g-item');
        const $prev  = $slider.find('.g-btn.prev');
        const $next  = $slider.find('.g-btn.next');

        let perView  = 3;   
        let step     = 0; 
        let maxIndex = 0;   
        let curIndex = 0; 

        function getPerView() {
            const w = $win.width();
            return (w <= 768) ? 2 : 3;
        }

        function applyOffset() {
            const offset = -(step * curIndex);
            $track.css('transform', 'translateX(' + offset + 'px)');
        }

        function recalc() {
            perView = getPerView();

            const itemWidth = $items.outerWidth();
            const gap = parseFloat(
                $track.css('column-gap') || $track.css('gap') || 0
            );

            step    = itemWidth + gap;
            maxIndex = Math.max(0, $items.length - perView);

            if (curIndex > maxIndex) curIndex = maxIndex;
            applyOffset();
        }
        $prev.on('click', function () {
            if (curIndex <= 0) return;
            curIndex -= 1;
            applyOffset();
        });
        $next.on('click', function () {
            if (curIndex >= maxIndex) return;
            curIndex += 1;
            applyOffset();
        });

        $win.on('resize', recalc);
        recalc();

        // 모달 연결
        $items.each(function (idx) {
            $(this).attr('data-modal', '#g-modal-' + (idx + 1));
        });

        $items.on('click', function () {
            const target = $(this).data('modal');
            if (!target) return;

            $(target).addClass('show');
            $body.addClass('modal-open');
        });
        $(document).on('click', '.g-modal__close', function () {
            $(this).closest('.g-modal').removeClass('show');
            $body.removeClass('modal-open');
        });
        $(document).on('click', '.g-modal__content', function (e) {
            e.stopPropagation();
        });
    }

    // #home 타이핑 효과
    const $ko = $('.profile-name .ko');
    const $en = $('.profile-name .en');

    if ($ko.length && $en.length) {
        const koFull = $.trim($ko.text());
        const enFull = $.trim($en.text());

        $ko.text('');
        $en.text('');

        function typeText($el, fullText, speed, done) {
            let i   = 0;
            const len = fullText.length;

            const timer = setInterval(function () {
                $el.text(fullText.slice(0, i + 1));
                i++;

                if (i >= len) {
                    clearInterval(timer);
                    if (typeof done === 'function') done();
                }
            }, speed);
        }

        function startTyping() {
            if ($ko.data('typed')) return;
            $ko.data('typed', true);
            $en.addClass('typing');

            typeText($ko, koFull, 400);
            typeText($en, enFull, 200, function () {
                $en.removeClass('typing');
            });
        }

        const home = document.getElementById('home');

        if (home && 'IntersectionObserver' in window) {
            const observer = new IntersectionObserver(
                function (entries) {
                    entries.forEach(function (entry) {
                        if (entry.isIntersecting) {
                            startTyping();
                        }
                    });
                },
                { threshold: 0.6 }
            );
            observer.observe(home);
        } else {
            startTyping();
        }
    }
});