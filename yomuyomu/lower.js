// レベル1〜8（年長・小1）作り直し v2：題材は ＋1年の 算数と 生活科（docs/plan-v2.md）
//
//   Lv1〜4（年長）… 小1の 算数（かず・いくつと いくつ・たしざん ひきざん・とけい・かたち）と 生活（がっこう・あさがお・いきもの・きせつ）
//   Lv5〜8（小1） … 小2の 算数（ひっ算・10が いくつ・長さ・かさ・時こく・かけ算・三角形・分数）と 生活（やさい・町たんけん・生きもの・せいちょう）
//
// ・前の Lv1〜8 の 型と ことばは ここで とりのぞく（Lv8 の 4つの 型と 3つの ことばは 題材に あうので のこす）
// ・表記は notate() が そろえる（Lv1〜3 ひらがな、Lv4 カタカナ可、Lv5〜 {漢字|よみ}）
// ・ダミーは 本文に 出てくる ほかの 人・もの・かず に する

{
  const KEEP_T = new Set(["m_saseru", "m_made", "m_senkakomi", "m_kakukaku"]);
  for (let i = TPL.length - 1; i >= 0; i--) if (TPL[i].from <= 8 && !KEEP_T.has(TPL[i].id)) TPL.splice(i, 1);
  const KEEP_W = new Set(["saseru", "made", "chokusen"]);
  for (let i = TERMS.length - 1; i >= 0; i--) if (TERMS[i].lv <= 8 && !KEEP_W.has(TERMS[i].id)) TERMS.splice(i, 1);
}

// ---------- 道具 ----------
const KN = ["けんくん", "ゆいちゃん", "そうたくん", "はるちゃん", "りくくん", "めいちゃん"];
const KN5 = ["けんたさん", "ゆいさん", "そうたさん", "はるかさん", "りくさん", "めいさん"];
const kn = (lv) => (lv >= 5 ? KN5 : KN);
const numCh = (ans, ds, unit = "") => [ans, ...[...new Set(ds.filter((d) => d !== ans && d >= 0))].slice(0, 3)].map((x) => `${x}${unit}`);
const NUMCH = (ans, unit = "") => numCh(ans, [ans + 1, ans - 1, ans + 2, ans + 10], unit);
const clockSvg = (h, m) => {
  let s = `<circle cx="60" cy="60" r="54" fill="#fff" stroke="#5d4037" stroke-width="4"/>`;
  for (let i = 1; i <= 12; i++) { const a = ((i * 30 - 90) * Math.PI) / 180; s += `<text x="${(60 + 42 * Math.cos(a)).toFixed(1)}" y="${(60 + 42 * Math.sin(a)).toFixed(1)}" font-size="12" font-weight="700" text-anchor="middle" dominant-baseline="central" fill="#4e342e">${i}</text>`; }
  const ha = (((h % 12) + m / 60) * 30 - 90) * Math.PI / 180, ma = (m * 6 - 90) * Math.PI / 180;
  s += `<line x1="60" y1="60" x2="${(60 + 27 * Math.cos(ha)).toFixed(1)}" y2="${(60 + 27 * Math.sin(ha)).toFixed(1)}" stroke="#d84315" stroke-width="6" stroke-linecap="round"/>`;
  s += `<line x1="60" y1="60" x2="${(60 + 44 * Math.cos(ma)).toFixed(1)}" y2="${(60 + 44 * Math.sin(ma)).toFixed(1)}" stroke="#1565c0" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="60" r="4" fill="#4e342e"/>`;
  return svg(120, 120, s);
};
const rulerSvg = (len) => {
  let s = `<rect x="8" y="34" width="154" height="22" fill="#fff8e1" stroke="#8d6e63"/>`;
  for (let i = 0; i <= 10; i++) { const x = 12 + i * 14; s += `<line x1="${x}" y1="34" x2="${x}" y2="${i % 5 ? 42 : 46}" stroke="#5d4037"/><text x="${x}" y="54" font-size="8" text-anchor="middle">${i}</text>`; }
  const x2 = 12 + len * 14;
  s += `<rect x="12" y="14" width="${len * 14 - 10}" height="12" fill="#ffca28" stroke="#5d4037"/><polygon points="${x2 - 10},14 ${x2},20 ${x2 - 10},26" fill="#ffe0b2" stroke="#5d4037"/>`;
  return svg(170, 60, s);
};
const boxShape = (x, y, c = "#90caf9") => `<g transform="translate(${x} ${y})"><polygon points="0,10 12,0 48,0 36,10" fill="#bbdefb" stroke="#37474f"/><polygon points="36,10 48,0 48,26 36,36" fill="#64b5f6" stroke="#37474f"/><rect x="0" y="10" width="36" height="26" fill="${c}" stroke="#37474f"/></g>`;
const cylShape = (x, y) => `<g transform="translate(${x} ${y})"><rect x="0" y="6" width="36" height="28" fill="#ffcc80" stroke="#37474f"/><ellipse cx="18" cy="34" rx="18" ry="6" fill="#ffcc80" stroke="#37474f"/><ellipse cx="18" cy="6" rx="18" ry="6" fill="#ffe0b2" stroke="#37474f"/></g>`;
const ballShape = (x, y) => `<circle cx="${x + 18}" cy="${y + 18}" r="18" fill="#ef9a9a" stroke="#37474f"/>`;
const plateRow = (e, n) => svg(150, 60, `<ellipse cx="75" cy="48" rx="68" ry="10" fill="#eceff1" stroke="#b0bec5"/>` + Array.from({ length: n }, (_, i) => emo(e, 75 + (i - (n - 1) / 2) * 15, 36, 20)).join(""));
const twoRows = (e1, a, e2, b) => svg(170, 70, Array.from({ length: a }, (_, i) => emo(e1, 14 + i * 16, 18, 16)).join("") + Array.from({ length: b }, (_, i) => emo(e2, 14 + i * 16, 52, 16)).join(""));

