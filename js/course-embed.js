// Open web links in new tabs and report the content height to the parent (Moodle) page
(function () {
    var section = document.getElementById('course');
    section.querySelectorAll('a[href^="http"]').forEach(function (a) {
        a.target = '_blank';
        a.rel = 'noopener';
    });
    function report() {
        parent.postMessage({ courseHeight: Math.ceil(section.getBoundingClientRect().height) }, '*');
    }
    window.addEventListener('load', report);
    window.addEventListener('resize', report);
    if (window.ResizeObserver) new ResizeObserver(report).observe(section);
    report();
})();
