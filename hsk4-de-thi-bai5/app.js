{
const $ = (id) => document.getElementById(id);
const app = $("app"), head = $("head"), bar = $("bar");
const mem = (() => { try { localStorage.setItem("_t", "1"); localStorage.removeItem("_t"); return localStorage; } catch { return { getItem: () => null, setItem() {}, removeItem() {} }; } })();
const KEY = "hsk4-b05-mini";
const SKILL = { listening: "Nghe", reading: "Đọc", writing: "Viết" };
let D = null, qs = [], groupOf = new Map(), audioURL = null, audioErr = false, tick = 0, clipTimer = 0;
let st = null; // bài đang làm
const player = new Audio();
player.preload = "auto";

/* Tạo phần tử; chữ luôn đi vào dạng văn bản */
function h(tag, props, ...kids) {
	const el = document.createElement(tag);
	for (const [k, v] of Object.entries(props ?? {})) {
		if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
		else if (k in el) el[k] = v;
		else el.setAttribute(k, v);
	}
	el.append(...kids.flat(9).filter((x) => x !== null && x !== undefined && x !== false));
	return el;
}
const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const save = () => mem.setItem(KEY, JSON.stringify(st));
const han = (s) => (s.match(/[\u4e00-\u9fff]/g) ?? []).length;

/* ---------- Mở khóa ---------- */
let cipher = null;
async function unlock(password) {
	cipher ??= (await (await fetch("noi-dung.json")).json())[0];
	const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(password.trim().toLowerCase()), "PBKDF2", false, ["deriveKey"]);
	const key = await crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: bytes(cipher.salt), iterations: cipher.rounds }, base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
	const open = async (c) => crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes(c.iv) }, key, bytes(c.data));
	D = JSON.parse(new TextDecoder().decode(await open(cipher)));
	for (const s of D.exam.sections) for (const g of s.groups) for (const q of g.questions) { q.skill = s.skill; q.type = s.type; q.part = s.instruction; qs.push(q); groupOf.set(q, g); }
	loadAudio(open);
}
async function loadAudio(open) {
	try {
		const c = (await (await fetch("am-thanh.json")).json())[0];
		audioURL = URL.createObjectURL(new Blob([await open(c)], { type: "audio/mpeg" }));
		player.src = audioURL;
	} catch { audioErr = true; }
	document.dispatchEvent(new Event("audio"));
}
$("lock").addEventListener("submit", async (e) => {
	e.preventDefault();
	const b = $("vao"), err = $("loi");
	b.disabled = true; b.textContent = "Đang mở…"; err.textContent = "";
	try {
		await unlock($("mk").value);
		const name = $("ten").value.trim();
		let old = null;
		try { old = JSON.parse(mem.getItem(KEY)); } catch { /* dữ liệu hỏng thì bỏ */ }
		st = old && old.name === name ? old : { name, step: 0, a: {}, end: null, pos: 0, done: false };
		if (st.done) result(); else intro();
	} catch (x) {
		err.textContent = x instanceof TypeError ? "Không tải được đề. Kiểm tra mạng rồi thử lại." : "Mật khẩu chưa đúng. Kiểm tra lại từng chữ và dấu chấm.";
	}
	b.disabled = false; b.textContent = "Vào làm bài";
});
$("ten").value = mem.getItem("hsk-ten") ?? "";

function page(...nodes) {
	clearInterval(tick); stopClip();
	app.replaceChildren(...nodes.flat(9).filter(Boolean));
	scrollTo(0, 0);
}
/* ---------- Trước khi thi ---------- */
function intro() {
	mem.setItem("hsk-ten", st.name);
	head.hidden = true; bar.hidden = true;
	const resume = st.step > 0 || st.pos > 0 || Object.keys(st.a).length > 0;
	page(h("h1", {}, `Chào ${st.name}!`),
		h("p", {}, "Đề có 35 câu, làm trong khoảng 45 phút. Chuẩn bị tai nghe trước khi bắt đầu."),
		h("ul", {}, h("li", {}, h("b", {}, "Nghe: "), "16 câu, audio khoảng 13 phút, phát một lần."),
			h("li", {}, h("b", {}, "Đọc: "), "16 câu, 15 phút."), h("li", {}, h("b", {}, "Viết: "), "3 câu, 15 phút."),
			h("li", {}, "Sang phần sau thì không quay lại phần trước. Bài tự lưu trên máy này.")),
		h("div", { className: "row" }, h("button", { onclick: () => { st.end = null; if (!resume) st.step = 0; exam(); } }, resume ? "Làm tiếp" : "Bắt đầu"),
			resume && h("button", { className: "alt", onclick: () => { reset(); exam(); } }, "Làm lại từ đầu")));
}
const reset = () => { st = { name: st.name, step: 0, a: {}, end: null, pos: 0, done: false }; player.pause(); save(); };

