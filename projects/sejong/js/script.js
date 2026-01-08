$(function () {
    // #booking
    (function () {
        const $booking = $('#booking');
        if (!$booking.length) return;

        const $wrap = $booking.find('.slides');

        function move(dir) {
            const $slides = $wrap.children('.slide');

            if (dir === 'prev') {
                $slides.last().prependTo($wrap);
            } else {
                $slides.first().appendTo($wrap);
            }
        }

        $booking.on('click', '.booking-nav.prev', function () {
            move('prev');
        });

        $booking.on('click', '.booking-nav.next', function () {
            move('next');
        });

        $wrap.on('click', '.slide', function () {
            const idx = $(this).index();

            if (idx === 0) move('prev');
            if (idx === 2) move('next');
        });
    })();

    // #schedule
    (function () {
        const $s = $('#schedule');
        if (!$s.length) return;

        const $events = $s.find('.event');
        const $msg    = $s.find('.audience-message');
        const $cta    = $s.find('.audience-cta');
        const $img    = $cta.find('img');

        const offImg  = $img.attr('src');
        const onImg   = 'images/cta_2_33.png';

        function getTotal() {
            let sum = 0;
            $s.find('.count').each(function () {
                const n = parseInt($(this).text(), 10) || 0;
                sum += n;
            });
            return sum;
        }

        function update() {
            const total = getTotal();
            const $sel  = $events.filter('.active');

            $cta.removeClass('active').prop('disabled', true);
            $img.attr('src', offImg);

            if (!total) {
                $msg.text('최소 1명 이상 선택해주세요');
                return;
            }
            if (!$sel.length) {
                $msg.text('공연 일정을 선택해주세요');
                return;
            }

            const day   = $.trim($sel.closest('.day').find('.day-num').text());
            const title = $.trim($sel.text());
            const msg   = '11월 ' + day + '일, 『' + title + '』 포함 총 ' + total + '명 선택하셨습니다.';

            $msg.text(msg);
            $cta.addClass('active').prop('disabled', false);
            $img.attr('src', onImg);
        }

        $s.on('click', '.event', function () {
            $events.removeClass('active');
            $(this).addClass('active');
            update();
        });

        $s.on('click', '.btn-plus', function () {
            const $c = $(this).siblings('.count');
            const n  = parseInt($c.text(), 10) || 0;
            $c.text(n + 1);
            update();
        });

        $s.on('click', '.btn-minus', function () {
            const $c = $(this).siblings('.count');
            const n  = parseInt($c.text(), 10) || 0;
            if (n > 0) {
                $c.text(n - 1);
            }
            update();
        });

        // schedule modal 
        const $modal   = $('#schedule-modal');
        const $overlay = $modal.find('.schedule-modal__overlay');
        const $desc    = $modal.find('.schedule-modal__desc');
        const $okBtn   = $modal.find('button');

        function openModal(html) {
            $desc.html(html);
            $modal.addClass('is-open').attr('aria-hidden', 'false');
            $('body').addClass('modal-open');
        }

        function closeModal() {
            $modal.removeClass('is-open').attr('aria-hidden', 'true');
            $('body').removeClass('modal-open');
        }

        $cta.on('click', function () {
            if (!$cta.hasClass('active')) return;

            const $sel = $events.filter('.active');
            const day  = $.trim($sel.closest('.day').find('.day-num').text());
            const t    = $.trim($sel.text());

            let info = '';
            info += '11월 ' + day + '일<br>';
            info += '공연: ' + t + '<br><br>';

            $s.find('.audience-row').each(function () {
                const label = $.trim($(this).find('.label').text());
                const cnt   = parseInt($.trim($(this).find('.count').text()), 10) || 0;

                if (cnt > 0) {
                    info += label + ' ' + cnt + '명<br>';
                }
            });

            openModal(info);
        });

        $overlay.on('click', closeModal);
        $okBtn.on('click', closeModal);

        $(document).on('keydown', function (e) {
            if (!$modal.hasClass('is-open')) return;
            if (e.key === 'Escape') closeModal();
        });
    })();

    // #exhibit
    (function () {
        const $track = $('.exhibit-track');
        if (!$track.length) return;

        const $slider = $('.exhibit-slider');

        let itemWidth = $track.children('.exhibit-item').first().outerWidth(true);
        let moving    = false;
        let timer     = null;

        function setCenter() {
            const $children = $track.children('.exhibit-item');
            const mid = Math.floor($children.length / 2);
            $children.removeClass('center')
                     .eq(mid).addClass('center');
        }

        function move(dir) {
            if (moving) return;
            moving = true;

            const $children = $track.children('.exhibit-item');
            const len = $children.length;
            const mid = Math.floor(len / 2);
            const targetIndex = (dir === 'next')
                ? (mid + 1) % len
                : (mid - 1 + len) % len;

            $children.removeClass('center')
                     .eq(targetIndex).addClass('center');

            if (dir === 'next') {
                $track
                    .removeClass('no-anim')
                    .css('transform', 'translateX(-' + itemWidth + 'px)')
                    .one('transitionend', function () {
                        $track
                            .addClass('no-anim')
                            .css('transform', 'translateX(0)')
                            .append($track.children().first());

                        setCenter();
                        this.offsetWidth;
                        $track.removeClass('no-anim');
                        moving = false;
                    });
            } else {
                $track
                    .addClass('no-anim')
                    .prepend($track.children().last())
                    .css('transform', 'translateX(-' + itemWidth + 'px)');

                $track[0].offsetWidth;

                $track
                    .removeClass('no-anim')
                    .css('transform', 'translateX(0)')
                    .one('transitionend', function () {
                        setCenter();
                        moving = false;
                    });
            }
        }

        function startAuto() {
            if (timer) return;
            timer = setInterval(function () {
                move('next');
            }, 2000);
        }

        function stopAuto() {
            if (!timer) return;
            clearInterval(timer);
            timer = null;
        }

        $track.on('click', '.exhibit-item', function () {
            if (moving) return;

            const $children = $track.children('.exhibit-item');
            const mid = Math.floor($children.length / 2);
            const idx = $(this).index();

            if (idx === mid) {
                return;
            } else if (idx < mid) {
                move('prev');
            } else {
                move('next');
            }
        });

        $slider.on('mouseenter', function () {
            stopAuto();
        }).on('mouseleave', function () {
            startAuto();
        });

        setCenter();
        startAuto();

        $(window).on('resize', function () {
            itemWidth = $track.children('.exhibit-item').first().outerWidth(true);
        });
    })();

    // 햄버거 메뉴
    $(function () {
        const $hamburger = $('.hamburger');
        const $nav = $('.nav');
        const $body = $('body');
    
        $hamburger.on('click', function () {
            $(this).toggleClass('active');
            $nav.fadeToggle(300);
            $body.toggleClass('menu-open');
        });
    
        $('.nav a').on('click', function () {
            if (window.innerWidth <= 1024) {
                $hamburger.removeClass('active');
                $nav.fadeOut(300);
                $body.removeClass('menu-open');
            }
        });
        $(window).on('resize', function () {
            if (window.innerWidth > 1024) {
                $nav.stop(true, true).show().removeAttr('style');
                $hamburger.removeClass('active');
                $body.removeClass('menu-open');
            }
        });
    });
});