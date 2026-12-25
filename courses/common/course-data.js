// Fills a course page from the year's data.js (window.COURSE):
//   data-field="name" etc. gets that value; <tbody id="schedule"> gets the schedule rows.
(function () {
    var C = window.COURSE, PDF = 'https://mozilla.github.io/pdf.js/web/viewer.html?file=https://yasukitachibana.github.io/files/IntroStructuralMechanics_Textbook.pdf#nameddest=';
    C.yearTerm = C.year + ' 年度 ' + C.term;
    document.title = document.title.replace(C.name, C.name + ' (' + C.year + ' 年度)');
    document.querySelectorAll('[data-field]').forEach(function (el) {
        var key = el.getAttribute('data-field');
        el.textContent = C[key] || '未定';
        if (key === 'email') el.href = 'mailto:' + C.email;
    });

    var body = document.querySelector('tbody#schedule');
    if (!body) return;
    var today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo' }).format(new Date()), count = 0;
    C.schedule.forEach(function (item) {
        var row = body.insertRow(), m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(item.date);
        row.insertCell().textContent = item.exam || '第 ' + (++count) + ' 回';
        row.insertCell().textContent = m ? m[1] + '/' + +m[2] + '/' + +m[3] + ' (' + '日月火水木金土'[new Date(Date.UTC(+m[1], m[2] - 1, +m[3])).getUTCDay()] + ')' : item.date || '未定';
        var last = row.insertCell();
        if (item.exam) {
            row.className = 'exam';
            last.textContent = '時間: ' + (item.time || '未定') + ', 教室: ' + (item.room || '未定');
        } else if (item.link) {
            var a = last.appendChild(document.createElement('a'));
            a.textContent = item.title;
            a.href = /^https?:/.test(item.link) ? item.link : PDF + item.link + '&pagemode=none';
        } else {
            last.textContent = item.title;
        }
        // Finished from the next day (Japan time)
        if (m && item.date < today) row.classList.add('past');
    });
})();