/* ---------- Làm bài ---------- */
const STEPS = ["listening", "reading", "writing"];
function exam() {
	const skill = STEPS[st.step];
	if (!skill) return confirmSend();
	const secs = D.exam.sections.filter((s) => s.skill === skill);
	const mine = qs.filter((q) => q.skill === skill);
	const time = h("b", {}), prog = h("i", {});
	const upd = () => { prog.style.width = `${(mine.filter((q) => (st.a[q.no] ?? "").trim()).length / mine.length) * 100}%`; };
	const next = () => { player.pause(); st.step += 1; st.end = null; save(); exam(); };
	/* Còn câu trống hoặc audio chưa hết thì phải bấm hai lần */
	const ask = (e) => {
		const b = e.currentTarget, blank = mine.filter((q) => !(st.a[q.no] ?? "").trim()).length;
		const busy = skill === "listening" && audioURL && !player.ended;
		if ((!blank && !busy) || b.dataset.sure) return next();
		b.dataset.sure = "1"; b.textContent = busy ? "Chưa nghe hết. Bấm lần nữa để bỏ qua" : `Còn ${blank} câu trống. Bấm lần nữa để sang`;
		setTimeout(() => { delete b.dataset.sure; b.textContent = label; }, 4000);
	};
	const label = ["Sang phần đọc", "Sang phần viết", "Hoàn thành"][st.step];
	bar.hidden = false;
	bar.replaceChildren(h("div", { className: "row sp" }, h("b", {}, SKILL[skill]), time, h("button", { onclick: ask }, label)), h("div", { className: "prog", style: "background:#ffffff40" }, prog));
	bar.lastChild.style.padding = "0"; bar.lastChild.style.maxWidth = "none";
	page(skill === "listening" && listenBox(time), secs.map((s) => sectionView(s, upd)), h("div", { style: "margin-top:24px" }, h("button", { onclick: ask }, label)));
	upd();
	if (skill === "listening") return;
	st.end ??= Date.now() + D.exam.minutes[skill] * 60000; save();
	const run = () => {
		const left = Math.max(0, Math.ceil((st.end - Date.now()) / 1000));
		time.textContent = `Còn ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
		if (left === 0) next();
	};
	tick = setInterval(run, 1000); run();
}
function listenBox(time) {
	const msg = h("span", {}), b = h("button", {}, "Bắt đầu nghe");
	const ready = () => {
		if (audioErr) { msg.textContent = "Không tải được audio. Kiểm tra mạng rồi tải lại trang."; b.disabled = true; }
		else if (!audioURL) { msg.textContent = "Đang tải audio, chờ một chút…"; b.disabled = true; }
		else { msg.textContent = st.pos > 0 ? "Audio sẽ phát tiếp từ chỗ đang dở." : "Audio chỉ phát một lần, không tua lại."; b.disabled = false; }
	};
	ready(); document.addEventListener("audio", ready, { once: true });
	const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
	b.addEventListener("click", async () => {
		b.disabled = true;
		try { player.currentTime = st.pos; await player.play(); msg.textContent = "Đang phát…"; }
		catch { b.disabled = false; msg.textContent = "Máy chưa cho phát tiếng. Bấm lại lần nữa."; }
	});
	player.ontimeupdate = () => {
		if (STEPS[st.step] !== "listening" || st.done) return;
		st.pos = player.currentTime; time.textContent = `${fmt(player.currentTime)} / ${fmt(player.duration || 0)}`; save();
	};
	player.onpause = () => { if (STEPS[st.step] === "listening" && !player.ended && !st.done) { b.disabled = false; b.textContent = "Nghe tiếp"; msg.textContent = "Audio đang dừng."; } };
	player.onended = () => { msg.textContent = "Phần nghe đã kết thúc. Kiểm tra lại rồi sang phần đọc."; };
	return h("div", { className: "src row sp" }, msg, b);
}
const bankView = (g) => h("div", { className: `src bank h${g.text ? " l" : ""}` }, Object.entries(g.bank).map(([k, v]) => h("div", {}, `${k}  ${v}`)));
function sectionView(s, upd) {
	return h("section", {}, h("h2", { className: "h" }, s.instruction), s.groups.map((g) => [
		g.example && h("div", { className: "mut h" }, `例如：${g.example.includes("\n") ? "\n" : ""}${g.example}`),
		g.text && h("div", { className: "src h" }, g.text), g.bank && bankView(g),
		g.questions.map((q) => input(q, g, upd))]));
}
function choices(q, g, pick, seen) {
	const o = q.options ?? Object.fromEntries(Object.entries(g.bank).map(([k, v]) => [k, v]));
	const cls = q.options ? "ops" : Object.keys(o).length === 3 ? "ops k3" : "ops k";
	return h("div", { className: cls, role: "radiogroup", "aria-label": `Câu ${q.no}` }, Object.entries(o).map(([k, v]) => h("label", { className: `op${seen ? (k === q.answer ? " R" : k === seen.mine ? " W" : "") : ""}` },
		h("input", { type: "radio", name: `q${q.no}`, checked: (seen ? seen.mine : st.a[q.no]) === k, disabled: !!seen, onchange: () => pick(k) }), `${k}  ${v}`, seen && q.options && k === q.answer && h("small", { className: "ok" }, "Đúng"), seen && q.options && k === seen.mine && k !== q.answer && h("small", { className: "bad" }, "Bạn chọn"))));
}
function input(q, g, upd) {
	const put = (v) => { st.a[q.no] = v; save(); upd(); };
	const top = h("div", { className: "h" }, h("b", {}, `${q.no}. `), q.stem ?? "");
	if (q.answer) return h("div", { className: "q" }, top, choices(q, g, put));
	const count = h("span", { className: "mut" });
	const num = () => { count.textContent = q.minChars ? `${han(area.value)} / ${q.minChars} chữ` : ""; };
	const area = h("textarea", { className: "h", rows: q.minChars ? 8 : 2, value: st.a[q.no] ?? "", "aria-label": `Câu ${q.no}`, oninput: () => { put(area.value); num(); } });
	num();
	return h("div", { className: "q" }, top, q.image && h("img", { className: "pic", src: q.image, alt: `Tranh câu ${q.no}` }), q.word && h("p", { className: "h", style: "margin:8px 0" }, `Từ cho sẵn: ${q.word}`), area, count);
}
function confirmSend() {
	bar.hidden = true;
	const blank = qs.filter((q) => !(st.a[q.no] ?? "").trim()).map((q) => q.no);
	page(h("h1", {}, "Nộp bài"), h("p", {}, blank.length ? `Còn ${blank.length} câu chưa làm: ${blank.join(", ")}. Các câu này tính là sai.` : "Bạn đã làm đủ 35 câu."),
		h("button", { onclick: () => { st.done = true; st.at = new Date().toLocaleString("vi-VN"); save(); result(); } }, "Nộp bài và xem điểm"));
}

/* ---------- Kết quả ---------- */
const KIND = { "第 1—4": "Nghe hội thoại 2 lượt", "第 5—7": "Nghe hội thoại 4 lượt", "第 8—10": "Nghe đoạn ngắn", "第 11—16": "Nghe đoạn dài", "第 17—21": "Chọn từ điền chỗ trống", "第 22—25": "Đọc đoạn ngắn", "第 26—29": "Đọc đoạn dài", "第 30—32": "Điền vế câu" };
const TIP = {
	"Nghe hội thoại 2 lượt": "Đọc trước 4 đáp án trong 15 giây nghỉ. Đáp án thường nằm ở lượt nói thứ hai.",
	"Nghe hội thoại 4 lượt": "Ghi nhanh ai nói gì. Bỏ ý đã bị 不是, 别 phủ định, chờ ý được cả hai đồng ý.",
	"Nghe đoạn ngắn": "Bắt câu đầu và các con số. Đáp án hay được nói lại bằng từ khác.",
	"Nghe đoạn dài": "Đọc trước đáp án của cả hai câu. Câu hỏi đi theo thứ tự của bài.",
	"Chọn từ điền chỗ trống": "Xác định từ loại cần điền trước, rồi mới xét nghĩa. Học từ theo cụm.",
	"Đọc đoạn ngắn": "Đọc câu hỏi ★ trước, tìm từ khóa trong bài rồi đọc kỹ câu đó.",
	"Đọc đoạn dài": "Gạch chân câu chứa đáp án của từng câu hỏi. Câu hỏi ý chính làm sau cùng.",
	"Điền vế câu": "Tìm cặp từ nối: 先……然后, 先……再, 因为……所以. Điền xong đọc lại cả đoạn.",
};
const kind = (q) => Object.entries(KIND).find(([k]) => q.part.startsWith(`${k} `))[1];
const right = (q) => st.a[q.no] === q.answer;
const pct = (l) => Math.round((l.filter(right).length / l.length) * 100);

function stopClip() { clearInterval(clipTimer); if (!st || st.done) player.pause(); }
function playClip(q, b) {
	const old = b.textContent;
	stopClip();
	for (const x of app.querySelectorAll("[data-clip]")) x.textContent = "Nghe lại câu này";
	if (old === "Dừng") return;
	let i = 0; b.textContent = "Dừng";
	const go = () => { player.currentTime = q.clip[i][0]; return player.play(); };
	go().catch(() => { b.textContent = "Nghe lại câu này"; });
	clipTimer = setInterval(() => {
		if (player.currentTime < q.clip[i][1]) return;
		i += 1;
		if (i < q.clip.length) go(); else { stopClip(); b.textContent = "Nghe lại câu này"; }
	}, 80);
}
/* Tô vàng câu chứa đáp án */
function marked(text, ev) {
	let parts = [text];
	for (const e of ev) parts = parts.flatMap((p) => { if (typeof p !== "string" || !p.includes(e)) return [p]; const i = p.indexOf(e); return [p.slice(0, i), h("mark", {}, e), p.slice(i + e.length)]; });
	return parts;
}
const optText = (q, k) => `${k} ${(q.options ?? groupOf.get(q).bank)[k]}`;
function card(q) {
	const g = groupOf.get(q), mine = st.a[q.no] ?? "", f = q.fb, good = mine === q.answer;
	const review = [...f.g.map((i) => `Ngữ pháp ${i}: ${D.gram[i][0]} (tr. ${D.gram[i][1]})`), ...f.v.map((v) => `${v} (tr. ${D.pages[v]})`)];
	return h("article", { className: "fb", id: `cau-${q.no}` },
		h("h3", { className: good ? "ok" : "bad" }, `Câu ${q.no}: ${good ? "đúng" : mine ? "sai" : "bỏ trống"}`), h("p", { className: "mut", style: "margin:0" }, kind(q)),
		g.script && h("div", { className: "src h" }, marked(g.script, f.ev)), g.text && h("div", { className: "src h" }, marked(g.text, f.ev)),
		h("p", { className: "h", style: "margin:8px 0" }, q.ask ?? (q.stem ? marked(q.stem, f.ev) : `Chỗ trống (${q.no})`)),
		g.bank && !g.text && bankView(g), g.bank && g.text && bankView(g),
		choices(q, g, () => {}, { mine }),
		q.clip && !audioErr && h("p", {}, h("button", { className: "alt", "data-clip": "1", onclick: (e) => playClip(q, e.currentTarget) }, "Nghe lại câu này")),
		h("dl", {}, !good && mine && [h("dt", { className: "bad" }, "Sai ở đâu"), h("dd", {}, `Bạn chọn ${optText(q, mine)}. ${f.w[mine]}`)],
			!good && !mine && [h("dt", { className: "bad" }, "Sai ở đâu"), h("dd", {}, "Bạn chưa chọn đáp án. Khi thi, hãy chọn một đáp án cho mọi câu.")],
			h("dt", { className: "ok" }, "Đáp án đúng"), h("dd", {}, `${optText(q, q.answer)}. Dựa vào phần tô vàng: `, h("span", { className: "h" }, f.ev.join(" … "))),
			h("dt", {}, "Cách khắc phục"), h("dd", {}, f.fix),
			review.length && [h("dt", {}, "Ôn lại trong tài liệu Bài 5"), h("dd", {}, review.map((r) => h("span", { className: "tag" }, r)))]));
}
const sum = (l) => l.reduce((a, x) => a + x.got, 0);
function marks(q) {
	const src = [q.sample, ...D.exam.sections.flatMap((s) => s.groups.flatMap((g) => [g.text ?? "", g.script ?? ""]))];
	return chamViet(q, st.a[q.no], Object.keys(D.pages).filter((v) => !["等", "道", "各", "倒"].includes(v)), src);
}
const writeScore = () => qs.filter((q) => !q.answer).reduce((a, q) => a + sum(marks(q)), 0);
function writing(q) {
	const mine = (st.a[q.no] ?? "").trim();
	const lines = marks(q), got = sum(lines), max = lines.reduce((a, l) => a + l.max, 0);
	return h("article", { className: "fb" }, h("h3", {}, `Câu ${q.no}: ${got}/${max} điểm`), h("p", { className: "h", style: "margin:4px 0" }, q.word ? `Từ cho sẵn: ${q.word}` : q.stem), q.image && h("img", { className: "pic", src: q.image, alt: `Tranh câu ${q.no}` }),
		h("dl", {}, h("dt", {}, "Bài của bạn"), h("dd", { className: "h" }, mine || "(bỏ trống)"), h("dt", {}, "Điểm theo barem"), h("dd", {}, h("ul", {}, lines.map((l) => h("li", { className: l.got === l.max ? "ok" : "" }, h("b", {}, `${l.name}: ${l.got}/${l.max}`), l.why && `. ${l.why}`)))), h("dt", {}, "Bài mẫu"), h("dd", { className: "h" }, q.sample)));
}
function report(auto) {
	const wrong = auto.filter((q) => !right(q));
	return [`KẾT QUẢ ĐỀ LUYỆN THI HSK4 BÀI 5`, `Học viên: ${st.name}`, `Nộp lúc: ${st.at}`, `Nghe: ${pct(auto.filter((q) => q.skill === "listening"))}/100`, `Đọc: ${pct(auto.filter((q) => q.skill === "reading"))}/100`,
		`Câu sai: ${wrong.length ? wrong.map((q) => `${q.no} (chọn ${st.a[q.no] || "trống"}, đúng ${q.answer})`).join(", ") : "không có"}`, `Viết (máy chấm tạm): ${writeScore()}/100`, "", "PHẦN VIẾT", ...qs.filter((q) => !q.answer).map((q) => { const l = marks(q); return `${q.no}. [${sum(l)}/${l.reduce((a, x) => a + x.max, 0)}] ${st.a[q.no]?.trim() || "(bỏ trống)"}`; })].join("\n");
}
function result() {
	const auto = qs.filter((q) => q.answer), wrong = auto.filter((q) => !right(q));
	const L = pct(auto.filter((q) => q.skill === "listening")), Rd = pct(auto.filter((q) => q.skill === "reading"));
	const Wr = writeScore();
	bar.hidden = true; head.hidden = false;
	head.replaceChildren(h("section", { className: "score" }, h("div", {}, h("p", { style: "margin:0" }, `Kết quả của ${st.name}`), h("div", { className: "big" }, `${L + Rd + Wr}/300`),
		h("div", { className: "two" }, h("div", {}, h("b", {}, `${L}/100`), "Nghe"), h("div", {}, h("b", {}, `${Rd}/100`), "Đọc"), h("div", {}, h("b", {}, `${Wr}/100`), "Viết")), h("p", { style: "margin:16px 0 0" }, `Đúng ${auto.length - wrong.length}/${auto.length} câu Nghe và Đọc. Điểm Viết là điểm máy chấm tạm theo barem, cô Mỹ Anh có thể điều chỉnh.`))));
	const kinds = Object.values(KIND).map((k) => [k, auto.filter((q) => kind(q) === k)]);
	const weak = kinds.filter(([, l]) => pct(l) < 80).sort((a, b) => pct(a[1]) - pct(b[1])).slice(0, 3);
	const tally = new Map();
	for (const q of wrong) { for (const i of q.fb.g) { const t = `Ngữ pháp ${i}: ${D.gram[i][0]} (tr. ${D.gram[i][1]})`; tally.set(t, (tally.get(t) ?? 0) + 1.5); } for (const v of q.fb.v) { const t = `${v} (tr. ${D.pages[v]})`; tally.set(t, (tally.get(t) ?? 0) + 1); } }
	const again = [...tally].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([t]) => t);
	const msg = h("span", { role: "status" }), box = h("textarea", { rows: 8, readOnly: true, hidden: true, "aria-label": "Nội dung kết quả" });
	const good = h("div", { hidden: true }, auto.filter(right).map(card));
	page(
		h("div", { className: "row" }, wrong.length > 0 && h("button", { onclick: retry }, `Làm lại ${wrong.length} câu sai`),
			h("button", { className: "alt", onclick: async () => { const t = report(auto); try { await navigator.clipboard.writeText(t); msg.textContent = "Đã chép. Dán vào Zalo gửi cô."; } catch { box.value = t; box.hidden = false; box.select(); msg.textContent = "Chọn và chép đoạn dưới đây để gửi cô."; } } }, "Chép kết quả gửi cô"),
			h("button", { className: "alt", onclick: () => { reset(); intro(); } }, "Làm lại cả đề"), msg), box,
		h("h2", {}, "Kết quả từng câu"), h("div", { className: "grid" }, auto.map((q) => h("a", { href: `#cau-${q.no}`, className: right(q) ? "" : "x", "aria-label": `Câu ${q.no} ${right(q) ? "đúng" : "sai"}`, onclick: (e) => { e.preventDefault(); if (right(q)) { good.hidden = false; more.textContent = "Ẩn các câu đúng"; } $(`cau-${q.no}`).scrollIntoView(); } }, q.no))),
		h("h2", {}, "Kết quả theo dạng bài"), h("div", { className: "bars" }, kinds.map(([k, l]) => h("div", {}, h("span", {}, k), h("span", {}, `${l.filter(right).length}/${l.length}`), h("span", { className: "t" }, h("i", { style: `width:${pct(l)}%` }))))),
		weak.length > 0 && [h("h2", {}, "Hướng ôn tập của bạn"), h("ol", {}, weak.map(([k]) => h("li", {}, h("b", {}, `${k}: `), TIP[k])))],
		again.length > 0 && [h("p", { style: "margin-bottom:4px" }, h("b", {}, "Ôn trước các mục này trong tài liệu Bài 5:")), h("div", {}, again.map((t) => h("span", { className: "tag" }, t)))],
		h("h2", {}, wrong.length ? `${wrong.length} câu cần xem lại` : "Bạn làm đúng tất cả các câu Nghe và Đọc"), wrong.map(card),
		h("h2", {}, "Phần Viết"), h("p", { className: "mut" }, "Máy chấm theo barem 100 điểm: chấm chắc phần đủ chữ, dùng từ, nội dung chính, còn ngữ pháp chỉ bắt được các lỗi thường gặp. Chép kết quả gửi cô để được sửa kỹ."), qs.filter((q) => !q.answer).map(writing), 
	);
	const more = h("button", { className: "alt", onclick: () => { good.hidden = !good.hidden; more.textContent = good.hidden ? "Xem các câu đúng" : "Ẩn các câu đúng"; } }, "Xem các câu đúng");
	if (wrong.length < auto.length) app.append(h("h2", {}, "Các câu đúng"), more, h("div", { style: "height:16px" }), good);

	/* Luyện lại câu sai: chọn là biết ngay, không đổi điểm đã nộp */
	function retry() {
		head.hidden = true;
		const left = h("p", { role: "status" }); let ok = 0; const seen = new Set();
		const say = () => { left.textContent = `Đã làm đúng ${ok}/${wrong.length} câu.`; };
		page(h("h1", {}, "Làm lại câu sai"), h("p", {}, "Chọn đáp án để biết ngay đúng hay sai. Điểm đã nộp không thay đổi."), left, wrong.map((q) => {
			const g = groupOf.get(q), note = h("p", { role: "status" });
			return h("div", { className: "q" }, h("div", { className: "h" }, h("b", {}, `${q.no}. `), q.ask ?? q.stem ?? `Chỗ trống (${q.no})`), g.text && h("div", { className: "src h" }, g.text), g.bank && bankView(g),
				q.clip && !audioErr && h("p", {}, h("button", { className: "alt", "data-clip": "1", onclick: (e) => playClip(q, e.currentTarget) }, "Nghe lại câu này")),
				retryChoices(q, g, (k) => { const yes = k === q.answer; note.className = yes ? "ok" : "bad"; note.textContent = yes ? "Đúng rồi!" : `Chưa đúng. ${q.fb.w[k]} Gợi ý: ${q.fb.fix}`; if (yes && !seen.has(q.no)) { seen.add(q.no); ok += 1; say(); } }), note);
		}), h("button", { onclick: result }, "Về trang kết quả"));
		say();
	}
	function retryChoices(q, g, pick) { const keep = st.a[q.no]; delete st.a[q.no]; const c = choices(q, g, pick); if (keep !== undefined) st.a[q.no] = keep; return c; }
}
}