// ================================================================
//  ことばチェック
// ================================================================
// --- Lv1：かず・おなじ かず・だけ・うえ／した／なか／そと ---
term("k_kazu", 1, "いくつ", "かずを かぞえる ときは、ひとつずつ ゆびで おさえて「1、2、3…」と かぞえるよ。", () => {
  const [n, e] = pick(FRU), k = 2 + rand(8);
  return W({ scene: countSvg(e, k), ask: `${n}は　いくつ？`, choices: NUMCH(k, "こ").slice(0, 3).map((t, i) => ({ text: t, ok: i === 0 })) });
});
term("k_onaji", 1, "おなじ　かず", "「おなじ　かず」は、ひとつずつ　せんで　むすぶと　あまりが　でない　こと。", () => {
  const [[, e1], [n2, e2]] = sample(FRU, 2), k = 2 + rand(5);
  return W({ scene: countSvg(e1, k), ask: `うえと　おなじ　かずの　${n2}は　どれ？`, choices: [k, k + 1, k - 1].map((m, i) => ({ svg: countSvg(e2, m), ok: i === 0 })) });
});
term("k_dake", 1, "だけ", "「〜だけ」は、ほかの　ものは　ない　と　いう　こと。", () => {
  const [[n1, e1], [, e2]] = sample(FRU, 2);
  const pic = (a, b) => svg(150, 60, [...Array(a).fill(e1), ...Array(b).fill(e2)].map((e, i) => emo(e, 18 + i * 26, 30, 22)).join(""));
  return W({ ask: `${n1}　だけが　ある　えは　どれ？`, choices: [{ svg: pic(3, 0), ok: true }, { svg: pic(2, 1), ok: false }, { svg: pic(0, 3), ok: false }] });
});
term("k_ichi", 1, "うえ・した・なか・そと", "「うえ」は　たかい　ほう、「した」は　ひくい　ほう、「なか」は　かこまれた　うちがわ、「そと」は　その　はんたい。", () => {
  const where = pick(["うえ", "した", "なか"]), [n, e] = pick(ANI), bc = pick(BOXCS);
  return W({ ask: `${n}が　はこの　${where}に　いる　えは　どれ？`, choices: ["うえ", "した", "なか", "よこ"].map((w) => ({ svg: boxScene(e, w, bc), ok: w === where })) });
});
// --- Lv2：いくつと いくつ・〜ばんめ・ぜんぶ・みぎ／ひだり ---
term("k_ikutsu", 2, "いくつと　いくつ", "「5は　2と　3」のように、ひとつの　かずは　ふたつの　かずに　わけられるよ。", () => {
  const t = 5 + rand(6), a = 1 + rand(t - 1);
  return W({ ask: `${t}は　${a}と　いくつ？`, choices: numCh(t - a, [t - a + 1, t - a - 1, t, a]).slice(0, 3).map((x, i) => ({ text: String(x), ok: i === 0 })) });
});
term("k_banme", 2, "まえから・うしろから　〜ばんめ", "「まえから　2ばんめ」は、まえの　はしから　1、2と　かぞえる。うしろから　かぞえると　ちがう　ばしょに　なるよ。", () => {
  const row = sample(ANI, 5), k = 2 + rand(3), fr = coin(), ansI = fr ? k - 1 : 5 - k, trap = fr ? 5 - k : k - 1;
  const scene = svg(190, 54, `<text x="8" y="14" font-size="11">まえ</text><text x="182" y="14" font-size="11" text-anchor="end">うしろ</text>` + row.map(([, e], i) => emo(e, 22 + i * 36, 36, 26)).join(""));
  const ids = [...new Set([ansI, trap, ansI === 0 ? 1 : ansI - 1])];
  return W({ scene, ask: `${fr ? "まえ" : "うしろ"}から　${k}ばんめは　だれ？`, choices: ids.map((i) => ({ text: row[i][0], emoji: row[i][1], ok: i === ansI })) });
});
term("k_zenbu", 2, "ぜんぶ", "「ぜんぶ」は、ひとつも　のこさず　みんな　と　いう　こと。", () => {
  const [cn, , ch] = pick(COLS), ot = pick(COLS.filter((c) => c[0] !== cn))[2];
  return W({ ask: `あさがおの　はなが　ぜんぶ　${cn === "きいろ" ? "きいろ" : cn}い　えは　どれ？`,
    choices: [[4, 0], [3, 1], [2, 2]].map(([a, b], i) => ({ svg: svg(150, 60, [...Array(a).fill(ch), ...Array(b).fill(ot)].map((c, j) => `<circle cx="${22 + j * 34}" cy="30" r="13" fill="${c}"/><circle cx="${22 + j * 34}" cy="30" r="4" fill="#fff"/>`).join("")), ok: i === 0 })) });
});
term("k_migi", 2, "みぎ・ひだり", "おはしを　もつ　ほうの　てが「みぎ」（ひとに　よって　ちがう　ことも　あるよ）。えでは　みぎは　こちらから　みて　みぎがわ。", () => {
  const [[n1, e1], [n2, e2]] = sample(ANI, 2), r = coin();
  const pic = (onR) => svg(160, 50, emo(e1, 80, 25, 30) + emo(e2, onR ? 134 : 26, 25, 26));
  return W({ ask: `${n2}が　${n1}の　${r ? "みぎ" : "ひだり"}に　いる　えは　どれ？`, choices: [{ svg: pic(r), ok: true }, { svg: pic(!r), ok: false }], fixed: false });
});
// --- Lv3：あわせて・のこり・ちがい・ひとつも〜ない ---
const BUGS = [["だんごむし", "🐞", "ひき"], ["ざりがに", "🦞", "ひき"], ["かえる", "🐸", "ひき"], ["めだか", "🐟", "ひき"]];
term("k_awasete", 3, "あわせて", "「あわせて」は、ふたつの　かずを　いっしょに　する（たしざん）。", () => {
  const [[n1], [n2]] = sample(BUGS, 2), a = 1 + rand(5), b = 1 + rand(4);
  return textItem(`${n1}が　${a}ひき、${n2}が　${b}ひき　います。あわせて　なんびき？`, numCh(a + b, [a, b, Math.abs(a - b) || a + b + 1, a + b + 1], "ひき").slice(0, 3), `${a + b}ひき`);
});
term("k_nokori", 3, "のこり", "「のこり」は、へった　あとに　まだ　ある　かず（ひきざん）。", () => {
  const [n] = pick(BUGS), a = 4 + rand(6), b = 1 + rand(a - 2);
  return textItem(`${n}が　${a}ひき　いました。${b}ひき　にげました。のこりは　なんびき？`, numCh(a - b, [b, a, a + b], "ひき").slice(0, 3), `${a - b}ひき`);
});
term("k_chigai", 3, "ちがい", "「ちがい」は、どちらが　どれだけ　おおいか。おおい　ほうから　すくない　ほうを　ひくよ。", () => {
  const [[n1], [n2]] = sample(BUGS, 2), a = 5 + rand(5), b = 1 + rand(a - 2);
  return textItem(`${n1}が　${a}ひき、${n2}が　${b}ひき。どちらが　なんびき　おおい？`, [`${n1}が　${a - b}ひき　おおい`, `${n2}が　${a - b}ひき　おおい`, `${n1}が　${a + b}ひき　おおい`], `${n1}が　${a - b}ひき　おおい`, { fixed: true });
});
term("k_hitotsumo", 3, "ひとつも〜ない", "「ひとつも〜ない」は、0（ぜろ）と　いう　こと。", () => {
  const [n] = pick(BUGS);
  return textItem(`「むしかごの　なかに　${n}は　1ぴきも　いません」。${n}は　なんびき？`, ["0ぴき", "1ぴき", "わからない"], "0ぴき", { fixed: true });
});
// --- Lv4：なんじ・なんじはん・〜より・いちばん・いがい ---
term("k_tokei", 4, "なんじ・なんじはん", "みじかい　はりで「なんじ」、ながい　はりが　12なら「ちょうど」、6なら「はん」。", () => {
  const h = 1 + rand(12), half = coin();
  const t = (hh, hf) => `${hh}じ${hf ? "はん" : ""}`;
  return W({ scene: clockSvg(h, half ? 30 : 0), ask: "なんじ？", choices: [t(h, half), t(h, !half), t(h % 12 + 1, half)].map((x, i) => ({ text: x, ok: i === 0 })) });
});
term("k_yori", 4, "〜より", "「Aは　Bより　ながい」は、くらべると　Aの　ほうが　ながい　と　いう　こと。", () => {
  const [[a], [b]] = sample(KN.map((x) => [x]), 2), [k, opp] = pick([["ながい", "みじかい"], ["おおい", "すくない"], ["たかい", "ひくい"]]);
  const o = { ながい: "えんぴつ", おおい: "どんぐり", たかい: "せ" }[k];
  const s = k === "たかい" ? `${a}は　${b}より　せが　たかい` : `${a}の　${o}は　${b}の　${o}より　${k}`;
  const ask = k === "たかい" ? `せが　${opp === "ひくい" ? "ひくい" : opp}のは？` : `${o}が　${opp}のは？`;
  return textItem(`「${s}」。${ask}`, [b, a, "おなじ"], b, { fixed: true });
});
term("k_ichiban", 4, "いちばん", "「いちばん　おおい」は、ほかの　どれよりも　おおい　と　いう　こと。", () => {
  const ns = sample(KN, 3), vs = sample([2, 3, 4, 5, 6, 7, 8], 3), top = vs.indexOf(Math.max(...vs));
  return textItem(`どんぐりを　${ns.map((n, i) => `${n}は　${vs[i]}こ`).join("、")}　ひろいました。いちばん　おおく　ひろったのは？`, ns, ns[top], { fixed: true });
});
term("k_igai", 4, "〜いがい", "「Aいがい」は、Aを　のぞいた　ほかの　もの　ぜんぶ。", () => {
  const row = sample(ANI, 4), k = rand(4);
  return W({ scene: rowEmoji(row.map((x) => x[1]), 170), ask: `${row[k][0]}いがいは　なんびき？`, choices: ["3びき", "4ひき", "1ぴき"].map((t, i) => ({ text: t, ok: i === 0 })) });
});
// --- Lv5：〜ずつ・10が いくつ・くり上がり・だから ---
term("k_zutsu", 5, "〜ずつ", "「2こずつ」は、ひとりに　2こ、つぎの　{人|ひと}にも　2こ…と　おなじ　かずに　する　こと。", () => {
  const k = 2 + rand(3), p = 2 + rand(3);
  return textItem(`トマトを　${p}{人|にん}に　${k}こずつ　くばります。トマトは　ぜんぶで　なんこ　いる？`, numCh(k * p, [k + p, k, p, k * p + 1], "こ").slice(0, 3), `${k * p}こ`);
});
term("k_juuga", 5, "10が　いくつ", "「10が　3こと　1が　4こ」で　34。十の{位|くらい}が　3、一の{位|くらい}が　4。", () => {
  const t = 1 + rand(9), o = rand(10);
  return coin() ? textItem(`10が　${t}こと　1が　${o}こで　いくつ？`, numCh(t * 10 + o, [o * 10 + t, t + o, t * 10 + o + 10]), String(t * 10 + o))
    : textItem(`${t * 10 + o}は　10が　いくつと　1が　いくつ？`, [`10が　${t}こと　1が　${o}こ`, `10が　${o}こと　1が　${t}こ`, `10が　${t * 10}こと　1が　${o}こ`], `10が　${t}こと　1が　${o}こ`, { fixed: true });
});
term("k_kuriagari", 5, "くり上がり", "一の{位|くらい}を　たして　10より　{大|おお}きく　なったら、10を　十の{位|くらい}に　1つ　くり上げる。", () => {
  const mk = (carry) => { for (;;) { const a = 11 + rand(70), b = 11 + rand(20), c = (a % 10) + (b % 10) >= 10; if (c === carry && a + b < 100) return `${a}＋${b}`; } };
  return W({ ask: "くり上がりが　ある　たし{算|ざん}は　どれ？", choices: [{ text: mk(true), ok: true }, { text: mk(false), ok: false }, { text: mk(false), ok: false }] });
});
const DAKARA5 = [
  ["{雨|あめ}が　ふらなかった", "トマトに　{水|みず}を　たくさん　やった", "だから"], ["トマトが　{赤|あか}く　なった", "みんなで　とって　たべた", "だから"],
  ["{水|みず}を　やりわすれた", "なえが　しおれて　しまった", "だから"], ["まいにち　{水|みず}を　やった", "なえが　かれて　しまった", "でも"],
  ["ひりょうを　やった", "みが　ならなかった", "でも"], ["{雨|あめ}が　たくさん　ふった", "{水|みず}やりは　しなかった", "だから"],
];
term("k_dakara", 5, "だから", "「だから」の　まえが　わけで、あとが　その　けっか。わけと　あわない　ときは「でも」。", () => {
  const [a, b, ans] = pick(DAKARA5);
  return textItem(`「${a}。（　　）、${b}」。（　　）に　あう　ことばは？`, ["だから", "でも"], ans, { fixed: true });
});
// --- Lv6：cm と mm・L と dL・〜たら・〜や〜など ---
term("k_cm", 6, "cm・mm", "1cmは　10mm。3cm5mmは　30mmと　5mmで　35mm。", () => {
  const c = 1 + rand(9), m = 1 + rand(9);
  return coin() ? textItem(`${c}cm${m}mmは　なんmm？`, numCh(c * 10 + m, [c + m, m * 10 + c, c * 100 + m], "mm").slice(0, 3), `${c * 10 + m}mm`)
    : textItem(`${c * 10 + m}mmは　なんcm　なんmm？`, [`${c}cm${m}mm`, `${m}cm${c}mm`, `${c * 10}cm${m}mm`], `${c}cm${m}mm`, { fixed: true });
});
term("k_dl", 6, "L・dL", "1Lは　10dL。1dLの　ますで　10ぱい　はいると　1L。", () => {
  const l = 1 + rand(3), d = 1 + rand(9);
  return textItem(`${l}L${d}dLは　なんdL？`, numCh(l * 10 + d, [l + d, d * 10 + l, l * 100 + d], "dL").slice(0, 3), `${l * 10 + d}dL`);
});
const TARA6 = [["{雨|あめ}が　ふったら", "{町|まち}たんけんは　{来週|らいしゅう}に　する", "{雨|あめ}が　ふりました", "{町|まち}たんけんは　きょう　する"], ["しつもんが　おわったら", "おれいを　いう", "しつもんが　おわりました", "おれいは　いわない"], ["{信号|しんごう}が　{青|あお}に　なったら", "みちを　わたる", "{信号|しんごう}が　{青|あお}に　なりました", "みちを　わたらない"], ["みんなが　そろったら", "しゅっぱつする", "みんなが　そろいました", "しゅっぱつしない"]];
term("k_tara", 6, "〜たら", "「Aたら　B」は、Aに　なった　ときに　Bを　する　と　いう　きまり。", () => {
  const [c, r, s, rn] = pick(TARA6);
  return textItem(`「${c}、${r}」。${s}。どう　する？`, [r, rn, "わからない"], r, { fixed: true });
});
term("k_ya", 6, "〜や〜など", "「Aや　Bなど」は、Aと　Bの　ほかにも　ある　かも　しれない　いいかた。「Aと　B」は　それで　ぜんぶ。", () => {
  const [[x], [y]] = sample([["パンやさん"], ["{花|はな}やさん"], ["としょかん"], ["しょうぼうしょ"], ["こうばん"]], 2), ya = coin();
  return textItem(`「${x}${ya ? "や" : "と"}　${y}${ya ? "など" : ""}に　いきました」。いった　ところは？`, [`${x}と　${y}だけ`, `${x}と　${y}。ほかにも　いったか　どうかは　わからない`], ya ? `${x}と　${y}。ほかにも　いったか　どうかは　わからない` : `${x}と　${y}だけ`, { fixed: true });
});
// --- Lv7：〜分後・〜分前・〜こ分・〜ばい・しか〜ない ---
term("k_fungo", 7, "〜{分|ふん}{後|ご}・〜{分|ふん}{前|まえ}", "「3時の　20分後」は　3時20分。「3時の　20分前」は　2時40分。", () => {
  const h = 2 + rand(8), m = pick([10, 20, 30, 40]), after = coin();
  const ans = after ? `${h}{時|じ}${m}{分|ぷん}` : `${h - 1}{時|じ}${60 - m}{分|ぷん}`;
  return textItem(`${h}{時|じ}の　${m}{分|ぷん}${after ? "{後|ご}" : "{前|まえ}"}は　{何時|なんじ}{何分|なんぷん}？`, [ans, after ? `${h - 1}{時|じ}${60 - m}{分|ぷん}` : `${h}{時|じ}${m}{分|ぷん}`, `${h}{時|じ}${60 - m}{分|ぷん}`], ans, { fixed: true });
});
term("k_kobun", 7, "〜こ{分|ぶん}", "「3この　4つ{分|ぶん}」は、3こが　4つ　ある　こと。3×4で　12こ。", () => {
  const a = 2 + rand(4), b = 2 + rand(4);
  return textItem(`はっぱが　${a}まいずつ　ついた　えだが　${b}{本|ほん}。はっぱは　{何|なん}まい？`, numCh(a * b, [a + b, a * b + a, a * b - b], "まい").slice(0, 3), `${a * b}まい`);
});
term("k_bai", 7, "〜ばい", "「2cmの　3ばい」は、2cmの　3つ{分|ぶん}。2×3で　6cm。", () => {
  const a = 2 + rand(4), b = 2 + rand(4);
  return textItem(`あおむしの　{長|なが}さは　${a}cmです。ちょうに　なると　その　${b}ばいの　{大|おお}きさに　なりました。{何|なん}cm？`, numCh(a * b, [a + b, a, b], "cm").slice(0, 3), `${a * b}cm`);
});
term("k_shika", 7, "しか〜ない", "「〜しか　ない」は「それだけ　ある」と　いう　いみ。すくない　かんじを　あらわすよ。", () => {
  const k = 1 + rand(3);
  return textItem(`「さなぎは　まだ　${k}こしか　ありません」。さなぎは　いくつ？`, [`${k}こ`, "0こ", "たくさん"], `${k}こ`, { fixed: true });
});
// --- Lv8：すると・分数（2分の1・4分の1）（〜させる・〜まで・直線 曲線 は Lv8 の まえの ことばを のこす） ---
term("k_suruto", 8, "〜すると〜", "「Aすると　B」は、Aを　した　あとに　Bが　おきる　と　いう　いみ。", () => {
  const [a, ap, b, d] = pick([["しおれた　なえに　{水|みず}を　やる", "{水|みず}を　やった", "{葉|は}が　ぴんと　する", "{葉|は}が　もっと　しおれる"], ["さかの　うえで　ボールを　はなす", "ボールを　はなした", "ボールが　ころがって　いく", "ボールが　その　ばで　とまる"], ["かがみで　{日|ひ}の　ひかりを　はねかえす", "ひかりを　はねかえした", "かべが　{明|あか}るく　なる", "かがみが　くらく　なる"], ["こおりを　{日|ひ}なたに　おく", "{日|ひ}なたに　おいた", "こおりが　とけて　{水|みず}に　なる", "こおりが　{大|おお}きく　なる"]]);
  return textItem(`「${a}と、${b}」。${ap}　あと、どう　なる？`, [b, d, "なにも　かわらない"], b, { fixed: true });
});
const halfSvg = (eq, quarter) => {
  if (quarter) return svg(100, 100, `<rect x="10" y="10" width="80" height="80" fill="#fff" stroke="#37474f" stroke-width="3"/>` + (eq ? `<rect x="10" y="10" width="40" height="40" fill="#ffab91"/><line x1="50" y1="10" x2="50" y2="90" stroke="#37474f" stroke-width="2"/><line x1="10" y1="50" x2="90" y2="50" stroke="#37474f" stroke-width="2"/>` : `<rect x="10" y="10" width="40" height="80" fill="#ffab91"/><line x1="50" y1="10" x2="50" y2="90" stroke="#37474f" stroke-width="2"/><line x1="10" y1="50" x2="50" y2="50" stroke="#37474f" stroke-width="2"/>`) + `<rect x="10" y="10" width="80" height="80" fill="none" stroke="#37474f" stroke-width="3"/>`);
  const x = eq ? 50 : 30 + rand(10);
  return svg(100, 100, `<rect x="10" y="10" width="${x - 10}" height="80" fill="#ffab91"/><rect x="10" y="10" width="80" height="80" fill="none" stroke="#37474f" stroke-width="3"/><line x1="${x}" y1="10" x2="${x}" y2="90" stroke="#37474f" stroke-width="2"/>`);
};
term("k_bunsu", 8, "{2分|にぶん}の1・{4分|よんぶん}の1", "おなじ　{大|おお}きさに　2つに　わけた　1つ{分|ぶん}が「{2分|にぶん}の1」、4つに　わけた　1つ{分|ぶん}が「{4分|よんぶん}の1」。", () => {
  const q = coin();
  return W({ ask: `いろを　ぬった　ところが「${q ? "{4分|よんぶん}の1" : "{2分|にぶん}の1"}」に　なって　いる　ものは　どれ？`,
    choices: q ? [{ svg: halfSvg(true, true), ok: true }, { svg: halfSvg(false, true), ok: false }, { svg: halfSvg(true, false), ok: false }]
      : [{ svg: halfSvg(true, false), ok: true }, { svg: halfSvg(false, false), ok: false }, { svg: halfSvg(true, true), ok: false }] });
});

