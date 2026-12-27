// Glossary: builds the word list (五十音順) and the search from the <article> elements in #entries.
//   <article id="stress" data-yomi="おうりょく" data-en="stress" data-alias="σ,シグマ" data-sec="13.1.3 内力と応力"> <h3>応力</h3> ... </article>
//   data-more: found by the search, but not in the first list (appendices, other names of the same thing).
//   data-see="作用線の法則:さようせんのほうそく": other names that get their own place in the list and open this entry
//   (add :more to show a name only in the full list).
//   With data-see-only, the list shows only those names and not the entry's own title.
//   data-alias: other words that should also find this entry (not shown). data-sec: place in the textbook ("A / B" for two places); it becomes a link to that section.
// The order comes from data-yomi, so an entry can be added anywhere. $...$ and $$...$$ are TeX (KaTeX).
// glossary.html#stress opens that word.
(function () {
    var box = document.getElementById('glossary'), store = document.getElementById('entries');
    var ROWS = ['あいうえお', 'かきくけこ', 'さしすせそ', 'たちつてと', 'なにぬねの', 'はひふへほ', 'まみむめも', 'やゆよ', 'らりるれろ', 'わをん'];

    // かな: カタカナ→ひらがな, 「・」「–」「'」は無視
    function hira(s) {
        return s.normalize('NFKC').toLowerCase().replace(/['’‘]/g, '').replace(/[\u30a1-\u30f6]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 96); }).replace(/([a-z])[-–]([a-z])/g, '$1 $2').replace(/[・･–-]/g, '').replace(/\s+/g, ' ').trim();
    }
    // 並べるとき: 濁点, 小さい字, 長音の区別をなくす
    function plain(s) {
        return hira(s).normalize('NFD').replace(/[\u3099\u309a]/g, '').replace(/[ぁぃぅぇぉっゃゅょ]/g, function (c) { return 'あいうえおつやゆよ'['ぁぃぅぇぉっゃゅょ'.indexOf(c)]; }).replace(/ー/g, '');
    }
    // 聞こえ方でくらべるとき: さらに, のばす音の「う」「い」と, づ/ず, ぢ/じ の区別をなくす
    function sound(s) {
        return plain(hira(s).replace(/づ/g, 'ず').replace(/ぢ/g, 'じ')).replace(/ /g, '').replace(/([おこそとのほもよろゆ])[うお]/g, '$1').replace(/([えけせてねへめれ])い/g, '$1');
    }
    function english(s) { return /^[ -~–’]*[a-z][ -~–’]*$/i.test(s); }
    function kanji(s) { return s.replace(/[^\u4e00-\u9fff]/g, ''); }   // 送りがなの違いをなくす
    function cmp(a, b) { return a < b ? -1 : a > b ? 1 : 0; }
    // q が s のどこかに現れるとみなしたときの, 文字の違いの数
    function miss(q, s) {
        var row = [], i, j;
        for (j = 0; j <= s.length; j++) row[j] = 0;
        for (i = 1; i <= q.length; i++) {
            var diag = row[0]; row[0] = i;
            for (j = 1; j <= s.length; j++) { var up = row[j]; row[j] = Math.min(diag + (q[i - 1] === s[j - 1] ? 0 : 1), up + 1, row[j - 1] + 1); diag = up; }
        }
        return Math.min.apply(null, row);
    }

    var byId = {}, others = [], list = [].map.call(store.querySelectorAll('article'), function (el) {
        var name = el.querySelector('h3').textContent, yomi = el.dataset.yomi, see = (el.dataset.see || '').split(',').filter(Boolean).map(function (x) { return x.split(':'); }), alias = (el.dataset.alias || '').split(',').filter(Boolean);
        see.forEach(function (x) { alias = alias.concat(x.slice(0, 2)); });
        var d = { id: el.id, yomi: yomi, sort: plain(yomi), more: el.hasAttribute('data-more'), hide: el.hasAttribute('data-see-only'), keys: [name, yomi, el.dataset.en].map(hira), alias: alias.map(hira) };
        d.name = name; d.en = [el.dataset.en].concat(alias.filter(english));
        d.sounds = [yomi].concat(alias).map(sound).filter(function (x) { return /^[ぁ-ん]+$/.test(x); });
        d.kanji = [name].concat(alias).map(kanji);
        d.all = hira(el.textContent.replace(/\$[^$]*\$/g, ''));
        see.forEach(function (x) { others.push(word({ id: d.id, more: d.more || x[2] === 'more', yomi: x[1], sort: plain(x[1]) }, x[0])); });
        byId[el.id] = el;
        return word(d, name);
    }).sort(order), all = list.concat(others).sort(order);   // list: 用語, all: 別の名前も含めた一覧
    function word(d, name) {
        d.btn = document.createElement('button'); d.btn.type = 'button'; d.btn.textContent = name; d.btn.setAttribute('aria-expanded', 'false');
        d.btn.addEventListener('click', function () { toggle(d); });
        return d;
    }
    function order(a, b) { return cmp(a.sort, b.sort) || cmp(a.yomi, b.yomi); }

    // ---- 用語の並び
    function group(title, items) {
        if (!items.length) return;
        var g = document.createElement('div'), h = document.createElement('h3'), w = document.createElement('div');
        g.className = 'group' + (title ? '' : ' wide'); h.textContent = title; w.className = 'words';
        items.forEach(function (d) { w.appendChild(d.btn); });
        if (title) g.appendChild(h); g.appendChild(w); box.appendChild(g);
    }

    // ---- 説明: 押した用語のある行のすぐ下に開く
    function math(root) {
        var walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), t, nodes = [];
        while ((t = walk.nextNode())) if (t.nodeValue.indexOf('$') >= 0) nodes.push(t);
        nodes.forEach(function (t) {
            var f = document.createDocumentFragment(), s = t.nodeValue, re = /\$\$([^$]+)\$\$|\$([^$]+)\$([.,)]*)/g, k = 0, m;
            while ((m = re.exec(s))) {
                f.appendChild(document.createTextNode(s.slice(k, m.index)));
                var e = document.createElement('span'), big = m[1] !== undefined;
                if (window.katex) katex.render(big ? m[1] : m[2], e, { displayMode: big, throwOnError: false }); else e.textContent = big ? m[1] : m[2];
                if (!big) { e.className = 'nb'; e.appendChild(document.createTextNode(m[3])); }
                f.appendChild(e); k = re.lastIndex;
            }
            f.appendChild(document.createTextNode(s.slice(k))); t.parentNode.replaceChild(f, t);
        });
    }
    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
    function button(cls, text, f) { var b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', f); return b; }
    // 講義ノートのその節を新しいタブで開くリンク. '13.1.3 内力と応力' → subsection.13.1.3
    function book(s) {
        var n = s.split(' ')[0], x = el('a', '', s), dest = [/^[A-Z]/.test(n) ? 'appendix' : 'chapter', 'section', 'subsection'][n.split('.').length - 1] + '.' + n;
        x.href = document.getElementById('course').dataset.textbook.replace('{dest}', dest); x.target = '_blank'; x.rel = 'noopener'; return x;
    }
    function show(d, id, trail) {
        var a = byId[id], p = d.panel, bar = el('div', 'bar'), left = el('div'), h = el('h4', '', a.querySelector('h3').textContent), c = a.cloneNode(true);
        p.textContent = '';
        if (trail.length) left.appendChild(button('back', '← ' + byId[trail[trail.length - 1]].querySelector('h3').textContent + ' に戻る', function () { show(d, trail[trail.length - 1], trail.slice(0, -1)); }));
        h.appendChild(el('span', '', a.dataset.yomi)); var en = el('span', '', a.dataset.en); en.lang = 'en'; h.appendChild(en);
        left.appendChild(h); bar.appendChild(left); bar.appendChild(button('shut', '閉じる', function () { close(d); d.btn.focus({ preventScroll: true }); })); p.appendChild(bar);
        c.removeChild(c.querySelector('h3')); math(c);
        while (c.firstChild) p.appendChild(c.firstChild);
        var foot = el('p', 'foot', '講義ノート: ');
        a.dataset.sec.split(' / ').forEach(function (s) { foot.appendChild(book(s)); foot.appendChild(document.createTextNode(' ')); }); p.appendChild(foot);
        [].forEach.call(p.querySelectorAll('a[href^="#"]'), function (x) {
            x.addEventListener('click', function (e) { e.preventDefault(); show(d, x.getAttribute('href').slice(1), trail.concat(id)); });
        });
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) [].forEach.call(p.querySelectorAll('svg'), function (v) { v.pauseAnimations(); });
    }
    function place() { // 開いている説明を, それぞれの用語の行の終わりに置き直す
        var open = all.filter(function (d) { return d.panel; });
        open.forEach(function (d) { if (d.panel.parentNode) d.panel.parentNode.removeChild(d.panel); });
        open.forEach(function (d) {
            if (d.btn.hidden || !d.btn.parentNode) return;
            var top = d.btn.offsetTop, last = d.btn, n = d.btn.nextSibling;
            while (n && (n.hidden || n.className === 'panel' || n.offsetTop === top)) { if (!n.hidden && n.className !== 'panel') last = n; n = n.nextSibling; }
            last.parentNode.insertBefore(d.panel, last.nextSibling);
        });
    }
    function close(d) { if (!d.panel) return; if (d.panel.parentNode) d.panel.parentNode.removeChild(d.panel); d.panel = null; d.btn.setAttribute('aria-expanded', 'false'); }
    function open(d) {
        if (d.panel) return;
        all.forEach(function (o) { if (o.panel && o.btn.parentNode === d.btn.parentNode && o.btn.offsetTop === d.btn.offsetTop) close(o); }); // 同じ行では 1 つだけ
        d.panel = el('div', 'panel'); d.btn.setAttribute('aria-expanded', 'true'); show(d, d.id, []); place();
    }
    function toggle(d) { if (d.panel) close(d); else open(d); }

    // ---- さがす: 名前, よみ, 英語, 別の言い方. なければ, 聞こえ方の近いもの, 説明の中の言葉の順にさがす
    var q = document.getElementById('q'), note = document.getElementById('note'), more = document.getElementById('more'), full = false, hits = [];
    function rank(t, keys) { // 0: 一致, 1: 始まりが一致, 2: 英単語の始まりが一致, 3: 含む, 9: 違う
        var w = t.split(' ');
        return Math.min.apply(null, keys.map(function (k) {
            return k === t ? 0 : k.indexOf(t) === 0 ? 1 : english(t) && w.every(function (x) { return (' ' + k).indexOf(' ' + x) >= 0; }) ? 2 : t.length > 1 && w.every(function (x) { return k.indexOf(x) >= 0; }) ? 3 : 9;
        }).concat(9));
    }
    function best(f, max) {
        return list.map(function (d) { return [f(d), d]; }).filter(function (x) { return x[0] <= max; }).sort(function (a, b) { return a[0] - b[0]; });
    }
    function byName(t) {
        if (english(t)) return best(function (d) { return rank(t, d.en.map(hira)); }, t.length > 2 ? 3 : 2);   // 1, 2 文字では, 単語の始まりだけ
        var s = sound(t), k = kanji(t), r = best(function (d) { return d.alias.indexOf(t) >= 0 ? 0 : rank(t, d.keys); }, 3);
        if (!r.length) r = best(function (d) { return rank(t, d.alias); }, 3);
        if (!r.length && s.length > 1 && /^[ぁ-ん]+$/.test(s)) r = best(function (d) { return rank(s, d.sounds); }, 3);
        if (!r.length && k.length > 1) r = best(function (d) { return rank(k, d.kanji); }, 3);
        return r;
    }
    function search(t) {
        var r = byName(t), cut = t.replace(/(って|とは|とわ|の意味|のいみ)(?!.*(って|とは|とわ)).*$/, '').trim(), s;
        if (!r.length && cut && cut !== t) { t = cut; r = byName(t); }
        if (r.length) return { hits: r, note: '' };
        if (t.length > 1) r = best(function (d) { return d.all.indexOf(t) >= 0 ? 1 : 9; }, 2);
        if (r.length) return { hits: r, note: 'この言葉が説明に出てくる用語' };
        s = sound(t);
        if (s.length > 4 && /^[ぁ-ん]+$/.test(s)) r = best(function (d) { return Math.min.apply(null, d.sounds.map(function (k) { return miss(s, k); })); }, s.length > 7 ? 2 : 1);
        return { hits: r, note: r.length ? 'もしかして' : '見つかりません。講義ノートの索引にない言葉かもしれません。' };
    }
    // 英語でさがしたとき: 候補に, 当たった英語も並べて見せる
    function label(d, t) {
        var en = d.en.filter(function (x) { return rank(t, [hira(x)]) < 9; })[0] || d.en[0], s = el('span', '', en);
        s.lang = 'en'; d.btn.appendChild(document.createTextNode(' ')); d.btn.appendChild(s);
    }
    function filter(e) {
        var t = hira(q.value), typing = e && e.isComposing;   // typing: 日本語入力の変換前
        if (/[ぁ-ん]/.test(t)) t = t.replace(/[a-z]{1,2}$/, '');   // ローマ字入力の途中
        all.forEach(close); list.forEach(function (d) { d.btn.textContent = d.name; }); box.className = ''; box.textContent = ''; hits = []; note.hidden = true;
        more.hidden = !(!t || typing && /^[a-z]{1,2}$/.test(t));
        if (!more.hidden) {
            more.textContent = full ? '主な用語だけを表示' : 'すべての用語を表示 (' + all.filter(function (d) { return !d.hide; }).length + ' 語)';
            return ROWS.forEach(function (r) { group(r[0], all.filter(function (d) { return !d.hide && (full || !d.more) && r.indexOf(d.sort[0]) >= 0; })); });
        }
        var r = search(t); hits = r.hits.map(function (x) { return x[1]; });
        note.textContent = r.note; note.hidden = !r.note;
        if (english(t)) { box.className = 'en'; hits.forEach(function (d) { label(d, t); }); }
        group('', hits);
        if (hits.length === 1 || hits.length && r.hits[0][0] === 0) open(hits[0]);
    }
    q.addEventListener('input', filter);
    q.addEventListener('compositionend', function () { if (/^[a-z]{1,2}$/.test(hira(q.value))) filter(); });
    more.addEventListener('click', function () { full = !full; filter(); });
    q.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.isComposing && hits.length) open(hits[0]); });

    var w = innerWidth;
    window.addEventListener('resize', function () { if (innerWidth !== w) { w = innerWidth; place(); } });
    function hash() {
        var id = decodeURIComponent(location.hash.slice(1)), d = list.concat(others).filter(function (x) { return x.id === id && !x.hide; })[0];
        if (d) { if (!d.btn.parentNode || q.value) { q.value = ''; full = full || d.more; filter(); } open(d); if (parent === window) d.btn.scrollIntoView(); }
    }
    filter(); hash(); window.addEventListener('hashchange', hash);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
})();
