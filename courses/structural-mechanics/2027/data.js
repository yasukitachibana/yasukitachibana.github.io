// この年度の情報. 基本情報, スケジュール, 講義ページの見出しは, すべてここから作られる.
//
// 次の年度の作り方 (例: 2028 年度)
//   1. 2027 フォルダをコピーして 2028 という名前にする
//   2. 2028/data.js (このファイル) を書き換える. 受講方法が変わるときは 2028/workflow.html も直す
//   3. 2028/moodle/ の中の URL の /2027/ を /2028/ にする
//   一般ページ (1 つ上のフォルダ) の下には, 2028 年度へのリンクが自動で出る
window.COURSE = {
    name: '機械構造の力学入門',
    nameEn: 'Introduction to Structural Mechanics',
    year: 2027,
    term: '秋学期 (3Q・4Q)',
    time: '木曜 1–2 限',
    room: '総合教育棟 (北側) 3 階 C-3B 講義室',
    teacher: '橘 保貴',
    email: 'tachibana.yasuki935@mail.kyutech.jp',
    grading: '中間試験 (40%), 期末試験 (40%), レポート (20%)',
    examNote: '他クラスと合同のため, 講義とは異なる曜日・時間になります',

    // date: '2027-10-07' の形で書くと「2027/10/7 (木)」と表示され, 翌日から取り消し線がつく
    // 空欄 ('') のところは「未定」と表示される. 「第 1 回」などの番号は上から順に自動でつく
    // link: 講義ノートの場所 (chapter.1 など) か, https:// で始まる URL
    schedule: [
        { date: '', title: '1. 静力学の基礎, 共点力', link: 'chapter.1' },
        { date: '', title: '2. 平行でない 3 力のつり合い', link: 'chapter.2' },
        { date: '', title: '3. モーメント法', link: 'chapter.3' },
        { date: '', title: '4. 平行な力', link: 'chapter.4' },
        { date: '', title: '5. 一般的な平面内の力', link: 'chapter.5' },
        { date: '', title: '6. 重心, 図心', link: 'chapter.6' },
        { date: '', title: '7. 図心の応用', link: 'chapter.7' },
        { exam: '中間試験', date: '', time: '', room: '' },
        { date: '', title: '8. 摩擦', link: 'chapter.8' },
        { date: '', title: '9. トラス', link: 'chapter.9' },
        { date: '', title: '10. フレーム', link: 'chapter.10' },
        { date: '', title: '11. 空間における力のつり合い', link: 'chapter.11' },
        { date: '', title: '12. 仮想仕事の原理', link: 'chapter.12' },
        { date: '', title: '13. 弾性体の力のつり合い I', link: 'chapter.13' },
        { date: '', title: '14. 弾性体の力のつり合い II', link: 'chapter.14' },
        { exam: '期末試験', date: '', time: '', room: '' },
    ]
};