// ================================================================
//  読む れんしゅう（7分野 × 8レベル）
// ================================================================
// ---------- Lv1：がっこう たんけん・かず ----------
const ROOMS = [["としょしつ", "えほん"], ["ほけんしつ", "ばんそうこう"], ["おんがくしつ", "たいこ"], ["こうてい", "ボール"], ["きゅうしょくしつ", "おさら"]];
tpl("kakari", "k1_ga", 1, 2, (lv) => {
  const [A, B] = sample(kn(lv), 2), [room, o] = pick(ROOMS), t = coin();
  return build({
    passage: `${room}で、${A}が　${B}に　${o}を　わたしました。`, ask: t ? `${o}を　わたしたのは（　　）です。` : `${o}を　もらったのは（　　）です。`,
    choices: opts([A, B, o], t ? A : B),
    explain: `「${A}が」わたして、「${B}に」わたした。わたしたのは　${A}、もらったのは　${B}。`,
    note: "「が」（する人）と「に」（受け取る人）を区別できるか。",
  });
});
tpl("shoou", "k1_sore", 1, 2, (lv) => {
  const A = pick(kn(lv));
  const [x, y, pt, act, ans] = pick([["つくえ", "いす", "に", "すわりました", "いす"], ["えほん", "えんぴつ", "を", "よみました", "えほん"], ["ボール", "なわとび", "を", "けりました", "ボール"], ["たいこ", "ふえ", "を", "ふきました", "ふえ"], ["おさら", "コップ", "に", "みずを　いれました", "コップ"], ["こくばん", "ノート", "に", "なまえを　かきました", "ノート"]]);
  return build({
    passage: `${x}と　${y}が　あります。${A}は　それ${pt}　${act}。`, ask: SORE,
    choices: opts([x, y, A], ans), explain: `${act.replace(/ました$/, "")}のは　${ans}。「それ」は　あとの　ことばに　あう　ものを　えらぶ。`,
    note: "候補が2つあるとき、あとの動作に合う方を「それ」の指す先として選べるか。",
  });
});
tpl("dougi", "k1_to", 1, 2, (lv) => {
  const [A, B] = sample(kn(lv), 2), [room] = pick(ROOMS), t = rand(3);
  const b = [`${B}と　${A}が　${room}で　あそびました。`, `${A}が　ひとりで　${room}で　あそびました。`, `${A}と　${B}は　${room}に　いきませんでした。`][t];
  return build({
    passage: `${A}と　${B}が　${room}で　あそびました。`, passage2: b, ask: SAME_ASK, choices: SAMEDIFF(t === 0), fixed: true,
    explain: t === 0 ? "ならべる　じゅんばんが　かわっても、ふたりで　あそんだ　ことは　おなじ。" : "アは　ふたりで　あそんだ。イは　ちがう　ことを　いって　いる。",
    note: "「AとB」の並べ方が変わっても意味が同じであることを判断できるか。",
  });
});
tpl("suiron", "k1_dake", 1, 2, (lv) => {
  const [A, B] = sample(kn(lv), 2), [room] = pick(ROOMS);
  const [stmt, ans, ex] = pick([[`${B}も　${room}に　います。`, "まちがい", `「${A}だけ」なので、ほかの　ひとは　いない。`], [`${A}は　${room}に　います。`, "ただしい", "かいて　ある　とおり。"], [`${A}は　${room}で　ほんを　よんで　います。`, "わからない", "なにを　して　いるかは　かいて　いない。"]]);
  return build({ passage: `いま、${room}に　いるのは　${A}だけです。`, ask: TF_ASK(stmt), choices: tfChoices(ans), fixed: true, explain: ex, note: "「だけ」から言えること（ほかにはいない）と、書かれていないことを区別できるか。" });
});
tpl("image", "k1_kazu", 1, 1, () => {
  const [[n, e], [, e2]] = sample(FRU, 2), k = 2 + rand(4);
  return build({
    passage: `おさらに　${n}が　${k}こ　あります。`, ask: "ぶんに　あう　えを　ひとつ　えらびましょう。",
    choices: [{ svg: plateRow(e, k), ok: true }, { svg: plateRow(e, k + 1), ok: false }, { svg: plateRow(e, k - 1), ok: false }, { svg: plateRow(e2, k), ok: false }],
    explain: `${n}か　どうかと、かずが　${k}こか　どうかの　ふたつを　たしかめよう。`, note: "ものの種類と数の2条件を確かめられるか。",
  });
});
defTemplate("jisho", { id: "k1_hokenshitsu", lv: 1, word: "ほけんしつに　いく　とき", def: "けがを　したり、からだの　ぐあいが　わるく　なったり　した　ときに　いく　へやを「ほけんしつ」と　いいます。",
  pos: [it("ころんで　ひざを　すりむいた。", "🩹", "けがを　した"), it("おなかが　いたく　なった。", "🤒", "ぐあいが　わるい"), it("あたまが　いたく　なった。", "🤕", "ぐあいが　わるい")],
  neg: [it("えほんを　かりたい。", "📚", "けがでも　ぐあいが　わるいのでも　ない"), it("きゅうしょくの　じかんに　なった。", "🍱", "けがでも　ぐあいが　わるいのでも　ない"), it("ボールで　あそびたい。", "⚽", "けがでも　ぐあいが　わるいのでも　ない"), it("おんがくの　じゅぎょうが　ある。", "🥁", "けがでも　ぐあいが　わるいのでも　ない")],
  note: "定義（けが・ぐあいが悪いとき）にあてはまる場面を選べるか。" });
