/* Chấm phần Viết theo barem 100 điểm bằng quy tắc cố định:
   câu nhìn tranh 20 điểm (tranh 6, từ 8, ngữ pháp và chữ viết 6), đoạn văn 60 điểm (18, 18, 12, 12). */
{
const han = (s) => (s.match(/[\u4e00-\u9fff]/g) ?? []).length;
const ERR = [
	[/不有/, "不有 → 没有"],
	[/既然(?![^。！？]*就)/, "既然 cần đi với 就 ở vế sau: 既然……，就……"],
	[/拿[^，。！？来说]{1,10}[，,]/, "Cấu trúc 拿……来说 thiếu 来说"],
	[/(^|[^十第百零年月])二(个|杯|本|张|位|次|家|碗|瓶|件|道|天)/, "Trước lượng từ dùng 两, không dùng 二"],
	[/[一两三四五六七八九十](菜|朋友|饺子|茶|饭馆|饭店|同学)/, "Thiếu lượng từ giữa số và danh từ, ví dụ 一道菜, 三个朋友"],
	[/见面(我|你|他|她|朋友|老师|同学)/, "见面 không mang tân ngữ: 跟朋友见面"],
	[/比[^，。！？]{1,8}(很|非常|太)[^，。]/, "Câu so sánh với 比 không dùng 很, 非常, 太"],
	[/都(大家|我们|他们|她们|你们)/, "都 đứng sau chủ ngữ: 大家都……"],
	[/(非常很|很非常|太很|很太|特别很|很特别很)/, "Dùng hai phó từ mức độ liền nhau"],
	[/很(.)\1的/, "Tính từ lặp lại không đi với 很, ví dụ 红红的"],
	[/各(?!种|样|位|国|地|个|自|付|吃|点|忙)(.)各(?!\1|的)|各(付|吃|点|忙|看|买|玩)各(?!的)/, "Thiếu 的: 各付各的"],
	[/(说|做|玩|跑|聊|过|煮)的(很|非常|特别)/, "Bổ ngữ trạng thái dùng 得: 做得很好"],
	[/虽然(?![^。！？]*(但|可是|不过|却|还是))/, "虽然 cần đi với 但是, 可是 hoặc 不过"],
	[/(^|[^么有更早多快慢晚好])一点儿?(贵|咸|酸|冷|热|累|难)(?!的)/, "Trước tính từ dùng 有点儿, ví dụ 有点儿咸"],
];
const LINK = ["既然", "因为", "所以", "虽然", "但是", "可是", "不过", "先", "然后", "后来", "最后", "于是", "而且", "如果", "以后", "的时候", "还", "也", "就", "再"];
const errors = (t) => ERR.filter(([r]) => r.test(t)).map(([, m]) => m);
const line = (name, got, max, why) => ({ name, got: Math.max(0, Math.min(max, Math.round(got))), max, why });

function sentence(q, t) {
	const n = han(t), e = errors(t), r = q.no === 33
		? { pic: /行李|箱|机场|飞机|火车|高铁|上海|北京|广州|城市|外地|公司|客户|经理|下(个)?(星期|周|月)|明天/, use: /(去|到|要|在|常常|经常|又|下(个)?(星期|周|月)|明天|今天|这次|正在|准备)[^。！？]{0,8}出差|出差(了|去|回|到|的|一|两|三|几|时|前|后)/, what: "người xách vali đi công tác" }
		: { pic: /记者|话筒|麦克风|电视|新闻|问题|经理|老师|客户|观众|节目/, use: /采访(了|过|着|一|两|几|客户|经理|老师|他|她|我|学生|大家|顾客|这位|那位|很多)|(正在|在|要|去|来|接受)[^。！？]{0,4}采访/, what: "phóng viên cầm micro hỏi chuyện" };
	const has = t.includes(q.word);
	let g = n >= 6 ? 6 : n >= 4 ? 3 : n ? 1 : 0;
	const why = [];
	if (n && n < 6) why.push("câu quá ngắn");
	if (n && !/[。！？!?.]$/.test(t)) { g -= 1; why.push("thiếu dấu câu ở cuối"); }
	if (n && t.startsWith(q.word)) { g -= 2; why.push("câu thiếu chủ ngữ"); }
	g -= e.length * 2; why.push(...e);
	return [line("Đúng nội dung tranh", r.pic.test(t) ? 6 : has ? 2 : 0, 6, r.pic.test(t) ? "" : `Chưa thấy từ chỉ nội dung tranh (${r.what})`),
		line(`Dùng đúng từ ${q.word}`, has ? (r.use.test(t) ? 8 : 5) : 0, 8, has ? (r.use.test(t) ? "" : `Có ${q.word}, nhưng nên đi với tân ngữ hoặc bổ ngữ`) : `Chưa dùng từ ${q.word}`),
		line("Ngữ pháp và chữ viết", g, 6, why.join("; "))];
}
function essay(q, t, words) {
	const n = han(t), full = Math.min(1, n / q.minChars), e = errors(t);
	const sents = t.split(/[。！？!?\n]/).map((s) => s.trim()).filter((s) => han(s) >= 3);
	const fresh = sents.length ? new Set(sents).size / sents.length : 0; // chép lặp câu thì giảm điểm
	const topic = (t.match(/经验|经历|工作|学习|实习|任务|学会|学到|经理|同事|老师|积累|进步/g) ?? []).length;
	const used = words.filter((v) => t.includes(v)), gram = [/在[^，。！？]{1,10}方面/, /既然[^。！？]+就/, /拿[^，。！？]{1,10}来说/, /使(我|他|她|我们|他们|自己|人|大家|小)/].filter((r) => r.test(t)).length;
	const links = LINK.filter((w) => t.includes(w)).length;
	const a = line("Đúng đề, đủ 80 chữ", (12 * full + (topic >= 2 ? 6 : topic * 3)) * fresh, 18, [n < q.minChars && `mới có ${n}/${q.minChars} chữ`, topic < 2 && "ít nội dung về việc học / làm và tích lũy kinh nghiệm", fresh < 1 && "có câu bị lặp lại"].filter(Boolean).join("; "));
	const b = line("Ngữ pháp", ((12 + Math.min(6, links)) * full - e.length * 3) * fresh, 18, [...e, links < 5 && "ít từ nối, câu còn đơn giản", n < q.minChars && "bài chưa đủ dài"].filter(Boolean).join("; "));
	const c = line("Dùng từ vựng Bài 7", Math.min(8, used.length * 2) + Math.min(4, gram * 2), 12, `Từ đã dùng: ${used.join("、") || "chưa có"}. Ngữ pháp Bài 7: ${gram} mục${used.length < 4 ? ". Nên dùng từ 4 từ" : ""}${gram < 2 ? ". Nên dùng từ 2 mục" : ""}`);
	const d = line("Mạch lạc và chữ viết", (Math.min(4, new Set(sents).size) + Math.min(5, links) + (/[。！？]$/.test(t) ? 3 : 0)) * Math.max(.3, full) * fresh, 12, [sents.length < 4 && "nên viết từ 4 câu", links < 5 && "nên thêm 先, 然后, 后来, 既然……就, 拿……来说", n && !/[。！？]$/.test(t) && "thiếu dấu câu ở cuối"].filter(Boolean).join("; "));
	const out = [a, b, c, d];
	if (topic < 2) for (const l of out) { l.got = Math.floor(l.got / 2); l.why = ["Bài chưa đúng đề (kể một lần tích lũy kinh nghiệm khi học hoặc làm việc) nên chỉ tính nửa điểm", l.why].filter(Boolean).join("; "); }
	return out;
}
/* Trả về các dòng điểm; bài chép lại mẫu hoặc bài đọc chỉ được tối đa 1/4 số điểm */
window.chamViet = (q, text, words, sources) => {
	const t = (text ?? "").trim();
	if (!han(t)) return (q.word ? [["Đúng nội dung tranh", 6], [`Dùng đúng từ ${q.word}`, 8], ["Ngữ pháp và chữ viết", 6]] : [["Đúng đề, đủ 80 chữ", 18], ["Ngữ pháp", 18], ["Dùng từ vựng Bài 7", 12], ["Mạch lạc và chữ viết", 12]]).map(([a, m]) => line(a, 0, m, "bỏ trống"));
	const out = q.word ? sentence(q, t) : essay(q, t, words);
	const c = (s) => s.replace(/[^\u4e00-\u9fff]/g, ""), x = c(t), len = q.word ? 9 : 24;
	let copied = 0;
	for (let i = 0; i + len <= x.length; i += 1) if (sources.some((s) => c(s).includes(x.slice(i, i + len)))) copied += 1;
	if (copied > (x.length - len) * .3 && copied > 0) for (const l of out) { l.got = Math.floor(l.got / 4); l.why = "Phần lớn giống bài mẫu hoặc bài trong đề"; }
	return out;
};
}
