// --- 🏫 読書アプリのプログラム ---

// 1年の月（4月から始まるよ）
const schoolMonths = [4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3];
// パソコンの中に保存されている「ユーザーたちのデータ」を読み込むよ
let allUsers = JSON.parse(localStorage.getItem('readingUsers')) || {};
// いまログインしている人のデータ
let appData = {};
// いまログインしている人の名前
let loggedInUser = "";
// 最後に見ていた「年度（ねんど）」を覚えておくよ
let currentYear = parseInt(localStorage.getItem('lastYear')) || 2025;
// いま開いている「学級（クラス）」の名前
let currentClass = "";
// えらんで消すモードかどうか
let isEditMode = false;
// ★ 学年をまたいで消す学級を覚えておく変数
let classesToDelete = {};

// 💾 データを保存する仕組み
function saveAllData() {
    if (loggedInUser) {
        allUsers[loggedInUser].data = appData;
    }
    localStorage.setItem('readingUsers', JSON.stringify(allUsers));
}

// ★ 今画面にあるチェックを保存するプログラム
function saveCurrentChecks() {
    if (!isEditMode) return;
    const checks = document.querySelectorAll('.delete-checkbox');
    classesToDelete[currentYear] = [];
    checks.forEach(cb => {
        if (cb.checked) {
            classesToDelete[currentYear].push(cb.dataset.name);
        }
    });
}

// 📅 年度の表示を新しくするプログラム
function updateYearDisplay() {
    document.getElementById('yearDisplay').textContent = currentYear + "年度";
    localStorage.setItem('lastYear', currentYear);
    if (!appData[currentYear]) {
        appData[currentYear] = {};
    }
    
    const dV = document.getElementById('detailView');
    // ホーム画面（一覧）にいるときは、学級リストを描き直すよ
    if (dV.classList.contains('hidden')) {
        renderClassList();
        // ★修正ポイント：えらんで消すモードじゃない時だけ、ヘッダーを戻すよ！
        if (!isEditMode) {
            document.getElementById('headerNormal').classList.remove('hidden');
            document.getElementById('headerEdit').classList.add('hidden');
        }
    } else {
        // 学級の中を見ているときは、その学級がまだあるかチェックするよ
        checkClassExists();
    }
}

// 🏫 学級がちゃんとあるか確認するプログラム
function checkClassExists() {
    const content = document.getElementById('detailContent');
    const msg = document.getElementById('noDataMessage');
    
    // 年度を変えたときに、その学級が存在すれば中身を見せるよ
    if (appData[currentYear][currentClass]) {
        content.classList.remove('hidden');
        msg.classList.add('hidden');
        updateInput();
        drawChart('readingChart');
    } else {
        // もしその年度にその学級がなかったら、メッセージを出すよ
        content.classList.add('hidden');
        msg.classList.remove('hidden');
    }
}

// 🎒 ホーム画面に学級のボタンを並べるプログラム
function renderClassList() {
    const list = document.getElementById('classList');
    list.innerHTML = '';
    
    Object.keys(appData[currentYear] || {}).forEach(name => {
        const wrapper = document.createElement('div');
        wrapper.className = 'class-card-wrapper';
        
        // えらんで消すモードのときは、チェックボックスをつけるよ
        if (isEditMode) {
            const cb = document.createElement('input');
            cb.type = 'checkbox';
            cb.className = 'delete-checkbox';
            cb.dataset.name = name;
            // 前にチェックしていたら、最初からチェックを入れておくよ
            if (classesToDelete[currentYear] && classesToDelete[currentYear].includes(name)) {
                cb.checked = true;
            }
            wrapper.appendChild(cb);
        }
        
        const btn = document.createElement('button');
        btn.className = 'class-card';
        btn.textContent = name;
        
        // ボタンを押したときの動き
        btn.addEventListener('click', () => {
            if (isEditMode) {
                // 消すモードのときはチェックをつける
                const cb = wrapper.querySelector('.delete-checkbox');
                cb.checked = !cb.checked;
            } else {
                // ふつうのときは、学級のページへ行くよ
                showDetail(name);
            }
        });
        
        wrapper.appendChild(btn);
        list.appendChild(wrapper);
    });
}

