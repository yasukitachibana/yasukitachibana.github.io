// Fit each embedded page to its content (heights are sent by course-embed.js and textbook.html)
(function () {
    var moved = false;
    ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (type) {
        window.addEventListener(type, function () { moved = true; }, { passive: true });
    });
    window.addEventListener('message', function (e) {
        document.querySelectorAll('iframe').forEach(function (f) {
            if (e.source !== f.contentWindow || !e.data) return;
            var height = e.data.courseHeight || e.data.textbookHeight;
            if (!(height > 0)) return;
            f.parentNode.style.setProperty('--h', Math.ceil(height) + 'px');
            // Opened with #schedule etc.: stay on that section while the heights settle
            var target = !moved && location.hash && document.getElementById(location.hash.slice(1));
            if (target) target.scrollIntoView({ behavior: 'instant' });
        });
    });
})();
