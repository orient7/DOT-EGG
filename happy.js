const $ = (s, r = document) => r.querySelector(s);
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v } catch (e) { return d } }, set(k, v) { try { localStorage.setItem(k, v) } catch (e) { } }, del(k) { try { localStorage.removeItem(k) } catch (e) { } } };
const APPS = {
	folder: { icon: "📁", name: "フォルダ" }, notepad: { icon: "📝", name: "メモ帳" },
	terminal: { icon: "⌨️", name: "ターミナル" }, browser: { icon: "🌐", name: "ブラウザ" },
	viewer: { icon: "📄", name: "テキスト", hidden: true }
};

// ===== ファイル =====
const PG = '<path d="M5 2h9l5 5v15H5z" fill="#dfe6f0"/><path d="M14 2v5h5z" fill="#9db0cb"/>';
const ICON = {
	unknown: `<svg viewBox="0 0 24 24">${PG}<text x="12" y="19" font-size="11" text-anchor="middle" fill="#4a5a75" font-weight="700">?</text></svg>`,
	text: `<svg viewBox="0 0 24 24">${PG}<path d="M8 12h8M8 15h8M8 18h5" stroke="#4a5a75" stroke-width="1.3"/></svg>`
};
const TXT_CONTENT = "←happy.egg\nこれ開くといいことあるよ\n\nこのファイルは自動的に削除されるから気をつけてね";
const userFiles = () => { try { const a = JSON.parse(store.get("pc_user_files", "[]")); return Array.isArray(a) ? a.filter(x => typeof x === "string") : [] } catch (e) { return [] } };
const files = () => [{ name: "happy.egg", kind: "unknown" }, ...(store.get("pc_txt_deleted", "") ? [] : [{ name: "happy.txt", kind: "text" }]), ...userFiles().map(name => ({ name, kind: /\.txt$/i.test(name) ? "text" : "unknown", user: true }))];
function eggScore() {
	const need = { milk: 3, sugar: 2, wheat: 3 }, c = { milk: 0, sugar: 0, wheat: 0 };
	userFiles().forEach(n => { const i = n.lastIndexOf("."); if (i > 0) { const e = n.slice(i + 1).toLowerCase(); if (Object.prototype.hasOwnProperty.call(need, e)) c[e]++ } });
	return 1 + Object.keys(need).reduce((s, k) => s + Math.min(c[k], need[k]), 0);
}
function mk(a) {
	a = (a || "").trim();
	if (!a) return "使い方: touch ファイル名";
	if (a.length > 24 || /[\\\/:*?"<>|\s]/.test(a)) return "touch: ファイル名が正しくありません";
	const fl = files();
	if (fl.some(f => f.name.toLowerCase() === a.toLowerCase())) return "touch: " + a + ": 同じ名前のファイルがあります";
	if (fl.length >= 9) return "touch: ファイルがこれ以上作れません（上限9個）";
	store.set("pc_user_files", JSON.stringify([...userFiles(), a]));
	if (wins.folder) renderFolder($(".body", wins.folder));
	return a + " を作成しました。";
}

// ===== ブラウザの中のサイト =====
const I = i => `<img src="${i}"></img>`;
const L = u => `<a data-go="${u}">${u}</a>`;
const POSTS = [
	["名無しさん", "2026/11/20(金) 20:08", "誰か「.egg」って拡張子知ってる？見たことないし、調べても出てこない..."],
	["名無しさん", "2026/11/20(金) 20:20", "なにそれ知らん"],
	["名無しさん", "2026/11/20(金) 20:22", "開こうとしたら「開けません」って出る"],
	["名無しさん", "2026/11/20(金) 22:28", "どこで手に入れたの？"],
	["名無しさん", "2026/11/20(金) 22:30", "↑ わからない"],
	["名無しさん", "2026/11/20(金) 22:31", "こわ"],
	["名無しさん", "2026/11/20(金) 22:43", "happy.eggってファイル、俺のPCにもある"],
	["名無しさん", "2026/11/20(金) 22:45", "PCのアップデートで自動的にダウンロードされたらしい"],
	["名無しさん", "2026/11/20(金) 22:47", "意味がわからん"],
	["名無しさん", "2026/11/20(金) 23:02", "無理やり開こうとした結果"],
	["名無しさん", "2026/11/20(金) 23:02", I("term.png")],
	["名無しさん", "2026/11/20(金) 23:05", "1 / 9？"],
	["名無しさん", "2026/11/20(金) 22:13", "それだけ？"],
	["名無しさん", "2026/11/20(金) 22:18", "それだけかい"],
	["名無しさん", "2026/11/20(金) 22:22", "ネコの時間にゃー"],
	["名無しさん", "2026/11/21(土) 00:12", "なんかこのファイルについて書いてあるサイト見つけた → " + L("https://happy-egg.com")],
	["名無しさん", "2026/11/21(土) 00:30", "何このサイト、意味わかんね"],
	["名無しさん", "2026/11/21(土) 00:38", "それな"],
	["名無しさん", "2026/11/21(土) 08:12", "↑ こいつら全員ばか"],
];
const SITES = {
	"https://0ch.jp": `<h3>0ch 情報共有板</h3><div class="mut">https://0ch.jp</div><h4>【情報共有】happy.egg というファイルについて【part1】</h4>` +
		POSTS.map((p, i) => `<div class="post"><div class="h">${i + 1} <b>${p[0]}</b> ${p[1]}</div>${p[2]}</div>`).join(""),
	"https://happy-egg.com":
        `
            <h2>ハッピーエッグを使ったレシピ</h2>
            <p>ハッピーエッグを使った秘密のレシピを紹介するよ！</p>
            <h3>材料</h3>
            <p>egg 1個</p>
            <p>milk（バケツ並）3杯</p>
            <p>sugar（小さじ）2個</p>
            <p>wheat 3束</p>
            <p>実は材料の名前は何でもいいんだ！</p>
            <h3>作り方</h3>
            <p>材料を3×3で"とある"並びにしたら出来上がり！</p>
            <p>サイト制作者：村人</p>
            <p>掲示板へ戻る：${L("https://0ch.jp")}</p>
        `,
};
const HOME = "https://0ch.jp";

// ===== ウィンドウ共通 =====
const wins = {}; let z = 10, n = 0;
function open(id, opts = {}) {
	if (wins[id]) { focus(id); return }
	const w = document.createElement("div"); w.className = "win";
	const o = (n++ % 5); w.style.left = (8 + o * 14) + "px"; w.style.top = (8 + o * 22) + "px";
	w.innerHTML = `<div class="tb"><span>${APPS[id].icon}</span><span class="t"></span><button aria-label="閉じる">✕</button></div><div class="body"></div>`;
	$(".t", w).textContent = opts.title || APPS[id].name;
	$("button", w).onclick = () => { w._close && w._close(); w.remove(); delete wins[id]; refresh() };
	w.addEventListener("pointerdown", () => focus(id));
	$("#desktop").appendChild(w); wins[id] = w;
	BUILD[id]($(".body", w), w, opts); focus(id);
}
function focus(id) { wins[id].style.zIndex = ++z; wins[id].dataset.top = 1; Object.keys(wins).forEach(k => { if (k !== id) delete wins[k].dataset.top }); refresh() }
function refresh() { document.querySelectorAll("#pins .app").forEach(b => { const w = wins[b.dataset.id]; b.classList.toggle("on", !!w); b.classList.toggle("top", !!(w && w.dataset.top)) }) }
function dialog(msg, btns) {
	const d = document.createElement("div"); d.className = "dlg";
	d.innerHTML = `<div class="box"><div class="msg">${msg}</div><div class="btns"></div></div>`;
	btns.forEach(b => { const e = document.createElement("button"); e.textContent = b.label; if (b.pri) e.className = "pri"; e.onclick = () => { d.remove(); b.fn && b.fn() }; $(".btns", d).appendChild(e) });
	$("#desktop").appendChild(d);
}

// ===== 各アプリ =====
const TARGET = ["milk", "milk", "milk", "sugar", "happy.egg", "sugar", "wheat", "wheat", "wheat"];
const EGG_MESSAGE = "🐣 happy.egg が開きました！\n\n（ここに最終メッセージを入れる予定）";
let lastDrag = 0;
const gridN = () => { const v = +store.get("pc_grid", "4"); return [16, 5, 4, 3].includes(v) ? v : 4 };
const extOf = n => { const i = n.lastIndexOf("."); return i > 0 ? n.slice(i + 1).toLowerCase() : "" };
function computeLayout(N, fl) {
	let pos = {}; try { pos = JSON.parse(store.get("pc_pos_" + N, "{}")) || {} } catch (e) { }
	const arr = Array(N * N).fill(null), rest = [];
	fl.forEach(f => { const p = pos[f.name]; if (Number.isInteger(p) && p >= 0 && p < N * N && !arr[p]) arr[p] = f; else rest.push(f) });
	rest.forEach(f => { const i = arr.indexOf(null); if (i >= 0) arr[i] = f });
	return arr;
}
function moveTo(name, idx) {
	const N = gridN(), arr = computeLayout(N, files()), s = arr.findIndex(f => f && f.name === name);
	if (s < 0 || idx === s) return;
	[arr[s], arr[idx]] = [arr[idx], arr[s]];
	const o = {}; arr.forEach((f, i) => { if (f) o[f.name] = i }); store.set("pc_pos_" + N, JSON.stringify(o));
	if (wins.folder) renderFolder($(".body", wins.folder));
}
function eggOpen() {
	if (gridN() !== 3 || eggScore() !== 9) return false;
	const a = computeLayout(3, files());
	return TARGET.every((t, i) => a[i] && (a[i].name === "happy.egg" ? "happy.egg" : extOf(a[i].name)) === t);
}
function dragify(e, f) {
	e.addEventListener("pointerdown", ev => {
		if (ev.button > 0) return;
		const sx = ev.clientX, sy = ev.clientY; let drag = false, gh;
		const mv = m => {
			if (!drag && Math.hypot(m.clientX - sx, m.clientY - sy) > 8) { drag = true; gh = document.createElement("div"); gh.innerHTML = ICON[f.kind]; gh.style.cssText = "position:fixed;z-index:99999;pointer-events:none;width:44px;height:44px;opacity:.85"; gh.firstChild.style.cssText = "width:44px;height:44px"; document.body.appendChild(gh); e.style.opacity = ".3" }
			if (drag) { gh.style.left = m.clientX - 22 + "px"; gh.style.top = m.clientY - 22 + "px" }
		};
		const end = m => {
			removeEventListener("pointermove", mv); removeEventListener("pointerup", end); removeEventListener("pointercancel", end);
			if (!drag) return;
			gh.remove(); e.style.opacity = ""; lastDrag = Date.now();
			if (m.type === "pointerup") { const t = document.elementFromPoint(m.clientX, m.clientY), c = t && t.closest && t.closest(".cell"); if (c && c.dataset.i !== undefined) moveTo(f.name, +c.dataset.i) }
		};
		addEventListener("pointermove", mv); addEventListener("pointerup", end); addEventListener("pointercancel", end);
	});
}
function renderFolder(b) {
	const N = [16, 5, 4, 3].includes(+store.get("pc_grid", "4")) ? +store.get("pc_grid", "4") : 4;
	const fl = files();
	b.innerHTML = `<div class="addr"><div class="p mono">C:\\Users\\Your\\Documents</div><label>グリッド</label><select>${[16, 5, 4, 3].map(v => `<option value="${v}"${v === N ? " selected" : ""}>${v}×${v}</option>`).join("")}</select></div><div class="files ${N > 5 ? "big" : ""}" style="--n:${N}"></div><div class="status">${fl.length} 個の項目</div>`;
	const g = $(".files", b); let lay;
	for (let i = 0; i < N * N; i++) {
		const c = document.createElement("div"); c.className = "cell"; c.dataset.i = i;
		const f = (lay || (lay = computeLayout(N, fl)))[i];
		if (f) { const e = document.createElement("button"); e.className = "file"; e.title = f.name; e.innerHTML = ICON[f.kind] + "<span></span>"; $("span", e).textContent = f.name; e.onclick = () => { if (Date.now() - lastDrag > 300) openFile(f) }; dragify(e, f); c.appendChild(e) }
		g.appendChild(c);
	}
	$("select", b).onchange = e => { store.set("pc_grid", e.target.value); renderFolder(b) };
}
const BUILD = {
	folder(b) { renderFolder(b) },
	notepad(b) {
		b.innerHTML = `<textarea spellcheck="false" placeholder="自由にメモできます（自動で保存されます）"></textarea><div class="status">自動保存：オン</div>`;
		const t = $("textarea", b), s = $(".status", b); let tm;
		t.value = store.get("pc_memo", "");
		t.addEventListener("input", () => { s.textContent = "保存中…"; clearTimeout(tm); tm = setTimeout(() => { store.set("pc_memo", t.value); s.textContent = "自動保存しました " + new Date().toLocaleTimeString("ja-JP") }, 400) });
	},
	viewer(b, w, o) {
		b.innerHTML = `<textarea readonly></textarea>`; $("textarea", b).value = o.text;
		w._close = o.onClose;
	},
	terminal(b) {
		b.innerHTML = `<div class="term mono"><pre>Egg OS [Version 1.0]\n"help" と入力するとコマンド一覧を表示します。\n</pre><div class="ln"><span>C:\\Documents&gt;</span><input autocapitalize="off" autocomplete="off" spellcheck="false"></div></div>`;
		const t = $(".term", b), inp = $("input", b), out = $("pre", b);
		t.onclick = () => inp.focus();
		const ls = () => files().map(f => f.name).join("\n");
		const CMDS = {
			help: () => "help   コマンド一覧\nls     ファイル一覧\ntouch X 新しいファイルを作成\ncat X  ファイルの内容を表示\necho X 文字を表示\ndate   日時を表示\nclear  画面を消去",
			ls, dir: ls, touch: a => mk(a), date: () => new Date().toLocaleString("ja-JP"), echo: a => a || "",
			cat: a => { const f = files().find(f => f.name === a); return !f ? "cat: " + (a || "") + ": ファイルが見つかりません" : f.name === "happy.egg" ? eggScore() + " / 9" : f.kind === "unknown" ? "（バイナリデータのため表示できません）" : "cat: " + a + ": アクセスが拒否されました" }
		};
		inp.addEventListener("keydown", e => {
			if (e.key !== "Enter") return;
			const line = inp.value.trim(); inp.value = "";
			out.textContent += "C:\\Documents> " + line + "\n";
			if (line) {
				const [c, ...r] = line.split(/\s+/), a = r.join(" ");
				if (c === "clear") out.textContent = "";
				else if (CMDS[c.toLowerCase()]) out.textContent += CMDS[c.toLowerCase()](a) + "\n";
				else out.textContent += "'" + c + "' は、認識されていません。\n"
			}
			t.scrollTop = t.scrollHeight;
		});
		setTimeout(() => inp.focus(), 50);
	},
	browser(b) {
		b.innerHTML = `<div class="addr"><button class="bk">◀</button><input class="mono" autocapitalize="off" spellcheck="false"><button class="go">移動</button></div><div class="page"></div>`;
		const inp = $("input", b), pg = $(".page", b), hist = [];
		const show = (u, push = true) => {
			u = u.trim(); if (!/^https?:\/\//.test(u)) u = "https://" + u; u = u.replace(/\/+$/, "");
			inp.value = u; if (push) hist.push(u);
			if (SITES[u]) pg.innerHTML = SITES[u];
			else { pg.innerHTML = "<h3>このサイトにアクセスできません</h3><p class='u'></p><p class='mut'>ERR_NAME_NOT_RESOLVED</p>"; $(".u", pg).textContent = u + " が見つかりませんでした。" }
			pg.scrollTop = 0;
		};
		pg.addEventListener("click", e => { const a = e.target.closest("[data-go]"); if (a) show(a.dataset.go) });
		$(".go", b).onclick = () => show(inp.value);
		inp.addEventListener("keydown", e => { if (e.key === "Enter") show(inp.value) });
		$(".bk", b).onclick = () => { if (hist.length > 1) { hist.pop(); show(hist[hist.length - 1], false) } };
		show(HOME);
	}
};

function cake() {
	const d = document.createElement("div"); d.className = "cake";
	d.innerHTML = `<div class="flash"></div><div class="egg">🥚</div><div class="ck">🎂</div><p>Happy Birthday. This is your cake.</p><button>閉じる</button>`;
	const cols = ["#ff6b9d", "#ffd93d", "#6bcbff", "#7dff9b", "#c58bff"];
	for (let i = 0; i < 40; i++) { const s = document.createElement("i"); s.style.cssText = `left:${Math.random() * 100}%;background:${cols[i % 5]};animation-delay:${1.5 + Math.random() * 1.5}s;animation-duration:${2 + Math.random() * 2}s`; d.appendChild(s) }
	$("button", d).onclick = () => d.remove();
	$("#desktop").appendChild(d);
}

// ===== ファイルを開く =====
function openFile(f) {
	if (f.user) {
		dialog(`<b>${f.name.replace(/&/g, "&amp;")}</b> を削除しますか？`, [{ label: "キャンセル" }, { label: "削除", pri: true, fn: () => { store.set("pc_user_files", JSON.stringify(userFiles().filter(x => x !== f.name))); if (wins.folder) renderFolder($(".body", wins.folder)) } }]);
		return;
	}
	if (f.kind === "unknown") {
		if (f.name === "happy.egg" && eggOpen()) { cake(); return }
		dialog(`<b>${f.name}</b> を開けません。<br><span style="color:var(--dim);font-size:13px">この種類のファイルに対応するアプリが見つかりません。</span>`, [{ label: "OK", pri: true }]);
	} else {
		open("viewer", { title: f.name, text: TXT_CONTENT, onClose: () => { store.set("pc_txt_deleted", "1"); if (wins.folder) renderFolder($(".body", wins.folder)) } });
	}
}

// ===== 初期化 =====
Object.keys(APPS).forEach(id => {
	const a = APPS[id]; if (a.hidden) return;
	const i = document.createElement("button"); i.className = "icon"; i.innerHTML = `<span class="g">${a.icon}</span>${a.name}`; i.onclick = () => open(id); $("#icons").appendChild(i);
	const p = document.createElement("button"); p.className = "app"; p.dataset.id = id; p.textContent = a.icon; p.title = a.name; p.onclick = () => open(id); $("#pins").appendChild(p);
});
$("#rst").onclick = () => dialog("保存データ（メモ・設定・削除したファイル）を初期化しますか？", [{ label: "キャンセル" }, { label: "初期化", pri: true, fn: () => { ["pc_memo", "pc_grid", "pc_txt_deleted", "pc_user_files", "pc_pos_16", "pc_pos_5", "pc_pos_4", "pc_pos_3"].forEach(store.del); location.reload() } }]);
const tick = () => { const d = new Date(); $("#clock").innerHTML = d.toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" }) + "<br>" + d.toLocaleDateString("ja-JP") };
tick(); setInterval(tick, 30000);