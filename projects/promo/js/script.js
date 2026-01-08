if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
}
document.addEventListener("DOMContentLoaded", function () {
    const $win   = $(window);
    const $doc   = $("html");
    const $body  = $("body");

    const $intro   = $("#intro");
    const $menu    = $("#menu");
    const $trailer = $("#trailer");
    const $players = $("#players");
    const $story   = $("#story");
    const $games   = $("#games");

    const $cta       = $(".intro-cta");
    const $logo      = $(".intro-logo");
    const $guard     = $(".intro-guard");
    const $introDesc = $(".intro-desc");

    const $navMenu  = $(".nav-menu");
    const $backBtn  = $(".back");
    const $moreBtn  = $(".more");
    const $moreMenu = $(".more-menu");

    const $modals    = $(".game-modal");

    let introFinished   = false;
    let isTransitioning = false;
    let storyScrollEl   = null;

    // 새로고침 시 항상 intro 맨 위 + hash 제거
    if (location.hash) {
        history.replaceState(null, "", location.pathname + location.search);
    }

    $doc.scrollTop(0);
    setTimeout(function () {
        window.scrollTo(0, 0);
    }, 0);

    // 검은 오버레이
    const $fader = $('<div id="page-fader"></div>').css({
        position: "fixed",
        inset: 0,
        background: "#000",
        opacity: 0,
        pointerEvents: "none",
        zIndex: 9999,
        display: "block",
    });
    $body.append($fader);

    // back버튼
    function closeMoreMenu() {
        if ($moreMenu && $moreMenu.length) {
            $moreMenu.stop(true, true).fadeOut(150);
        }
    }

    // back/more 표시 제어
    function updateNavVisibility(targetId) {
      
        if (targetId === "#intro" || targetId === "#menu") {
            $backBtn.removeClass("is-visible");
            $moreBtn.removeClass("is-visible");
            closeMoreMenu();
            return;
        }

        $backBtn.addClass("is-visible");
        $moreBtn.addClass("is-visible");
    }
    updateNavVisibility("#intro");

    // 더보기 토글
    $moreBtn.on("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        $moreMenu.fadeToggle(180);
    });

    $moreMenu.on("click", function (e) {
        e.stopPropagation();
    });

    $(document).on("click", function () {
        closeMoreMenu();
    });

    $(document).on("keydown", function (e) {
        if (e.key === "Escape") {
            closeMoreMenu();
        }
    });

    // 더보기 메뉴 -> 섹션 이동
    $moreMenu.on("click", "button[data-target]", function (e) {
        e.preventDefault();
        if (!introFinished) return;

        const targetId = $(this).data("target");
        const $target  = $(targetId);
        if (!$target.length) return;

        closeMoreMenu();

        if (targetId === "#players" && window.playersReset) {
            window.playersReset();
        }
        if (targetId === "#story" && window.storyReset) {
            window.storyReset();
        }

        updateNavVisibility(targetId);

        if (storyScrollEl) {
            if (targetId === "#story") {
                storyScrollEl.classList.add("is-visible");
                storyScrollEl.classList.remove("hide");
            } else {
                storyScrollEl.classList.remove("is-visible", "hide");
            }
        }

        fadeJumpTo($target);
    });

    // 스크롤 차단
    function globalScrollBlocker(e) {
        const t = e.target;
        // story 안이면 스크롤 허용
        if (t.closest && t.closest("#story")) {
            return;
        }
        e.preventDefault();
    }

    window.addEventListener("wheel", globalScrollBlocker, { passive: false });
    window.addEventListener("touchmove", globalScrollBlocker, { passive: false });

    // 키보드 스크롤 방지
    $(document).on("keydown", function (e) {
        const tag = (e.target.tagName || "").toLowerCase();
        if (tag === "input" || tag === "textarea") return;

        if (e.target.closest && e.target.closest("#story")) return;

        const keys = [
            "ArrowUp", "ArrowDown",
            "ArrowLeft", "ArrowRight",
            "PageUp", "PageDown",
            "Home", "End", " "
        ];

        if (keys.includes(e.key)) {
            e.preventDefault();
        }
    });

    function jumpInstant($target) {
        if (!$target.length) return;
        const top = $target.offset().top || 0;
        $(window).scrollTop(top);
    }

    // 페이드 전환
    function fadeJumpTo($target) {
        if (!$target.length || isTransitioning) return;
        isTransitioning = true;

        const top = $target.offset().top || 0;

        $fader
            .css({ pointerEvents: "auto" })
            .stop(true)
            .animate({ opacity: 0.7 }, 160, function () {
                $(window).scrollTop(top);
                $fader.animate({ opacity: 0 }, 200, function () {
                    $fader.css({ pointerEvents: "none" });
                    isTransitioning = false;
                });
            });
    }

    // intro -> menu
    $cta.on("click", function () {
        if (introFinished) return;
        introFinished = true;

        $guard.addClass("fade-out");
        $cta.fadeOut(200);
        $introDesc.fadeOut(200);

        $logo.addClass("logo-fixed");

        setTimeout(function () {
            jumpInstant($menu);
            updateNavVisibility("#menu");
        }, 350);
    });

    // menu → 각 섹션
    $(".menu-list a[href^='#']").on("click", function (e) {
        e.preventDefault();
        if (!introFinished) return;

        const targetId = $(this).attr("href");
        const $target  = $(targetId);
        if (!$target.length) return;

        closeMoreMenu();

        // 섹션별 상태 리셋
        if (targetId === "#players" && window.playersReset) {
            window.playersReset();
        }
        if (targetId === "#story" && window.storyReset) {
            window.storyReset();
        }
        updateNavVisibility(targetId);

        if (storyScrollEl) {
            if (targetId === "#story") {
                storyScrollEl.classList.add("is-visible");
                storyScrollEl.classList.remove("hide");
            } else {
                storyScrollEl.classList.remove("is-visible", "hide");
            }
        }
        fadeJumpTo($target);
    });

    // back 버튼 -> 언제나 menu로
    $backBtn.on("click", function (e) {
        e.preventDefault();
        if (isTransitioning) return;
        isTransitioning = true;

        closeMoreMenu();

        $fader
            .css({ pointerEvents: "auto" })
            .stop(true)
            .animate({ opacity: 1 }, 160, function () {

                if (window.storyReset)   window.storyReset();
                if (window.playersReset) window.playersReset();
                $modals.removeClass("is-open");
                $body.removeClass("no-scroll");

                if (storyScrollEl) {
                    storyScrollEl.classList.remove("is-visible", "hide");
                }

                updateNavVisibility("#menu");

                const top = $menu.offset().top || 0;
                $(window).scrollTop(top);

                $fader.animate({ opacity: 0 }, 200, function () {
                    $fader.css({ pointerEvents: "none" });
                    isTransitioning = false;
                });
            });
    });

    // players
    (function initPlayersSlider() {
        const $slider = $(".players-slider");
        const $cards  = $slider.find(".player-card");
        const $page   = $(".players-page");
        const $prev   = $(".players-prev");
        const $next   = $(".players-next");

        if (!$slider.length || !$cards.length) return;

        const total    = $cards.length;
        const perPage  = 3;
        const maxPage  = Math.ceil(total / perPage);
        let current    = 1;

        function getStepWidth() {
            if (total <= perPage) return 0;

            const $first  = $cards.eq(0);
            const $nextPg = $cards.eq(perPage);

            const left1 = $first.position().left;
            const left2 = $nextPg.position().left;

            return left2 - left1;
        }
        function updateSlider() {
            const step   = getStepWidth();
            const offset = -step * (current - 1);

            $slider.css("transform", `translateX(${offset}px)`);
            $page.text(`${current}/${maxPage}`);
        }
        $next.on("click", function () {
            if (current >= maxPage) return;
            current++;
            updateSlider();
        });
        $prev.on("click", function () {
            if (current <= 1) return;
            current--;
            updateSlider();
        });
        window.playersReset = function () {
            current = 1;
            updateSlider();
        };

        setTimeout(updateSlider, 0);

        $win.on("resize", function () {
            updateSlider();
        });
    })();

    // story
    (function initStory() {
        const triggers = document.querySelectorAll(".story-trigger");
        const images   = document.querySelectorAll(".story-img");
        const texts    = document.querySelectorAll(".story-text");
        storyScrollEl  = document.querySelector(".story-scroll");
        const storyEl  = document.getElementById("story");

        if (!triggers.length || !images.length || !texts.length || !storyEl) return;

        const lastIndex = triggers.length - 1;

        if (storyScrollEl) {
            storyScrollEl.classList.remove("hide");
        }

        function updateScrollArrow(idx) {
            if (!storyScrollEl) return;

            if (lastIndex > 0 && idx === lastIndex) {
                storyScrollEl.classList.add("hide");
            } else {
                storyScrollEl.classList.remove("hide");
            }
        }
        function setActive(index) {
            texts.forEach((text) => {
                text.classList.remove("is-active");
            });
            images.forEach((img) => {
                img.classList.toggle(
                    "is-active",
                    Number(img.dataset.index) === index
                );
            });
            texts.forEach((text) => {
                if (Number(text.dataset.index) === index) {
                    text.classList.add("is-active");
                }
            });

            updateScrollArrow(index);
        }

        setActive(0);

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const idx = Number(entry.target.dataset.index);
                        setActive(idx);
                    }
                });
            },
            { threshold: 0.5 }
        );

        triggers.forEach((trigger) => observer.observe(trigger));

        window.storyReset = function () {
            storyEl.scrollTop = 0;
            setActive(0);
            if (storyScrollEl) {
                storyScrollEl.classList.remove("hide");
            }
        };
    })();

    // games
    (function initGameModals() {
        const $cards = $(".game-card");

        if (!$cards.length || !$modals.length) return;

        $cards.on("click", function () {
            const targetId = $(this).data("modal");
            const $target  = $("#" + targetId);
            if (!$target.length) return;

            $modals.removeClass("is-open");
            $target.addClass("is-open");
            $body.addClass("no-scroll");
        });

        $modals.on("click", function (e) {
            const $t = $(e.target);
            if (
                $t.is(".game-modal__backdrop") ||
                $t.is(".game-modal__close") ||
                $t.closest(".game-modal__close").length
            ) {
                $modals.removeClass("is-open");
                $body.removeClass("no-scroll");
            }
        });

        $(document).on("keydown", function (e) {
            if (e.key === "Escape") {
                $modals.removeClass("is-open");
                $body.removeClass("no-scroll");
            }
        });
    })();
});