tpl("risu", "k1_onaji", 1, 1, () => {
  const [[, e1], [, e2]] = sample(FRU, 2), np = 1 + rand(2);
  const ch = [];
  for (let i = 0; i < np; i++) { const a = 2 + rand(5); ch.push({ svg: twoRows(e1, a, e2, a), ok: true }); }
  while (ch.length < 4) { const a = 2 + rand(5), b = a + pick([-1, 1, 2]); if (b > 0) ch.push({ svg: twoRows(e1, a, e2, b), ok: false }); }
  return build({
    passage: "うえと　したの　かずが　おなじ　ものを「おなじ　かず」と　いいます。",
    ask: "「おなじ　かず」に　なって　いる　ものを　すべて　えらびましょう。", multi: true,
    choices: ch.filter((c, i, a) => a.findIndex((x) => x.svg === c.svg) === i),
    explain: "うえと　したを　ひとつずつ　せんで　むすんで　みよう。あまりが　でなければ　おなじ　かず。",
    note: "1対1対応で、種類がちがっても数が同じかを判断できるか。",
  });
});

// ---------- Lv2：あさがお・いくつと いくつ・なんばんめ ----------
tpl("kakari", "k2_oshieta", 2, 3, (lv) => {
  const [A, B] = sample(kn(lv), 2), [x, y] = pick([["あさがおの　たねを　まいた", "みずの　やりかた"], ["はちに　つちを　いれた", "たねの　まきかた"], ["つるを　ぼうに　まいた", "つるの　まきかた"], ["はなの　えを　かいた", "えの　かきかた"]]);
  const t = rand(3);
  const [ask, ans] = [[`おしえたのは（　　）です。`, A], [`おしえて　もらったのは（　　）です。`, B], [`${x}のは（　　）です。`, A]][t];
  return build({
    passage: `${x}　${A}が、${B}に　${y}を　おしえました。`, ask, choices: opts([A, B, y], ans),
    explain: `「${x}」は　${A}の　せつめい。${A}が　おしえて、${B}が　おしえて　もらった。`,
    note: "名詞を説明する部分（〜した）と、文の主語・相手を区別できるか。",
  });
});
tpl("shoou", "k2_sono", 2, 3, (lv) => {
  const A = pick(kn(lv));
  const [p, ask, ans, ch] = pick([
    [`${A}は　はちに　たねを　まきました。その　たねから　めが　でました。`, "めが　でたのは　なにから？", "たね", ["たね", "はち", "みず"]],
    [`あさがおに　つぼみが　できました。その　つぼみが　つぎの　あさ　ひらきました。`, "ひらいたのは　なに？", "つぼみ", ["つぼみ", "はっぱ", "たね"]],
    [`${A}は　あさがおの　はなを　つみました。その　はなで　いろみずを　つくりました。`, "いろみずを　つくったのは　なにで？", "あさがおの　はな", ["あさがおの　はな", "はっぱ", "つる"]],
    [`あきに　なって、あさがおに　たねが　できました。${A}は　その　たねを　ふくろに　いれました。`, "ふくろに　いれたのは　なに？", "あさがおの　たね", ["あさがおの　たね", "あさがおの　はな", "ふくろ"]],
  ]);
  return build({ passage: p, ask, choices: opts(ch, ans), explain: "「その」は　すぐ　まえに　でて　きた　ものを　さす。", note: "「その＋名詞」が前に出た語を指すことを読み取れるか。" });
});
tpl("dougi", "k2_banme", 2, 3, (lv) => {
  const N = pick(kn(lv)), k = 2 + rand(3), t = rand(3);
  const b = [`${N}は　うしろから　${6 - k}ばんめです。`, `${N}は　うしろから　${k}ばんめです。`, `${N}は　まえから　${k + 1}ばんめです。`][t];
  return build({
    passage: `5にんが　1れつに　ならんで　います。${N}は　まえから　${k}ばんめです。`, passage2: b, ask: SAME_ASK, choices: SAMEDIFF(t === 0 || (t === 1 && k === 3)) /* 5人の まん中は 前からも 後ろからも 3ばんめ */, fixed: true,
    explain: `5にんの　まえから　${k}ばんめは、うしろから　かぞえると　${6 - k}ばんめ。`,
    note: "前から何番目かを後ろからの順番に言いかえられるか（全体の人数を使う）。",
  });
});
tpl("suiron", "k2_zenbu", 2, 3, (lv) => {
  const N = pick(kn(lv)), [c, o] = sample(["あおい", "あかい", "しろい"], 2);
  const [stmt, ans, ex] = pick([[`${N}の　あさがおには、${o}　はなも　さいて　います。`, "まちがい", "「ぜんぶ」なので、ほかの　いろの　はなは　ない。"], [`${N}の　あさがおには、${c}　はなが　さいて　います。`, "ただしい", "ぜんぶ　その　いろだから、その　いろの　はなは　ある。"], [`${N}の　あさがおの　はなは　5こ　さいて　います。`, "わからない", "いくつ　さいて　いるかは　かいて　いない。"]]);
  return build({ passage: `${N}の　あさがおの　はなは、ぜんぶ　${c}　いろです。`, ask: TF_ASK(stmt), choices: tfChoices(ans), fixed: true, explain: ex, note: "「ぜんぶ」から言えること・言えないことを区別できるか。" });
});
tpl("image", "k2_narabi", 2, 2, () => {
  const [[x, ex], [y, ey], [z, ez]] = sample(ANI, 3);
  return build({
    passage: `${x}の　みぎに　${y}が　います。${y}の　みぎに　${z}が　います。`, ask: "ぶんに　あう　えを　ひとつ　えらびましょう。",
    choices: [[ex, ey, ez], [ez, ey, ex], [ey, ex, ez], [ex, ez, ey]].map((r, i) => ({ svg: rowEmoji(r, 150), ok: i === 0 })),
    explain: `${x}の　すぐ　みぎに　${y}、その　みぎに　${z}。ひだりから　${x}、${y}、${z}の　じゅん。`,
    note: "「〜のみぎに」を2文続けて、並び順に置きかえられるか。",
  });
});
defTemplate("jisho", { id: "k2_tsuru", lv: 2, word: "つる", def: "ほかの　ものに　まきついて　のびる　くきを「つる」と　いいます。",
  pos: [it("ぼうに　まきついて　のびる　あさがおの　くき", "🌸", "まきついて　のびる"), it("ネットに　まきついて　のびる　ゴーヤの　くき", "🥒", "まきついて　のびる"), it("たなに　まきついて　のびる　ぶどうの　くき", "🍇", "まきついて　のびる")],
  neg: [it("まっすぐ　うえに　のびる　ひまわりの　くき", "🌻", "まきついて　いない"), it("じめんに　はりつく　たんぽぽの　はっぱ", "🌼", "くきでは　なく、まきついて　いない"), it("あさがおの　たね", "🟤", "くきでは　ない"), it("ふとい　さくらの　みき", "🌳", "まきついて　いない")],
  note: "「まきついて」「のびるくき」の2つを確かめられるか。" });
tpl("risu", "k2_tomodachi", 2, 2, () => {
  const np = 1 + rand(2), seen = new Set(), ch = [];
  while (ch.filter((c) => c.ok).length < np) { const a = 1 + rand(9); const k = `${a}と　${10 - a}`; if (!seen.has(k)) { seen.add(k); ch.push({ text: k, ok: true }); } }
  while (ch.length < 4) { const a = 1 + rand(8), b = 1 + rand(9); if (a + b !== 10) { const k = `${a}と　${b}`; if (!seen.has(k)) { seen.add(k); ch.push({ text: k, ok: false }); } } }
  return build({
    passage: "あわせて　10に　なる　ふたつの　かずを「10の　ともだち」と　よぶ　ことに　します。",
    ask: "「10の　ともだち」に　なって　いる　ものを　すべて　えらびましょう。", multi: true, choices: ch,
    explain: "ふたつの　かずを　あわせて　ちょうど　10に　なるか　たしかめよう。", note: "定義（あわせて10）にあてはまる組を選べるか。",
  });
});

