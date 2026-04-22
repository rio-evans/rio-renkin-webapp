const KEY = "rio-renkin-static-webapp-v1";
const state = {
  startDate: localStorage.getItem(KEY + ":startDate") || new Date().toISOString().slice(0,10),
  year: 1,
  month: 4,
  money: 125760,
  debtMax: 1070246,
  debtHp: 1070246,
  happiness: 78,
  stress: 45,
  trust: 62,
  dark: 38,
  logs: [],
  stories: [],
  prologueIndex: 0
};

const prologue = [
  { speaker:"ミリア", text:"「リオ、起きて。こんなところで寝ていたら、また体を壊すよ」——最初に聞こえたのは、知らないはずなのに懐かしい声だった。" },
  { speaker:"ナレーション", text:"彼女の名はミリア・エヴァンス。リオの妻だという。だが、胸の奥には、現実世界の借入や将来不安の記憶が残っていた。" },
  { speaker:"リオ", text:"「俺は……リオだ。でも、それだけじゃない。数字を見て、返済を考えて、将来に怯えていた気がする」" },
  { speaker:"ナレーション", text:"死因を思い出そうとした瞬間、こめかみを針で刺されるような痛みが走った。スマホ通知音、夜の街の光、支払期日の赤文字が一瞬だけ浮かんで消えた。" },
  { speaker:"システム", text:"初期職業：借金農民。装備：古びた手帳、返済の木剣、コインの護符。メインクエスト：借金ボスの正体を記録せよ。" },
  { speaker:"リオ", text:"「金持ちになりたいだけじゃない。好きなものを好きな時に買いたい。ミリアの願いを叶えたい。……この借用書の山から逃げない」" }
];

function clamp(v){ return Math.max(0, Math.min(100, Math.round(v))); }
function yen(v){ return Math.round(v).toLocaleString("ja-JP") + "G"; }
function daysSinceStart(){
  const start = new Date(state.startDate + "T00:00:00");
  const today = new Date();
  return Math.max(1, Math.floor((today - start) / 86400000) + 1);
}
function chapter(){
  const d = daysSinceStart();
  if(d <= 7) return "第1章：借金農民、現実を見る";
  if(d <= 30) return "第2章：王国勤めと返済斬り";
  if(d <= 90) return "第3章：生活防衛資金の城壁";
  return "第4章：自由賢者への遠征";
}
function debtProgress(){ return clamp((1 - state.debtHp / state.debtMax) * 100); }
function miriaLevel(){
  if(state.dark >= 80 || state.stress >= 85) return "Lv6 完全ボロボロ";
  if(state.dark >= 68 || state.stress >= 72) return "Lv5 崩壊直前";
  if(state.dark >= 55 || state.stress >= 62) return "Lv4 限界";
  if(state.dark >= 44 || state.stress >= 52) return "Lv3 生活圧迫";
  if(state.stress >= 40) return "Lv2 慢性疲労";
  return "Lv1 軽い疲労";
}
function setText(id, value){ const el = document.getElementById(id); if(el) el.textContent = value; }
function setBar(id, value){ const el = document.getElementById(id); if(el) el.style.width = clamp(value) + "%"; }

