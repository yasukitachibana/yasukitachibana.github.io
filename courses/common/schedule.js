// Schedule table: fill the date column from <tr data-date="YYYY-MM-DD"> and mark finished rows.
// Rows with an empty data-date stay "未定". A row counts as finished from the next day (Japan time).
(function () {
    var today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo' }).format(new Date());
    document.querySelectorAll('.schedule tr[data-date]').forEach(function (row) {
        var date = row.getAttribute('data-date');
        var m = date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
        if (!m) return;
        var day = new Date(Date.UTC(+m[1], m[2] - 1, +m[3])).getUTCDay();
        row.cells[1].textContent = m[1] + '/' + +m[2] + '/' + +m[3] + ' (' + '日月火水木金土'[day] + ')';
        if (date < today) row.classList.add('past');
    });
})();