// ---------- Lv3：たしざん・ひきざん・いきもの ----------
tpl("kakari", "k3_tsukamaeta", 3, 4, (lv) => {
  const [A, B] = sample(kn(lv), 2), [[n]] = sample(BUGS, 1), t = rand(3);
  const [ask, ans] = [[`${n}を　つかまえたのは（　　）です。`, A], [`むしかごに　いれたのは（　　）です。`, B], [`むしかごに　いれられたのは（　　）です。`, n]][t];
  return build({
    passage: `${A}が　つかまえた　${n}を、${B}が　むしかごに　いれました。`, ask, choices: opts([A, B, n], ans),
    explain: `「${A}が　つかまえた」は　${n}の　せつめい。むしかごに　いれたのは　${B}。`,
    note: "名詞を説明する部分の中の「〜が」と、文全体の「〜が」を区別できるか。",
  });
});
tpl("shoou", "k3_hou", 3, 4, () => {
  const [[n]] = sample(BUGS, 1), [c1, c2] = sample(["あかい", "くろい", "ちゃいろい", "ちいさい"], 2), q = pick(["おおきい", "よく　うごく", "えさを　よく　たべる"]);
  return build({
    passage: `${n}を　2ひき　かって　います。1ぴきは　${c1}　${n}で、もう　1ぴきは　${c2}　${n}です。${c1}　ほうが　${q}です。`,
    ask: `${q}のは　どちらですか。`, choices: opts([`${c1}　${n}`, `${c2}　${n}`, "どちらとも　いえない"], `${c1}　${n}`),
    explain: `「${c1}　ほう」は、2ひきの　うちの　${c1}　${n}の　こと。`,
    note: "「〜ほう」が、2つのうちのどちらを指すかを読み取れるか。",
  });
});
tpl("dougi", "k3_tashizan", 3, 4, () => {
  const [[n]] = sample(BUGS, 1), a = 2 + rand(6), b = 1 + rand(4), t = rand(3);
  const B = [`${n}は　ぜんぶで　${a + b}ひきに　なりました。`, `${n}は　ぜんぶで　${a - b > 0 ? a - b : a + b + 1}ひきに　なりました。`, `${n}は　${b}ひき　へりました。`][t];
  return build({
    passage: `${n}が　${a}ひき　いました。そこへ　${b}ひき　きて、ふえました。`, passage2: B, ask: SAME_ASK, choices: SAMEDIFF(t === 0), fixed: true,
    explain: `${a}ひきに　${b}ひき　ふえると　${a}＋${b}＝${a + b}ひき。`,
    note: "「ふえる」を、合計の数の言いかえとして判断できるか。",
  });
});
tpl("suiron", "k3_minna", 3, 4, () => {
  const [[n]] = sample(BUGS.slice(0, 1).concat([["だんごむし"]]), 1);
  const [p, stmt, ans, ex] = pick([
    ["さわると、むしかごの　だんごむしは　みんな　まるく　なりました。", "まるく　ならない　だんごむしも　いました。", "まちがい", "「みんな」なので、まるく　ならない　だんごむしは　いない。"],
    ["さわると、むしかごの　だんごむしは　みんな　まるく　なりました。", "むしかごには　だんごむしが　10ぴき　います。", "わからない", "なんびき　いるかは　かいて　いない。"],
    ["すいそうの　ざりがには、1ぴきも　にげませんでした。", "すいそうの　ざりがには　みんな　のこって　います。", "ただしい", "1ぴきも　にげて　いないので、みんな　のこって　いる。"],
    ["すいそうの　ざりがには、1ぴきも　にげませんでした。", "ざりがにが　1ぴき　にげました。", "まちがい", "「1ぴきも〜ない」は　0ぴき。"],
  ]);
  return build({ passage: p, ask: TF_ASK(stmt), choices: tfChoices(ans), fixed: true, explain: ex, note: "「みんな」「ひとつも〜ない」から言えること・言えないことを判断できるか。" });
});
const ropeSvg = (L, off, col) => `<line x1="${10 + off}" y1="0" x2="${10 + off + L}" y2="0" stroke="${col}" stroke-width="8" stroke-linecap="round"/>`;
tpl("image", "k3_nagasa", 3, 3, () => {
  const [c1, c2] = sample(COLS, 2), a = 70 + rand(30), b = a - 20 - rand(15), longFirst = coin();
  const L1 = longFirst ? a : b, L2 = longFirst ? b : a;
  const pic = (l1, l2, o1, o2) => svg(140, 60, `<g transform="translate(0 20)">${ropeSvg(l1, o1, c1[2])}</g><g transform="translate(0 44)">${ropeSvg(l2, o2, c2[2])}</g><line x1="10" y1="8" x2="10" y2="56" stroke="#90a4ae" stroke-dasharray="3 3"/>`);
  return build({
    passage: `${c1[1]}　ひもは、${c2[1]}　ひもより　${longFirst ? "ながい" : "みじかい"}です。`, ask: "はしを　そろえた　えで、ぶんに　あう　ものを　ひとつ　えらびましょう。",
    choices: [{ svg: pic(L1, L2, 0, 0), ok: true }, { svg: pic(L2, L1, 0, 0), ok: false }, { svg: pic(L1, L1, 0, 0), ok: false }],
    explain: "ながさを　くらべる　ときは、ひだりの　はしを　そろえて、みぎの　はしで　くらべよう。",
    note: "端をそろえて長さを比べ、「〜より長い・短い」を図に置きかえられるか。",
  });
});
defTemplate("jisho", { id: "k3_mizunoikimono", lv: 3, word: "みずの　いきもの", def: "みずの　なかで　くらす　いきものを「みずの　いきもの」と　よぶ　ことに　します。",
  pos: [it("すいそうで　かう　めだか", "🐟", "みずの　なかで　くらす"), it("すいそうで　かう　ざりがに", "🦞", "みずの　なかで　くらす"), it("いけの　おたまじゃくし", "🐸", "みずの　なかで　くらす")],
  neg: [it("いしの　したの　だんごむし", "🐞", "つちの　うえで　くらす"), it("はなに　とまる　ちょう", "🦋", "みずの　なかでは　くらさない"), it("きに　とまる　せみ", "🪲", "みずの　なかでは　くらさない"), it("にわの　ありんこ", "🐜", "つちの　うえで　くらす")],
  note: "すんでいる場所という定義で判断できるか（見た目ではなく）。" });
tpl("risu", "k3_shiki", 3, 3, () => {
  const t = 6 + rand(5), np = 1 + rand(2), seen = new Set(), ch = [];
  while (ch.filter((c) => c.ok).length < np) { const a = 1 + rand(t - 1); const k = coin() ? `${a}＋${t - a}` : `${t + a}−${a}`; if (!seen.has(k)) { seen.add(k); ch.push({ text: k, ok: true }); } }
  while (ch.length < 4) { const a = 1 + rand(12), b = 1 + rand(9); let k, v; if (coin()) { k = `${a}＋${b}`; v = a + b; } else { if (a <= b) continue; k = `${a}−${b}`; v = a - b; } if (v !== t && !seen.has(k)) { seen.add(k); ch.push({ text: k, ok: false }); } }
  return build({
    passage: `こたえが　${t}に　なる　しきを「${t}の　しき」と　よぶ　ことに　します。`,
    ask: `「${t}の　しき」に　なって　いる　ものを　すべて　えらびましょう。`, multi: true, choices: ch,
    explain: "ひとつずつ　けいさんして、こたえが　おなじに　なるか　たしかめよう。たしざんでも　ひきざんでも　よい。", note: "定義（答えが同じ）にあてはまる式を、計算して確かめられるか。",
  });
});