function render(){
  const dp = debtProgress();
  setText("dayCount", daysSinceStart() + "日目");
  setText("ym", state.year + " / " + state.month);
  setText("money", yen(state.money));
  setText("debtPct", dp + "%");
  setText("miriaState", miriaLevel());
  setText("darkPctTop", state.dark);
  setText("chapterBadge", chapter());

  setBar("barDebt", dp); setText("txtDebt", dp);
  setBar("barHappy", state.happiness); setText("txtHappy", state.happiness);
  setBar("barStress", state.stress); setText("txtStress", state.stress);
  setBar("barTrust", state.trust); setText("txtTrust", state.trust);
  setBar("barDark", state.dark); setText("txtDark", state.dark);

  setText("battleClass", dp >= 20 ? "返済農夫" : "借金農民");
  setText("battleMoney", yen(state.money));
  setBar("battleStressBar", state.stress); setText("battleStressTxt", state.stress);
  setBar("battleDarkBar", state.dark); setText("battleDarkTxt", state.dark);
  setText("bossHp", yen(state.debtHp));
  setBar("bossBar", (state.debtHp / state.debtMax) * 100);
  setText("damagePop", dp + "%");

  setText("miriaStateBig", miriaLevel());
  setBar("miriaHappy", state.happiness); setText("miriaHappyTxt", state.happiness);
  setBar("miriaStress", state.stress); setText("miriaStressTxt", state.stress);
  setBar("miriaDark", state.dark); setText("miriaDarkTxt", state.dark);

  const battleLog = document.getElementById("battleLog");
  if(battleLog) battleLog.innerHTML = state.logs.length ? state.logs.slice(0,6).map(x => `<div class="timelineItem">${escapeHtml(x)}</div>`).join("") : `<div class="timelineItem">ログはまだありません。</div>`;

  const storyTimeline = document.getElementById("storyTimeline");
  if(storyTimeline) storyTimeline.innerHTML = state.stories.length ? state.stories.slice(0,8).map(x => `<div class="timelineItem"><b>${escapeHtml(x.title)}</b><div>${escapeHtml(x.body)}</div><div class="note">現実ログ：${escapeHtml(x.raw)}</div></div>`).join("") : `<div class="timelineItem">まだ履歴はありません。</div>`;

  renderPrologue();
}
function escapeHtml(str){ return String(str).replace(/[&<>"']/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[s])); }
function showScreen(id){
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  const screen = document.getElementById(id);
  if(screen) screen.classList.add("active");
  document.querySelectorAll(".nav button").forEach(btn => btn.classList.toggle("active", btn.dataset.screen === id));
}
function saveGame(){
  localStorage.setItem(KEY, JSON.stringify(state));
  localStorage.setItem(KEY + ":startDate", state.startDate);
  alert("保存しました");
}
function loadGame(){
  const raw = localStorage.getItem(KEY);
  if(!raw){ alert("保存データがありません"); return; }
  try{ Object.assign(state, JSON.parse(raw)); render(); alert("読み込みました"); }catch(e){ alert("読み込みに失敗しました"); }
}
function resetGame(){
  if(!confirm("初期化しますか？")) return;
  localStorage.removeItem(KEY);
  localStorage.removeItem(KEY + ":startDate");
  location.reload();
}
function renderPrologue(){
  const p = prologue[state.prologueIndex] || prologue[0];
  setText("pSpeaker", p.speaker);
  setText("pText", p.text);
  setText("pIndex", (state.prologueIndex + 1) + " / " + prologue.length);
}
function addStory(){
  const cat = document.getElementById("realCat").value;
  const txt = document.getElementById("realText").value.trim();
  if(!txt){ alert("現実ログを入力してください"); return; }

  let title = `Day ${daysSinceStart()}：現実クエスト`;
  let body = `現実で「${txt}」が起きた。リオは今日も、現実世界の一歩を異世界の魔法へ変えた。`;

  if(cat === "返済"){ title=`Day ${daysSinceStart()}：返済斬り`; body=`現実で「${txt}」を行った。リオは借金ボスへ確かな一撃を入れた。`; state.trust += 2; state.dark = Math.max(0, state.dark - 2); }
  if(cat === "支出記録"){ title=`Day ${daysSinceStart()}：帳簿農民の記録`; body=`現実で「${txt}」を記録した。見えない敵に名前を与えたことで、不安の霧が少し晴れた。`; state.stress = Math.max(0, state.stress - 2); }
  if(cat === "副業"){ title=`Day ${daysSinceStart()}：副業ギルドの依頼`; body=`現実で「${txt}」に取り組んだ。リオは王国の外でも価値を生む武器を鍛え始めた。`; state.trust += 1; }
  if(cat === "投資"){ title=`Day ${daysSinceStart()}：投資ギルドの種まき`; body=`現実で「${txt}」を行った。リオは未来へ種を蒔く選択をした。`; }
  if(cat === "家族"){ title=`Day ${daysSinceStart()}：拠点の灯火`; body=`現実で「${txt}」が起きた。これは浪費ではなく、守りたい拠点を豊かにするクエストだった。`; state.happiness = Math.min(100, state.happiness + 4); state.dark = Math.max(0, state.dark - 2); }
  if(cat === "誘惑"){ title=`Day ${daysSinceStart()}：虚飾の夜街`; body=`現実で「${txt}」という誘惑が現れた。リオは欲望を扱うべき魔力として見つめ直した。`; state.dark = Math.min(100, state.dark + 6); state.stress = Math.min(100, state.stress + 3); }
  if(cat === "闇落ち"){ title=`Day ${daysSinceStart()}：欠乏感の影`; body=`現実で「${txt}」が起きた。欠乏感の魔王が囁いたが、物語はまだ終わっていない。`; state.dark = Math.min(100, state.dark + 10); state.stress = Math.min(100, state.stress + 8); }
  if(cat === "復帰"){ title=`Day ${daysSinceStart()}：帰還クエスト`; body=`現実で「${txt}」を行った。リオは闇の道から戻り、小さな復帰クエストで再び歩き出した。`; state.dark = Math.max(0, state.dark - 10); state.stress = Math.max(0, state.stress - 6); state.happiness = Math.min(100, state.happiness + 3); }
  if(cat === "仕事"){ title=`Day ${daysSinceStart()}：王国勤めの経験値`; body=`現実で「${txt}」に取り組んだ。会社員としての経験値も、自由を買うための魔力になる。`; state.trust = Math.min(100, state.trust + 2); }
  if(cat === "配信"){ title=`Day ${daysSinceStart()}：配信ギルド活動`; body=`現実で「${txt}」を行った。リオの物語が、誰かの灯火になる可能性が少し広がった。`; }

  const story = { title, body, raw: txt };
  state.stories.unshift(story);
  state.logs.unshift(`${cat}：${txt}`);
  setText("storyTitle", title);
  setText("storyBody", body);
  setText("storyRaw", txt);
  document.getElementById("realText").value = "";
  render();
}
function attack(amount){
  if(state.money < amount){ alert("所持金が足りません"); return; }
  state.money -= amount;
  state.debtHp = Math.max(0, state.debtHp - amount);
  state.dark = Math.max(0, state.dark - 1);
  state.logs.unshift(`返済斬り：${yen(amount)}ダメージ`);
  const boss = document.getElementById("bossPanel");
  if(boss){ boss.classList.add("shake"); setTimeout(() => boss.classList.remove("shake"), 360); }
  render();
}
function recklessTrade(){
  state.stress = Math.min(100, state.stress + 10);
  state.dark = Math.min(100, state.dark + 14);
  state.logs.unshift("無茶な一撃：取り返そうとして闇落ち度が上がった");
  render();
}
function headacheFx(){
  const screen = document.getElementById("prologue");
  if(screen){ screen.classList.add("flash","shake"); setTimeout(() => screen.classList.remove("flash","shake"), 420); }
}

document.querySelectorAll("[data-screen]").forEach(btn => btn.addEventListener("click", () => showScreen(btn.dataset.screen)));
document.querySelectorAll("[data-go]").forEach(btn => btn.addEventListener("click", () => showScreen(btn.dataset.go)));
document.querySelectorAll("[data-attack]").forEach(btn => btn.addEventListener("click", () => attack(Number(btn.dataset.attack))));
document.getElementById("saveBtn").addEventListener("click", saveGame);
document.getElementById("loadBtn").addEventListener("click", loadGame);
document.getElementById("resetBtn").addEventListener("click", resetGame);
document.getElementById("prevPrologue").addEventListener("click", () => { state.prologueIndex = Math.max(0, state.prologueIndex - 1); renderPrologue(); });
document.getElementById("nextPrologue").addEventListener("click", () => { state.prologueIndex = Math.min(prologue.length - 1, state.prologueIndex + 1); renderPrologue(); });
document.getElementById("headacheBtn").addEventListener("click", headacheFx);
document.getElementById("addStoryBtn").addEventListener("click", addStory);
document.getElementById("recklessBtn").addEventListener("click", recklessTrade);

render();