// 📖 特定の学級のページを開くプログラム
function showDetail(name) {
    currentClass = name;
    document.getElementById('currentClassName').textContent = name;
    
    // 画面を切り替えるよ
    document.getElementById('listView').classList.add('hidden');
    document.getElementById('detailView').classList.remove('hidden');
    document.getElementById('showAddModalBtn').classList.add('hidden');
    
    // 💡 ここがポイント！年度ボタンは残して、ほかのボタンだけを隠すよ
    document.getElementById('headerNormal').classList.add('hidden');
    document.getElementById('headerEdit').classList.add('hidden');
    
    document.getElementById('monthSlider').value = 0;
    checkClassExists();
}

// ✍️ スライダーを動かしたときに数字を合わせるプログラム
function updateInput() {
    const s = document.getElementById('monthSlider');
    document.getElementById('selectedMonthLabel').textContent = schoolMonths[s.value];
    document.getElementById('bookCountInput').value = appData[currentYear][currentClass][s.value] || 0;
}

// 📊 グラフを描くプログラム（ちょっと難しいけどがんばって！）
function drawChart(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0) return;
    
    canvas.width = rect.width * window.devicePixelRatio;
    canvas.height = rect.height * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    
    const data = appData[currentYear][currentClass] || Array(12).fill(0);
    // グラフの一番上（最大）の数字を決めるよ（10, 20, 30...）
    const maxVal = Math.ceil(Math.max(...data, 10) / 10) * 10;
    
    const pL = 50, pO = 40;
    const cW = rect.width - pL - pO;
    const cH = rect.height - pO * 2;
    
    ctx.clearRect(0, 0, rect.width, rect.height);
    ctx.fillStyle = '#64748b'; ctx.font = '12px sans-serif'; ctx.textAlign = 'right';
    
    // メモリの線を引くよ
    for (let i = 0; i <= 4; i++) {
        const v = (maxVal / 4) * (4 - i);
        const y = pO + (cH / 4) * i;
        ctx.fillText(v + '冊', pL - 10, y + 5);
        ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(pL, y); ctx.lineTo(rect.width - pO, y); ctx.stroke();
    }
    
    // 折れ線を引くよ
    ctx.beginPath(); ctx.strokeStyle = '#4f46e5'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
    data.forEach((v, i) => {
        const x = pL + (cW / 11) * i;
        const y = rect.height - pO - (v / maxVal) * cH;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
    
    // ドット（点）を描くよ
    const sl = document.getElementById('monthSlider');
    data.forEach((v, i) => {
        const x = pL + (cW / 11) * i;
        const y = rect.height - pO - (v / maxVal) * cH;
        // 今えらんでいる月だけオレンジ色（#f59e0b）にするよ
        ctx.fillStyle = (i == sl.value) ? '#f59e0b' : '#4f46e5';
        ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
        
        ctx.fillStyle = '#64748b'; ctx.textAlign = 'center';
        ctx.fillText(schoolMonths[i] + '月', x, rect.height - 10);
    });
}

// --- 🕒 長押し（ながおし）で年度を変える仕組み ---
let yearTimeout, yearInterval;

function startYearChange(delta) {
    saveCurrentChecks(); // ★ 年度を変える前に今のチェックを保存する
    stopYearChange();
    currentYear += delta;
    updateYearDisplay();
    // 0.4秒押し続けたら、連続で変わり始めるよ
    yearTimeout = setTimeout(() => {
        yearInterval = setInterval(() => {
            currentYear += delta;
            updateYearDisplay();
        }, 100);
    }, 400);
}

function stopYearChange() {
    if (yearTimeout) clearTimeout(yearTimeout);
    if (yearInterval) clearInterval(yearInterval);
    yearTimeout = null;
    yearInterval = null;
}

// --- 🚀 はじめに動くプログラム（準備OKの合図） ---
document.addEventListener('DOMContentLoaded', () => {
    
    // 🚪 アカウントを作る仕組み
    document.getElementById('createAccountBtn').addEventListener('click', () => {
        const name = document.getElementById('createUserName').value.trim();
        const pass = document.getElementById('createPassword').value;
        if (!name || !pass) {
            alert('名前と合言葉を両方入れてね！');
            return;
        }
        if (allUsers[name]) {
            alert('その名前はもう使われているよ！別の名前にしてね。');
        } else {
            // 新しいアカウントを登録するよ
            allUsers[name] = {
                password: pass,
                data: {}
            };
            localStorage.setItem('readingUsers', JSON.stringify(allUsers));
            alert('アカウントを作ったよ！上の「ログイン」から入ってね。');
            document.getElementById('createUserName').value = '';
            document.getElementById('createPassword').value = '';
        }
    });

    // 🚪 ログインの仕組み
    document.getElementById('loginBtn').addEventListener('click', () => {
        const name = document.getElementById('loginUserName').value.trim();
        const pass = document.getElementById('loginPassword').value;
        
        if (!name || !pass) {
            alert('名前と合言葉を入れてね！');
            return;
        }
        
        if (allUsers[name] && allUsers[name].password === pass) {
            // ログイン成功！データを読み込むよ
            loggedInUser = name;
            appData = allUsers[name].data || {};
            
            // 画面を切り替えるよ
            document.getElementById('loginView').classList.add('hidden');
            document.getElementById('mainHeader').classList.remove('hidden');
            document.getElementById('listView').classList.remove('hidden');
            updateYearDisplay();
        } else {
            alert('名前か合言葉がちがうみたい！');
        }
    });

    // 🚪 ログアウトの仕組み
    document.getElementById('logoutBtn').addEventListener('click', () => {
        // ログアウトして最初の画面に戻るよ
        loggedInUser = "";
        appData = {};
        document.getElementById('loginView').classList.remove('hidden');
        document.getElementById('mainHeader').classList.add('hidden');
        document.getElementById('listView').classList.add('hidden');
        document.getElementById('detailView').classList.add('hidden');
        
        // 入力欄を空っぽにするよ
        document.getElementById('loginUserName').value = '';
        document.getElementById('loginPassword').value = '';
        alert('ログアウトしたよ！またね！');
    });

    // 👋 アカウントを消す仕組み
    document.getElementById('deleteAccountBtn').addEventListener('click', () => {
        if (confirm('本当にこのアカウント（' + loggedInUser + '）を消してもいい？\nデータが全部消えちゃうよ！')) {
            delete allUsers[loggedInUser];
            localStorage.setItem('readingUsers', JSON.stringify(allUsers));
            
            // ログアウトして最初の画面に戻るよ
            loggedInUser = "";
            appData = {};
            document.getElementById('loginView').classList.remove('hidden');
            document.getElementById('mainHeader').classList.add('hidden');
            document.getElementById('listView').classList.add('hidden');
            document.getElementById('detailView').classList.add('hidden');
            
            // 入力欄を空っぽにするよ
            document.getElementById('loginUserName').value = '';
            document.getElementById('loginPassword').value = '';
            alert('アカウントを消したよ。さようなら！');
        }
    });

    // ◀ ▶ ボタンの長押し対応
    const pBtn = document.getElementById('prevYearBtn');
    const nBtn = document.getElementById('nextYearBtn');
    pBtn.addEventListener('mousedown', () => startYearChange(-1));
    nBtn.addEventListener('mousedown', () => startYearChange(1));
    window.addEventListener('mouseup', stopYearChange);
    pBtn.addEventListener('touchstart', (e) => { e.preventDefault(); startYearChange(-1); });
    nBtn.addEventListener('touchstart', (e) => { e.preventDefault(); startYearChange(1); });
    window.addEventListener('touchend', stopYearChange);
    window.addEventListener('touchcancel', stopYearChange);

    // 📺 全画面ボタン
    document.getElementById('siteFullscreenBtn').addEventListener('click', () => {
        if (!document.fullscreenElement) document.documentElement.requestFullscreen();
        else document.exitFullscreen();
    });

    // 🗑 えらんで消すボタン
    document.getElementById('startEditBtn').addEventListener('click', () => {
        isEditMode = true;
        classesToDelete = {}; // ★ チェックリストを空にする
        document.getElementById('headerNormal').classList.add('hidden');
        document.getElementById('headerEdit').classList.remove('hidden');
        document.getElementById('showAddModalBtn').classList.add('hidden');
        renderClassList();
    });

    // ❌ 消すのをやめるボタン
    document.getElementById('cancelEditBtn').addEventListener('click', () => {
        isEditMode = false;
        classesToDelete = {}; // ★ チェックリストを空にする
        document.getElementById('headerNormal').classList.remove('hidden');
        document.getElementById('headerEdit').classList.add('hidden');
        document.getElementById('showAddModalBtn').classList.remove('hidden');
        renderClassList();
    });

    // 💥 ほんとに消すボタン
    document.getElementById('bulkDeleteBtn').addEventListener('click', () => {
        saveCurrentChecks(); // ★ まず今の画面のチェックを保存する
        
        let totalChecks = 0;
        Object.keys(classesToDelete).forEach(y => {
            totalChecks += classesToDelete[y].length;
        });
        
        if (totalChecks === 0) {
            alert('消したい学級をえらんでね！');
            return;
        }
        
        // ★ 1回目の確認
        if (confirm('えらんだ ' + totalChecks + ' 個の学級をまとめて消してもいいかな？（ほかの年度の分も含むよ）')) {
            // ★ 2回目の確認（ほんとにほんとに？）
            if (confirm('ほんとにほんとに消しちゃうよ？二度と戻せないよ！')) {
                // 保存しておいた全年度のチェックを消す
                Object.keys(classesToDelete).forEach(y => {
                    classesToDelete[y].forEach(className => {
                        if (appData[y]) delete appData[y][className];
                    });
                });
                
                saveAllData();
                isEditMode = false;
                classesToDelete = {};
                
                // 消したあとにヘッダーと＋ボタンを元に戻すよ
                document.getElementById('headerNormal').classList.remove('hidden');
                document.getElementById('headerEdit').classList.add('hidden');
                document.getElementById('showAddModalBtn').classList.remove('hidden');
                
                updateYearDisplay();
            }
        }
    });

    // ＋ クラスを作る画面を出すボタン
    document.getElementById('showAddModalBtn').addEventListener('click', () => {
        document.getElementById('addModal').classList.remove('hidden');
        document.getElementById('newClassName').focus();
    });
    
    document.getElementById('cancelAddBtn').addEventListener('click', () => {
        document.getElementById('addModal').classList.add('hidden');
    });

    // ✨ クラスを作る決定ボタン
    document.getElementById('confirmAddBtn').addEventListener('click', () => {
        const name = document.getElementById('newClassName').value.trim();
        if (name) {
            if (!appData[currentYear][name]) {
                // 12ヶ月分（4月〜3月）を0冊で作るよ
                appData[currentYear][name] = Array(12).fill(0);
                saveAllData();
                renderClassList();
                document.getElementById('addModal').classList.add('hidden');
                document.getElementById('newClassName').value = '';
            } else {
                alert('その学級はもうあるよ！');
            }
        }
    });

    // 🏠 ホーム（一覧）にもどるボタン
    document.getElementById('backBtn').addEventListener('click', () => {
        document.getElementById('detailView').classList.add('hidden');
        document.getElementById('listView').classList.remove('hidden');
        document.getElementById('showAddModalBtn').classList.remove('hidden');
        
        // ヘッダーのボタンをもとにもどすよ
        document.getElementById('headerNormal').classList.remove('hidden');
        
        updateYearDisplay();
    });

    // 🎚 スライダーを動かしたとき
    document.getElementById('monthSlider').addEventListener('input', () => {
        updateInput();
        drawChart('readingChart');
    });

    // 💾 データを保存するボタン
    document.getElementById('saveDataBtn').addEventListener('click', () => {
        const s = document.getElementById('monthSlider');
        const i = document.getElementById('bookCountInput');
        appData[currentYear][currentClass][s.value] = parseInt(i.value) || 0;
        saveAllData();
        drawChart('readingChart');
        alert(schoolMonths[s.value] + '月のデータを保存したよ！');
    });

    // 🔍 グラフを大きくするボタン
    document.getElementById('expandChartBtn').addEventListener('click', () => {
        document.getElementById('fullscreenOverlay').classList.remove('hidden');
        setTimeout(() => drawChart('fullscreenChart'), 50);
    });

    // ✖ 拡大グラフを閉じるボタン
    document.getElementById('closeExpandBtn').addEventListener('click', () => {
        document.getElementById('fullscreenOverlay').classList.add('hidden');
    });

    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            document.getElementById('fullscreenOverlay').classList.add('hidden');
        }
    });
});