// ---------- Lv4：とけい・かたち・きせつ ----------
tpl("kakari", "k4_donguri", 4, 5, (lv) => {
  const [A, B] = sample(kn(lv), 2), t = coin();
  const [x, xq, y, yq] = pick([["どんぐりを　ひろった", "どんぐりを　ひろった", "おちばを　あつめて", "おちばを　あつめて　いる"], ["まつぼっくりを　ひろった", "まつぼっくりを　ひろった", "どんぐりを　かぞえて", "どんぐりを　かぞえて　いる"], ["あかい　はっぱを　みつけた", "あかい　はっぱを　みつけた", "きいろい　はっぱを　ひろって", "きいろい　はっぱを　ひろって　いる"]]);
  return build({
    passage: `${x}　${A}の　となりで、${B}が　${y}　います。`, ask: t ? `${xq}のは（　　）です。` : `${yq}のは（　　）です。`, choices: opts([A, B, "ふたりとも"], t ? A : B),
    explain: `「${x}」は　${A}の　せつめい。となりで　${yq}のは　${B}。`,
    note: "「〜した人のとなりで〜が」の文で、それぞれの動作の主を区別できるか。",
  });
});
tpl("shoou", "k4_sono", 4, 5, (lv) => {
  const A = pick(kn(lv)), h = 1 + rand(8), d = 1 + rand(3);
  return build({
    passage: `${A}は　${h}じに　こうえんに　つきました。その　${d}じかん　あとに　いえに　かえりました。`,
    ask: "いえに　かえったのは　なんじですか。", choices: opts([`${h + d}じ`, `${h}じ`, `${h + d + 1}じ`], `${h + d}じ`),
    explain: `「その」は　${h}じ（こうえんに　ついた　とき）。その　${d}じかん　あとは　${h + d}じ。`,
    note: "時を表す「その」が、前の文の時刻を指すことを読み取れるか。",
  });
});
tpl("dougi", "k4_yori", 4, 5, (lv) => {
  const [A, B] = sample(kn(lv), 2), [o, k, kk] = pick([["コップの　みず", "おおい", "すくない"], ["えんぴつ", "ながい", "みじかい"], ["つみき", "たかい", "ひくい"]]), t = rand(3);
  const Bs = [`${B}の　${o}は　${A}の　${o}より　${kk}。`, `${B}の　${o}は　${A}の　${o}より　${k}。`, `${A}の　${o}は　${B}の　${o}より　${kk}。`][t];
  return build({
    passage: `${A}の　${o}は　${B}の　${o}より　${k}。`, passage2: Bs, ask: SAME_ASK, choices: SAMEDIFF(t === 0), fixed: true,
    explain: t === 0 ? `くらべる　あいてを　いれかえて、「${k}」を「${kk}」に　すれば　おなじ。` : "どちらが　${k}かが　ぎゃくに　なって　いる。".replace("${k}", k),
    note: "比べる相手と形容詞を同時に入れかえた言いかえを判断できるか。",
  });
});
tpl("suiron", "k4_ichiban", 4, 5, () => {
  const [A, B, C] = sample(KN, 3);
  const [stmt, ans, ex] = pick([[`${B}は　${A}より　おおく　ひろいました。`, "まちがい", `いちばん　おおいのは　${A}なので、${B}は　${A}より　すくない。`], [`${B}は　${C}より　おおく　ひろいました。`, "わからない", `${B}と　${C}の　どちらが　おおいかは　かいて　いない。`], [`${A}は　${C}より　おおく　ひろいました。`, "ただしい", `${A}が　いちばん　なので、${C}より　おおい。`]]);
  return build({ passage: `${A}、${B}、${C}で　どんぐりを　ひろいました。いちばん　おおく　ひろったのは　${A}です。`, ask: TF_ASK(stmt), choices: tfChoices(ans), fixed: true, explain: ex, note: "「いちばん」から言える比較と、書かれていない比較を区別できるか。" });
});
tpl("image", "k4_katachi", 4, 4, () => {
  const S = { box: boxShape, cyl: cylShape, ball: ballShape }, N = { box: "はこの　かたち", cyl: "つつの　かたち", ball: "ボールの　かたち" };
  const bc = pick(["#90caf9", "#a5d6a7", "#f48fb1"]); S.box = (x, y) => boxShape(x, y, bc);
  const under = pick(["box", "cyl"]), over = pick(["box", "cyl", "ball"].filter((x) => x !== under)), other = ["box", "cyl"].find((x) => x !== under);
  const stack = (u, o) => svg(130, 100, S[u](40, 56) + S[o](44, 18)), side = (u, o) => svg(130, 100, S[u](16, 54) + S[o](74, 54));
  const swapOK = over !== "ball";
  return build({
    passage: `${N[under]}の　つみきの　うえに、${N[over]}の　つみきが　のって　います。`, ask: "ぶんに　あう　えを　ひとつ　えらびましょう。",
    choices: [{ svg: stack(under, over), ok: true }, { svg: swapOK ? stack(over, under) : stack(other, over), ok: false }, { svg: side(under, over), ok: false }],
    explain: "したに　ある　かたちと　うえに　ある　かたちを、ひとつずつ　たしかめよう。",
    note: "形の名前（はこ・つつ・ボール）と「〜のうえに」を図に置きかえられるか。",
  });
});
defTemplate("jisho", { id: "k4_korogaru", lv: 4, word: "ボールの　かたち", def: "どの　むきに　おいても　ころがる　かたちを「ボールの　かたち」と　いいます。",
  pos: [it("サッカーボール", "⚽", "どの　むきでも　ころがる"), it("ビーだま", "🔵", "どの　むきでも　ころがる"), it("すいか", "🍉", "どの　むきでも　ころがる（まるい）")],
  neg: [it("かんづめ", "🥫", "たてに　おくと　ころがらない"), it("さいころ", "🎲", "ころがらない"), it("ティッシュの　はこ", "📦", "ころがらない"), it("トイレットペーパー", "🧻", "たてに　おくと　ころがらない")],
  note: "「どの向きでも」という条件まで確かめられるか（つつの形がひっかけ）。" });
tpl("risu", "k4_han", 4, 4, () => {
  const np = 1 + rand(2), seen = new Set(), ch = [];
  while (ch.filter((c) => c.ok).length < np) { const h = 1 + rand(12); if (!seen.has(h + ":30")) { seen.add(h + ":30"); ch.push({ svg: clockSvg(h, 30), ok: true }); } }
  while (ch.length < 4) { const h = 1 + rand(12), m = pick([0, 15, 45]); if (!seen.has(h + ":" + m)) { seen.add(h + ":" + m); ch.push({ svg: clockSvg(h, m), ok: false }); } }
  return build({
    passage: "ながい　はりが　6を　さして　いる　ときを「〜じはん」と　いいます。",
    ask: "「〜じはん」の　とけいを　すべて　えらびましょう。", multi: true, choices: ch,
    explain: "みじかい　はりでは　なく、ながい　はり（あお）が　6を　さして　いるか　たしかめよう。", note: "定義（長い針が6）を、短い針にまどわされずに当てはめられるか。",
  });
});

// ---------- Lv5：ひっ算・10が いくつ・やさい ----------
tpl("kakari", "k5_naegi", 5, 6, (lv) => {
  const [A, B] = sample(kn(lv), 2), [veg, act, tea] = pick([["ミニトマト", "{水|みず}を　やった", "ひりょうの　やりかた"], ["なす", "ささえの　ぼうを　たてた", "ひもの　むすびかた"], ["ピーマン", "{草|くさ}を　とった", "{実|み}の　とりかた"]]), t = rand(3);
  const [ask, ans] = [[`${act}のは（　　）です。`, A], [`${tea}を　おしえたのは（　　）です。`, B], [`${tea}を　おしえて　もらったのは（　　）です。`, A]][t];
  return build({
    passage: `${veg}の　なえに　${act}　${A}に、${B}が　${tea}を　おしえました。`, ask, choices: opts([A, B, veg], ans),
    explain: `「${veg}の　なえに　${act}」は　${A}の　せつめい。おしえたのは　${B}、おしえて　もらったのは　${A}。`,
    note: "名詞を説明する部分（〜した人に）と、文の主語（〜が）を区別できるか。",
  });
});
tpl("shoou", "k5_kore", 5, 6, (lv) => {
  const A = pick(kn(lv));
  const [act, k, d1, d2] = pick([
    ["まい{朝|あさ}　トマトに　{水|みず}を　やります", "まい{朝|あさ}　トマトに　{水|みず}を　やる　こと", "トマトを　そだてる　こと", "まい{朝|あさ}　はやく　おきる　こと"],
    ["{学校|がっこう}から　かえると　はたけの　{草|くさ}を　とります", "かえると　はたけの　{草|くさ}を　とる　こと", "はたけに　いく　こと", "{学校|がっこう}から　かえる　こと"],
    ["なすの　{大|おお}きさを　まいにち　はかります", "なすの　{大|おお}きさを　まいにち　はかる　こと", "なすを　たべる　こと", "ものさしを　かう　こと"],
  ]);
  return build({ passage: `${A}は　${act}。これが　${A}の　かかりの　しごとです。`, ask: "「これ」は　なにを　さして　いますか。", choices: opts([k, d1, d2], k), explain: "「これ」は　ものでは　なく、まえの　ぶんの　ないよう　ぜんぶを　さして　いる。", note: "指示語が前の文の内容全体を指すことを読み取れるか。" });
});
tpl("dougi", "k5_juuga", 5, 6, () => {
  const t = 2 + rand(7), o = 1 + rand(8), t2 = rand(3);
  const B = [`トマトは　${t * 10 + o}こ　とれました。`, `トマトは　${o * 10 + t}こ　とれました。`, `トマトは　${t + o}こ　とれました。`][o === t ? 0 : t2];
  const same = o === t || t2 === 0;
  return build({
    passage: `とれた　トマトを　10こずつ　ふくろに　いれたら、${t}ふくろと　${o}こに　なりました。`, passage2: B, ask: SAME_ASK, choices: SAMEDIFF(same), fixed: true,
    explain: `10が　${t}こと　1が　${o}こで　${t * 10 + o}。`,
    note: "「10が〜こと1が〜こ」を2けたの数に言いかえられるか（十の位と一の位）。",
  });
});
tpl("suiron", "k5_zutsu", 5, 6, (lv) => {
  const N = pick(kn(lv)), k = 2 + rand(3), p = 3 + rand(3);
  const [stmt, ans, ex] = pick([[`くばった　トマトは　ぜんぶで　${k * p}こです。`, "ただしい", `${k}こずつ　${p}{人|にん}なので　${k}×${p}＝${k * p}こ。`], [`${N}は　${k + 1}こ　もらいました。`, "まちがい", `みんな　${k}こずつ　なので、${k + 1}こでは　ない。`], ["トマトは　のこりませんでした。", "わからない", "はじめに　なんこ　あったかは　かいて　いない。"]]);
  return build({ passage: `${N}たち　${p}{人|にん}に、トマトを　${k}こずつ　くばりました。`, ask: TF_ASK(stmt), choices: tfChoices(ans), fixed: true, explain: ex, note: "「〜ずつ」から全体の数を考え、書かれていないことは判断できないとわかるか。" });
});
tpl("image", "k5_tateyoko", 5, 5, () => {
  const r = 2 + rand(3), c = r + 1 + rand(2), e = pick(["🌱", "🍅", "🥕"]);
  const grid = (R, C) => svg(150, 110, Array.from({ length: R * C }, (_, i) => emo(e, 20 + (i % C) * (110 / Math.max(1, C - 1)), 18 + Math.floor(i / C) * (74 / Math.max(1, R - 1)), 18)).join(""));
  return build({
    passage: `なえが　たてに　${r}つ、よこに　${c}つ　ならんで　います。`, ask: "ぶんに　あう　えを　ひとつ　えらびましょう。",
    choices: [{ svg: grid(r, c), ok: true }, { svg: grid(c, r), ok: false }, { svg: grid(r, c + 1), ok: false }],
    explain: "たては　{上|うえ}から　{下|した}への　ならび、よこは　{左|ひだり}から　{右|みぎ}への　ならび。",
    note: "「たてに〜、よこに〜」を、行と列の数として図に置きかえられるか。",
  });
});
defTemplate("jisho", { id: "k5_nae", lv: 5, word: "なえ", def: "たねから　そだてて、はたけや　{大|おお}きな　はちに　うえかえる　まえの　ちいさな　くさを「なえ」と　いいます。",
  pos: [it("ポットで　そだてた、ちいさな　トマトの　くさ", "🌱", "うえかえる　まえの　ちいさな　くさ"), it("はたけに　うえかえる　ための　なすの　ちいさな　くさ", "🌱", "うえかえる　まえの　ちいさな　くさ"), it("たねから　{芽|め}が　でて、{葉|は}が　4まいに　なった　ピーマンの　くさ", "🌿", "うえかえる　まえの　ちいさな　くさ")],
  neg: [it("まく　まえの　トマトの　たね", "🟤", "まだ　くさに　なって　いない"), it("はたけで　{赤|あか}い　{実|み}が　なった　トマト", "🍅", "もう　{大|おお}きく　そだって　いる"), it("のはらに　はえて　いる　{草|くさ}", "☘️", "うえかえる　ために　そだてて　いない")],
  note: "定義の条件（種から育てた・植えかえる前・小さい）を確かめられるか。" });
