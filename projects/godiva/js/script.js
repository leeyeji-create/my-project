$(function () {
    const $s = $('.slide');
    const $b = $('.indicator .bar');
    const n  = $s.length;

    let i = 0;
    let t;

    function go(k) {
        i = (k + n) % n;
        $s.removeClass('active').eq(i).addClass('active');
        $b.removeClass('active').eq(i).addClass('active');
    }

    function play() {
        clearInterval(t);
        t = setInterval(() => go(i + 1), 3000);
    }

    $b.on('click', function () {
        go($(this).index());
        play();
    });

    go(0);
    play();

    // 햄버거 메뉴
    $(function () {
        const $win = $(window);
        const $body = $('body');
        const $hamburger = $('.hamburger');
        const $gnb = $('.gnb');
    
        const $headerLeft  = $('.header-left');
        const $headerRight = $('.header-right');
        const $moveItems = $headerLeft.find('a')
            .add($headerRight.find('a').not('.icon-link'));
    
        $moveItems.each(function () {
            const $a = $(this);
            if (!$a.data('ph')) {
                const $ph = $('<span class="ph" style="display:none;"></span>');
                $ph.insertBefore($a);
                $a.data('ph', $ph);
            }
        });
    
        function mobileOn() {
            if ($win.width() > 768) return;
    
            let $box = $gnb.children('.m-links');
            if (!$box.length) {
                $box = $('<div class="m-links"></div>');
                $gnb.prepend($box);
            }
    
            $moveItems.appendTo($box);
        }
    
        function mobileOff() {
            $moveItems.each(function () {
                const $a = $(this);
                const $ph = $a.data('ph');
                if ($ph && $ph.length) $a.insertAfter($ph);
            });
    
            $gnb.children('.m-links').remove();
        }
    
        function sync() {
            if ($win.width() <= 768) mobileOn();
            else {
                mobileOff();
                $gnb.show().removeAttr('style');
                $body.removeClass('menu-open');
            }
        }
    
        sync();
    
        $hamburger.on('click', function () {
            if ($win.width() > 768) return;
    
            mobileOn(); 
            $body.toggleClass('menu-open');
            $gnb.stop(true, true).fadeToggle(200);
        });
    
        $gnb.on('click', 'a', function () {
            if ($win.width() > 768) return;
    
            $gnb.fadeOut(200);
            $body.removeClass('menu-open');
        });
    
        $win.on('resize', sync);
    });
});