tpl("risu", "k5_kuriagari", 5, 5, () => {
  const np = 1 + rand(2), seen = new Set(), ch = [];
  const mk = (carry) => { for (;;) { const a = 11 + rand(70), b = 11 + rand(25), c = (a % 10) + (b % 10) >= 10; if (c === carry && a + b < 100) return `${a}＋${b}`; } };
  while (ch.filter((c) => c.ok).length < np) { const k = mk(true); if (!seen.has(k)) { seen.add(k); ch.push({ text: k, ok: true }); } }
  while (ch.length < 4) { const k = mk(false); if (!seen.has(k)) { seen.add(k); ch.push({ text: k, ok: false }); } }
  return build({
    passage: "たし{算|ざん}の　ひっ{算|さん}で、一の{位|くらい}の　たし{算|ざん}が　10より　{大|おお}きく　なる　ときを「くり上がりが　ある」と　いいます。",
    ask: "「くり上がりが　ある」たし{算|ざん}を　すべて　えらびましょう。", multi: true, choices: ch,
    explain: "一の{位|くらい}どうしを　たして、10より　{大|おお}きく　なるか　たしかめよう。十の{位|くらい}は　かんけい　ない。", note: "定義（一の位の和が10以上）を一の位だけで確かめられるか。",
  });
});

// ---------- Lv6：長さ・かさ・町たんけん ----------
const PLACES6 = [["パンやさん", "パンの　つくりかた"], ["{花|はな}やさん", "{花|はな}の　えらびかた"], ["しょうぼうしょ", "ホースの　つかいかた"], ["としょかん", "{本|ほん}の　さがしかた"], ["こうばん", "みちの　あんない"]];
tpl("kakari", "k6_shitsumon", 6, 7, (lv) => {
  const [A, B] = sample(kn(lv), 2), [pl, q] = pick(PLACES6), t = rand(3);
  const [ask, ans] = [[`しつもんを　したのは（　　）です。`, A], [`メモを　したのは（　　）です。`, B], [`しつもんに　こたえたのは（　　）です。`, `${pl}の　{人|ひと}`]][t];
  return build({
    passage: `${pl}で、${A}は　はたらく　{人|ひと}に　${q}を　しつもんしました。${B}は　その　こたえを　メモしました。`, ask, choices: opts([A, B, `${pl}の　{人|ひと}`], ans),
    explain: `しつもんしたのは　${A}、こたえたのは　${pl}の　{人|ひと}、メモしたのは　${B}。`,
    note: "2文にわたる3人の役割（質問・回答・記録）を区別できるか。",
  });
});
tpl("shoou", "k6_soko", 6, 7, () => {
  const [[p1, f1], [p2]] = sample([["パンやさん", "{朝|あさ}4じから　はたらいて　いる"], ["{花|はな}やさん", "{花|はな}を　{水|みず}に　つけて　いる"], ["しょうぼうしょ", "24{時間|じかん}　だれかが　いる"], ["としょかん", "{本|ほん}が　10{万|まん}さつ　ある"]], 2);
  return build({
    passage: `{町|まち}たんけんで、${p2}と　${p1}に　いきました。${p1}で　{話|はなし}を　ききました。そこでは　${f1}そうです。`,
    ask: "「そこ」は　どこですか。", choices: opts([p1, p2, "{学校|がっこう}"], p1),
    explain: `「そこ」は　すぐ　まえの　ぶんに　でて　きた　ばしょ（${p1}）。`,
    note: "場所を指す「そこ」が、直前の文の場所を指すことを読み取れるか。",
  });
});
tpl("dougi", "k6_cm", 6, 7, () => {
  const c = 2 + rand(8), m = 1 + rand(9), t = rand(3);
  const B = [`えんぴつの　{長|なが}さは　${c * 10 + m}mmです。`, `えんぴつの　{長|なが}さは　${m * 10 + c}mmです。`, `えんぴつの　{長|なが}さは　${c + m}mmです。`][m === c ? 0 : t];
  return build({
    passage: `えんぴつの　{長|なが}さは　${c}cm${m}mmです。`, passage2: B, ask: SAME_ASK, choices: SAMEDIFF(m === c || t === 0), fixed: true,
    explain: `1cmは　10mm。${c}cm${m}mmは　${c * 10}mmと　${m}mmで　${c * 10 + m}mm。`,
    note: "単位をそろえて（cmをmmに）言いかえられるか。",
  });
});
tpl("suiron", "k6_ya", 6, 7, () => {
  const [[x], [y]] = sample(PLACES6, 2);
  const [stmt, ans, ex] = pick([[`いったのは　${x}と　${y}だけです。`, "わからない", "「〜や〜など」なので、ほかにも　いったかも　しれない。"], [`${x}に　いきました。`, "ただしい", "かいて　ある。"], [`${y}には　いきませんでした。`, "まちがい", `${y}にも　いった。`]]);
  return build({ passage: `{町|まち}たんけんで、${x}や　${y}などに　いきました。`, ask: TF_ASK(stmt), choices: tfChoices(ans), fixed: true, explain: ex, note: "「〜や〜など」は他にもあるかもしれない言い方だと判断できるか。" });
});
tpl("image", "k6_monosashi", 6, 6, () => {
  const L = 3 + rand(6), o = pick(["えんぴつ", "クレヨン", "けしゴム", "くぎ", "ストロー"]);
  return build({
    passage: `${o}の　{長|なが}さは　${L}cmです。`, ask: "ぶんに　あう　えを　ひとつ　えらびましょう。",
    choices: [L, L + 1, L - 1].map((x, i) => ({ svg: rulerSvg(x), ok: i === 0 })),
    explain: `${o}の　はしを　0に　あわせて、もう　いっぽうの　はしの　目もりを　よもう。（{絵|え}は　えんぴつの　形で　あらわして　いるよ）`,
    note: "長さの数値と、ものさしの目もりを対応させられるか。",
  });
});
defTemplate("jisho", { id: "k6_shisetsu", lv: 6, word: "みんなの　しせつ", def: "{町|まち}の　{人|ひと}が　だれでも　つかえる　たてものや　ばしょを「みんなの　しせつ」と　よぶ　ことに　します。",
  pos: [it("{本|ほん}を　かりられる　としょかん", "📚", "だれでも　つかえる"), it("あそべる　こうえん", "🛝", "だれでも　つかえる"), it("こまった　ときに　いける　こうばん", "👮", "だれでも　つかえる")],
  neg: [it("ともだちの　いえ", "🏠", "だれでもは　つかえない"), it("じぶんの　へや", "🛏️", "だれでもは　つかえない"), it("お{店|みせ}の　うらの　くら", "🚪", "はたらく　{人|ひと}しか　つかえない")],
  note: "「だれでも使える」という条件で判断できるか。" });
tpl("risu", "k6_1L", 6, 6, () => {
  const pos = sample(["10dL", "1000mL", "5dLと　5dL"], 1 + rand(2)), neg = sample(["100dL", "10mL", "1dL", "100mL"], 4 - pos.length);
  return build({
    passage: "1Lは　1dLの　10こ{分|ぶん}、1mLの　1000こ{分|ぶん}の　かさです。",
    ask: "1Lと　おなじ　かさの　ものを　すべて　えらびましょう。", multi: true,
    choices: [...pos.map((t) => ({ text: t, ok: true })), ...neg.map((t) => ({ text: t, ok: false }))],
    explain: "1L＝10dL＝1000mL。dLが　10こ、mLが　1000こで　1L。", note: "単位の関係（1L=10dL=1000mL）を使って同じ量を選べるか。",
  });
});

// ---------- Lv7：時こく・かけ算・生きもの ----------
tpl("kakari", "k7_shiraseta", 7, 8, (lv) => {
  const [A, B] = sample(kn(lv), 2), t = rand(3);
  const [x, y, yq, c] = pick([["あおむしを　そだてた", "あおむしが　さなぎに　なった", "さなぎに　なった", "あおむし"], ["キャベツを　しらべた", "たまごから　あおむしが　うまれた", "うまれた", "あおむし"], ["さなぎを　かんさつした", "さなぎから　ちょうが　でて　きた", "でて　きた", "ちょう"]]);
  const [ask, ans] = [[`${x}のは（　　）です。`, A], [`しらせを　きいたのは（　　）です。`, B], [`${yq}のは（　　）です。`, c]][t];
  return build({
    passage: `${x}　${A}が、${y}　ことを　${B}に　しらせました。`, ask, choices: opts([A, B, c], ans),
    explain: `しらせたのは　${A}、しらされたのは　${B}。「${y}」の　ぶんの　しゅごは　${c}。`,
    note: "「〜したAが、〜ことをBに知らせた」の中の、それぞれの動作の主を区別できるか。",
  });
});
tpl("shoou", "k7_sono", 7, 8, () => {
  const [e1, e2, k1, k2] = pick([["あおむしが　さなぎに　なりました", "ちょうが　でて　きました", "あおむしが　さなぎに　なった　{日|ひ}", "ちょうが　でて　きた　{日|ひ}"], ["{葉|は}の　うらに　たまごが　うみつけられました", "あおむしが　うまれました", "たまごが　うみつけられた　{日|ひ}", "あおむしが　うまれた　{日|ひ}"], ["あおむしが　うまれました", "あおむしの　からだが　2ばいの　{長|なが}さに　なりました", "あおむしが　うまれた　{日|ひ}", "からだが　2ばいに　なった　{日|ひ}"]]);
  const d = pick([3, 5, 7, 10, 12]);
  return build({
    passage: `${e1}。その　${d}{日|か}{後|ご}、${e2}。`,
    ask: "「その」は　{何|なに}を　さして　いますか。", choices: opts([k1, k2, `${d}{日|か}`], k1),
    explain: `「その」は　まえの　ぶんの　できごと（${k1}）。そこから　${d}{日|か}　かぞえる。`,
    note: "時を表す「その〜後」の起点を、前の文のできごとから特定できるか。",
  });
});
tpl("dougi", "k7_bai", 7, 8, () => {
  const a = 2 + rand(4), b = 2 + rand(3), t = rand(3);
  const B = [`あおむしの　{長|なが}さは　${a}cmの　${b}つ{分|ぶん}です。`, `あおむしの　{長|なが}さは　${a}cmより　${b}cm　{長|なが}いです。`, `あおむしの　{長|なが}さは　${b}cmの　${a + 1}ばいです。`][t];
  return build({
    passage: `あおむしの　{長|なが}さは　${a}cmの　${b}ばいです。`, passage2: B, ask: SAME_ASK, choices: SAMEDIFF(t === 0), fixed: true,
    explain: `「${a}cmの　${b}ばい」は　${a}cmの　${b}つ{分|ぶん}（${a * b}cm）。「${b}cm　{長|なが}い」とは　ちがう。`,
    note: "「〜ばい」と「〜つ分」を同じと判断し、「〜長い」と区別できるか。",
  });
});
tpl("suiron", "k7_jikan", 7, 8, (lv) => {
  const N = pick(kn(lv)), h = 2 + rand(3), m = pick([10, 20, 30]);
  const [stmt, ans, ex] = pick([[`${N}が　{家|いえ}に　ついたのは　${h}{時|じ}${m}{分|ぷん}です。`, "ただしい", `${h}{時|じ}の　${m}{分|ぷん}{後|ご}は　${h}{時|じ}${m}{分|ぷん}。`], [`${N}が　{家|いえ}に　ついたのは　${h - 1}{時|じ}${60 - m}{分|ぷん}です。`, "まちがい", `それは　${m}{分|ぷん}{前|まえ}。`], [`${N}は　{家|いえ}に　ついて　すぐ　あそびました。`, "わからない", "ついた　あとの　ことは　かいて　いない。"]]);
  return build({ passage: `${N}は　${h}{時|じ}に　{学校|がっこう}を　でて、${m}{分|ぷん}{後|ご}に　{家|いえ}に　つきました。`, ask: TF_ASK(stmt), choices: tfChoices(ans), fixed: true, explain: ex, note: "「〜分後」から時刻を求め、書かれていないことは判断できないとわかるか。" });
});
const FUN = { 10: "ぷん", 15: "ふん", 20: "ぷん", 30: "ぷん", 40: "ぷん", 45: "ふん", 50: "ぷん" };
tpl("image", "k7_tokei", 7, 7, () => {
  const h = 1 + rand(11), m = pick([10, 15, 20, 30, 40, 45, 50]);
  const cs = [[h, m], [h % 12 + 1, m], [h, (m + 30) % 60], [m / 5, (h * 5) % 60]];
  const uniq = cs.filter((x, i) => cs.findIndex((y) => y[0] % 12 === x[0] % 12 && y[1] === x[1]) === i);
  return build({
    passage: `いまの　{時|じ}こくは　${h}{時|じ}${m}{分|${FUN[m]}}です。`, ask: "ぶんに　あう　とけいを　ひとつ　えらびましょう。",
    choices: uniq.map(([hh, mm], i) => ({ svg: clockSvg(hh, mm), ok: i === 0 })),
    explain: "みじかい　はり（{赤|あか}）で「{何時|なんじ}」、{長|なが}い　はり（{青|あお}）で「{何分|なんぷん}」を　よもう。",
    note: "時刻を、短い針と長い針の位置に置きかえられるか（針の取りちがえがひっかけ）。",
  });
});
defTemplate("jisho", { id: "k7_sanagi", lv: 7, word: "さなぎ", def: "あおむしが　ちょうに　なる　{前|まえ}の、ほとんど　うごかずに　じっと　して　いる　ときを「さなぎ」と　いいます。",
  pos: [it("{葉|は}の　うらで、からだを　{糸|いと}で　とめて　じっと　して　いる。", "🟫", "ちょうに　なる　{前|まえ}で　うごかない"), it("ちょうが　でて　くる　{前|まえ}の、かたい　からに　つつまれた　すがた。", "🟫", "ちょうに　なる　{前|まえ}で　うごかない"), it("えだに　くっついて、{何日|なんにち}も　うごかない　ちゃいろの　すがた。", "🟫", "ちょうに　なる　{前|まえ}で　うごかない")],
  neg: [it("キャベツの　{葉|は}を　もりもり　たべて　いる。", "🐛", "うごいて　たべて　いる（あおむし）"), it("{花|はな}の　みつを　すって　いる。", "🦋", "もう　ちょうに　なって　いる"), it("{葉|は}の　うらに　ついて　いる　ちいさな　まるい　つぶ。", "⚪", "たまご（あおむしに　なる　{前|まえ}）"), it("{葉|は}の　うえを　ゆっくり　あるいて　いる。", "🐛", "うごいて　いる（あおむし）"), it("はねを　ひろげて　とんで　いる。", "🦋", "もう　ちょうに　なって　いる")],
  note: "成長の順番（たまご→あおむし→さなぎ→ちょう）の中で、定義に合う時期を選べるか。" });
tpl("risu", "k7_bai", 7, 7, () => {
  const np = 1 + rand(2), seen = new Set(), ch = [];
  while (ch.filter((c) => c.ok).length < np) { const a = 2 + rand(4), b = 2 + rand(4); const k = `${a}の　${b}ばいは　${a * b}`; if (!seen.has(k)) { seen.add(k); ch.push({ text: k, ok: true }); } }
  while (ch.length < 4) { const a = 2 + rand(4), b = 2 + rand(4); const k = `${a}の　${b}ばいは　${a + b}`; if (a * b !== a + b && !seen.has(k)) { seen.add(k); ch.push({ text: k, ok: false }); } }
  return build({
    passage: "「Aの　3ばい」は、Aを　3つ　あわせた　{数|かず}です。",
    ask: "ただしい　ものを　すべて　えらびましょう。", multi: true, choices: ch,
    explain: "「〜ばい」は　かけ{算|ざん}。たし{算|ざん}と　まちがえないように　しよう。", note: "定義（〜ばい＝その数をいくつ分あわせる）に従って正誤を判断できるか。",
  });
});

// ---------- Lv8：三角形・四角形・分数・せいちょう（係り受け・推論・図・理数は 前の Lv8 の 型を のこす） ----------
tpl("shoou", "k8_sono", 8, 9, () => {
  const [obj, face, shape] = pick([["ティッシュの　はこ", "いちばん　{大|おお}きい　{面|めん}", "{長方形|ちょうほうけい}"], ["さいころ", "ひとつの　{面|めん}", "{正方形|せいほうけい}"], ["つつの　かたちの　かん", "そこの　{面|めん}", "まる"], ["キャラメルの　はこ", "いちばん　{小|ちい}さい　{面|めん}", "{正方形|せいほうけい}"], ["さんかくの　つみき", "よこの　{面|めん}", "{三角形|さんかくけい}"], ["ノート", "おもての　{面|めん}", "{長方形|ちょうほうけい}"]]);
  return build({
    passage: `${obj}の　${face}を　かみに　うつしとりました。その　{形|かたち}は　${shape}でした。`,
    ask: "「その　{形|かたち}」は　{何|なに}の　{形|かたち}ですか。", choices: opts([`${obj}の　${face}を　うつした　{形|かたち}`, `${obj}　ぜんたいの　{形|かたち}`, "かみの　{形|かたち}"], `${obj}の　${face}を　うつした　{形|かたち}`),
    explain: "「その　{形|かたち}」は、まえの　ぶんで　うつしとった　{面|めん}の　{形|かたち}。",
    note: "「その＋名詞」が、前の文の動作の結果（写しとった形）を指すことを読み取れるか。",
  });
});
defTemplate("jisho", { id: "k8_seichou", lv: 8, word: "せいちょう", def: "{体|からだ}が　{大|おお}きく　なったり、できる　ことが　ふえたり　する　ことを「せいちょう」と　いいます。",
  pos: [it("せが　5cm　のびた。", "📏", "{体|からだ}が　{大|おお}きく　なった"), it("ひとりで　ボタンが　とめられるように　なった。", "👕", "できる　ことが　ふえた"), it("さかあがりが　できるように　なった。", "🤸", "できる　ことが　ふえた")],
  neg: [it("あたらしい　くつを　かって　もらった。", "👟", "{体|からだ}や　できる　ことは　かわって　いない"), it("きのう　ころんで　けがを　した。", "🩹", "{大|おお}きく　なったのでも　できる　ことが　ふえたのでも　ない"), it("{夏休|なつやす}みに　うみへ　いった。", "🏖️", "{体|からだ}や　できる　ことは　かわって　いない")],
  note: "定義の2つ（体が大きくなる・できることが増える）のどちらかに当てはまるかを判断できるか。" });

// ---------- レベルの 説明（questions.js の LEVELS を 上書き） ----------
{
  const D = {
    1: ["ねんちょう", "かず（いくつ・おなじ かず）／がっこう たんけん／だけ・うえ した なか そと"],
    2: ["ねんちょう", "いくつと いくつ・なんばんめ／あさがお／ぜんぶ・みぎ ひだり"],
    3: ["ねんちょう", "たしざん（あわせて）・ひきざん（のこり・ちがい）／いきもの／みんな・ひとつも〜ない"],
    4: ["ねんちょう〜しょう1", "とけい・かたち・ながさくらべ／きせつ／〜より・いちばん・いがい"],
    5: ["しょうがく1ねん", "ひっ算（くり上がり）・10が いくつ／やさいを そだてる／〜ずつ・だから"],
    6: ["しょうがく1ねん", "長さ（cm・mm）・かさ（L・dL）／町たんけん／〜たら・〜や〜など"],
    7: ["しょうがく1〜2ねん", "時こく（〜分後・〜分前）・かけ算（〜こ分・〜ばい）／あおむし→さなぎ→ちょう／しか〜ない"],
    8: ["しょうがく2ねん", "三角形・四角形・はこの形・分数（2分の1・4分の1）／せいちょう／〜させる・〜すると・〜まで"],
  };
  LEVELS.forEach((L) => { if (D[L.lv]) { L.grade = D[L.lv][0]; L.desc = D[L.lv][1]; } });
}
