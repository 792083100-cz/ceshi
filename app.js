const PEOPLE = [
  { name: "林小满", short: "满", cls: "avatar-you" },
  { name: "周屿", short: "屿", cls: "avatar-one" },
  { name: "陈可", short: "可", cls: "avatar-two" }
];
const EXPENSE_CATEGORIES = ["日用品", "水电燃气", "房屋账单", "其他"];
const RULE_CATEGORIES = ["费用与账单", "公共空间", "作息与访客", "其他"];
const DAYS = ["今天", "周一", "周二", "周三", "周四", "周五", "周六", "周日"];
const seed = {
  expenses: [
    { id: 1, title: "客厅清洁用品", category: "日用品", amount: 86, payer: 0, date: "12月23日", settled: true },
    { id: 2, title: "12 月电费", category: "水电燃气", amount: 214.6, payer: 1, date: "12月21日", settled: false },
    { id: 3, title: "厨房纸巾补货", category: "日用品", amount: 42, payer: 2, date: "12月19日", settled: true },
    { id: 4, title: "宽带月费", category: "房屋账单", amount: 120, payer: 0, date: "12月15日", settled: false }
  ],
  chores: [
    { id: 1, title: "清理厨房台面", area: "厨房 · 擦拭台面与灶台", person: 0, day: "今天", icon: "broom", done: false },
    { id: 2, title: "回收垃圾与纸箱", area: "公共区 · 分类后带下楼", person: 1, day: "今天", icon: "recycle", done: true },
    { id: 3, title: "给绿植浇水", area: "客厅 · 窗边两盆", person: 2, day: "今天", icon: "leaf", done: false },
    { id: 4, title: "卫生间简单清洁", area: "卫生间 · 镜面与洗手池", person: 0, day: "周四", icon: "sparkle", done: false }
  ],
  items: [
    { id: 1, name: "洗手液", place: "卫生间 · 公共", qty: 1, unit: "瓶", threshold: 2, icon: "soap", tone: "green" },
    { id: 2, name: "厨房纸", place: "厨房 · 橱柜下层", qty: 3, unit: "卷", threshold: 2, icon: "paper", tone: "" },
    { id: 3, name: "垃圾袋", place: "阳台 · 收纳柜", qty: 1, unit: "卷", threshold: 2, icon: "bag", tone: "blue" },
    { id: 4, name: "洗碗海绵", place: "厨房 · 水槽旁", qty: 2, unit: "块", threshold: 1, icon: "sponge", tone: "" },
    { id: 5, name: "洗衣液", place: "洗衣区 · 洗衣机旁", qty: 1, unit: "瓶", threshold: 1, icon: "soap", tone: "blue" },
    { id: 6, name: "除菌喷雾", place: "卫生间 · 镜柜", qty: 2, unit: "瓶", threshold: 1, icon: "spray", tone: "green" }
  ],
  rules: [
    { id: 1, category: "费用与账单", icon: "wallet", title: "公共费用当日登记", description: "水电、网费和公共采购，付款后当天记在合拍里。", people: [0, 1, 2] },
    { id: 2, category: "费用与账单", icon: "wallet", title: "每月 5 日前完成结算", description: "上月账单统一核对，转账备注写清费用月份。", people: [0, 1, 2] },
    { id: 3, category: "公共空间", icon: "home", title: "厨房用完随手归位", description: "台面不留隔夜餐具，冰箱食物贴上姓名和日期。", people: [0, 1, 2] },
    { id: 4, category: "公共空间", icon: "home", title: "晚上十点后轻声活动", description: "注意音量，临时带朋友回家提前在群里说一声。", people: [0, 1] }
  ]
};

let state = loadState();
let currentPage = "home";
let activeFilter = "全部";
let toastTimer;
let selectedRecord = null;
let storageUnavailable = false;

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem("hepai-state-v1"));
    if (!saved) return structuredClone(seed);
    const loaded = { ...structuredClone(seed), ...saved };
    loaded.items = loaded.items.map(item => ({ ...item, icon: item.icon || iconForItem(item) }));
    loaded.chores = loaded.chores.map(chore => ({ ...chore, icon: choreIcon(chore) }));
    loaded.rules = loaded.rules.map(rule => ({ ...rule, people: Array.isArray(rule.people) ? rule.people : [] }));
    return loaded;
  } catch {
    return structuredClone(seed);
  }
}
function save() {
  try { localStorage.setItem("hepai-state-v1", JSON.stringify(state)); }
  catch { storageUnavailable = true; }
}
function money(value) {
  const number = Number(value) || 0;
  return number.toLocaleString("zh-CN", { minimumFractionDigits: number % 1 ? 2 : 0, maximumFractionDigits: 2 });
}
function iconSvg(name, extra = "") {
  return `<svg class="line-icon ${extra}" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${name}" /></svg>`;
}
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
}
function iconForItem(item) {
  return item.icon || ({ "洗手液": "soap", "厨房纸": "paper", "垃圾袋": "bag", "洗碗海绵": "sponge", "洗衣液": "soap", "除菌喷雾": "spray" }[item.name] || "box");
}
function choreIcon(chore) {
  if (["broom", "recycle", "leaf", "sparkle"].includes(chore.icon)) return chore.icon;
  if (chore.title?.includes("垃圾")) return "recycle";
  if (chore.title?.includes("绿植")) return "leaf";
  return "broom";
}
function ruleIcon(category) { return category === "费用与账单" ? "wallet" : "home"; }
function avatar(index) {
  const person = PEOPLE[index] || PEOPLE[0];
  return `<span class="avatar ${person.cls}">${person.short}</span>`;
}
function memberName(index) { return PEOPLE[index]?.name || PEOPLE[0].name; }
function pageTitle(page) {
  return ({ home: "今日总览", expenses: "费用 AA", chores: "清洁值日", inventory: "公共物品", rules: "室友公约" })[page];
}
function dateString() {
  const date = new Date();
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日 · ${["周日", "周一", "周二", "周三", "周四", "周五", "周六"][date.getDay()]}`;
}
function weekDays() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    return { weekday: ["一", "二", "三", "四", "五", "六", "日"][index], date: date.getDate(), today: date.getTime() === today.getTime() };
  });
}
function pageHead(_eyebrow, title, description, action = "") {
  return `<div class="page-heading"><div><h1>${title}</h1>${description ? `<p>${description}</p>` : ""}</div>${action ? `<div class="heading-actions">${action}</div>` : ""}</div>`;
}
function button(label, action, icon = "plus") {
  return `<button class="button button-primary" data-action="${action}">${label}<span>${iconSvg(icon, "button-icon")}</span></button>`;
}
function render() {
  document.querySelector("#crumbLabel").textContent = pageTitle(currentPage);
  document.querySelector("#todayDate").textContent = dateString();
  document.querySelectorAll(".nav-item").forEach(item => item.classList.toggle("active", item.dataset.page === currentPage));
  document.querySelector("#pageContent").innerHTML = `<div class="page-enter">${({ home: renderHome, expenses: renderExpenses, chores: renderChores, inventory: renderInventory, rules: renderRules })[currentPage]()}</div>`;
  bindPageActions();
  document.querySelector("#expenseNavBadge").textContent = state.expenses.filter(expense => !expense.settled).length;
  document.querySelector(".nav-item[data-page='inventory'] .nav-dot").hidden = !state.items.some(item => item.qty <= item.threshold);
}

function renderHome() {
  const now = new Date();
  const weekday = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"][now.getDay()];
  const total = state.expenses.reduce((sum, expense) => sum + Number(expense.amount), 0);
  const pending = state.expenses.filter(expense => !expense.settled).reduce((sum, expense) => sum + Number(expense.amount), 0) / 3;
  const low = state.items.filter(item => item.qty <= item.threshold).length;
  const todayTasks = state.chores.filter(chore => chore.day === "今天");
  const done = todayTasks.filter(chore => chore.done).length;
  const nextTask = todayTasks.find(chore => !chore.done);
  return `${pageHead("", "早上好，小满", "")}
    <section class="welcome-banner"><div class="welcome-copy"><h2>把合租，过成合拍的日常。</h2><p>公共账单、值日和补货都安排好了。</p></div></section>
    <section class="summary-grid">
      <article class="summary-card primary-stat" data-nav="expenses"><div class="stat-top"><span>本月公共支出</span><span class="stat-icon">${iconSvg("chart")}</span></div><div class="stat-value">¥ ${money(total)}</div><div class="stat-note"><em>较上月 ↓ 8.4%</em></div></article>
      <article class="summary-card" data-nav="expenses"><div class="stat-top"><span>待结算总额</span><span class="stat-icon">${iconSvg("clock")}</span></div><div class="stat-value">¥ ${money(pending)}</div><div class="stat-note">每人平均待付</div></article>
      <article class="summary-card" data-nav="chores"><div class="stat-top"><span>今日值日</span><span class="stat-icon">${iconSvg("checklist")}</span></div><div class="stat-value">${done} <small>/ ${todayTasks.length} 项完成</small></div></article>
      <article class="summary-card" data-nav="inventory"><div class="stat-top"><span>物品补货提醒</span><span class="stat-icon">${iconSvg("box")}</span></div><div class="stat-value">${String(low).padStart(2, "0")} <small>件需要补货</small></div></article>
    </section>
    <section class="dashboard-grid">
      <article class="panel"><div class="panel-head"><h3>费用小结</h3><button class="text-link" data-nav="expenses">全部账单 ${iconSvg("arrow-up-right", "text-icon")}</button></div>
        <div class="balance-row"><span class="balance-icon">${iconSvg("wallet")}</span><div class="balance-copy"><b>还有 ¥ ${money(pending)} 待室友结算</b></div><button class="balance-amount" data-nav="expenses">查看 ${iconSvg("arrow-right")}</button></div>
      </article>
      <article class="panel"><div class="panel-head"><h3>今日值日</h3><button class="text-link" data-nav="chores">值日排班 ${iconSvg("arrow-up-right", "text-icon")}</button></div>
        <div class="chore-today"><div class="chore-day"><b>${now.getDate()}</b><small>${weekday}</small></div><div class="chore-details"><b>${nextTask ? escapeHTML(nextTask.title) : "今天已完成"}</b><small>${nextTask ? escapeHTML(nextTask.area) : "公共空间都已整理好"}</small></div><div class="chore-person">${nextTask ? `${avatar(nextTask.person)}${memberName(nextTask.person).slice(0, 1)}` : iconSvg("circle-check")}</div></div>
        <div class="chore-progress"><div class="progress-copy"><span>今日进度</span><b>${done} / ${todayTasks.length}</b></div><div class="progress-track"><span style="width:${todayTasks.length ? Math.round(done / todayTasks.length * 100) : 100}%"></span></div></div>
      </article>
      <article class="panel"><div class="panel-head"><h3>公共物品</h3><button class="text-link" data-nav="inventory">物品清单 ${iconSvg("arrow-up-right", "text-icon")}</button></div><div class="mini-inventory">${state.items.slice(0, 3).map(itemMini).join("")}</div></article>
      <article class="panel"><div class="panel-head"><h3>我们的小约定</h3><button class="text-link" data-nav="rules">完整公约 ${iconSvg("arrow-up-right", "text-icon")}</button></div><div class="rule-peek">${state.rules.slice(0, 2).map(rule => `<div class="rule-line"><span class="rule-check">${iconSvg("check")}</span><span>${escapeHTML(rule.title)}</span><small>${escapeHTML(rule.category)}</small></div>`).join("")}</div></article>
    </section>`;
}
function itemMini(item) {
  return `<div class="inventory-row"><span class="item-thumb ${item.tone || ""}">${iconSvg(iconForItem(item))}</span><div class="item-main"><b>${escapeHTML(item.name)}</b><small>还剩 ${item.qty} ${escapeHTML(item.unit)} · ${escapeHTML(item.place.split(" · ")[0])}</small></div><span class="stock-label ${item.qty > item.threshold ? "ok" : ""}">${item.qty > item.threshold ? "够用" : "快用完"}</span></div>`;
}

function renderExpenses() {
  const total = state.expenses.reduce((sum, expense) => sum + Number(expense.amount), 0);
  const myPaid = state.expenses.filter(expense => expense.payer === 0).reduce((sum, expense) => sum + Number(expense.amount), 0);
  const myShare = total / 3;
  const myBalance = myPaid - myShare;
  const pending = state.expenses.filter(expense => !expense.settled).reduce((sum, expense) => sum + Number(expense.amount), 0);
  const filtered = state.expenses.filter(expense => activeFilter === "全部" || (activeFilter === "待结算" && !expense.settled) || (activeFilter === "已结清" && expense.settled));
  const balanceNote = myBalance > 0.005 ? `我应收 ¥ ${money(myBalance)}` : myBalance < -0.005 ? `我还需支付 ¥ ${money(-myBalance)}` : "本月已平账";
  return `${pageHead("", "费用 AA", "所有公共账单，三人均摊。", button("记一笔费用", "add-expense"))}
    <section class="expense-summary">
      <article class="expense-total"><small>12 月公共支出</small><strong>¥ ${money(total)}</strong></article>
      <article class="expense-box"><small>我已垫付</small><strong>¥ ${money(myPaid)}</strong><em>${balanceNote}</em></article>
      <article class="expense-box"><small>我的均摊份额</small><strong>¥ ${money(myShare)}</strong><em>三人均摊 · ${state.expenses.length} 笔账单</em></article>
    </section>
    <div class="page-toolbar"><div class="filter-tabs">${["全部", "待结算", "已结清"].map(filter => `<button class="${activeFilter === filter ? "selected" : ""}" data-filter="${filter}">${filter}${filter === "全部" ? ` (${state.expenses.length})` : ""}</button>`).join("")}</div><button class="text-link" data-action="settle">结算说明 ${iconSvg("arrow-up-right", "text-icon")}</button></div>
    <section class="panel expense-list-panel"><div class="panel-head"><h3>本月账单</h3><span class="expense-count">${filtered.length} 笔</span></div>
      <div class="expense-list">${filtered.length ? filtered.map(expense => `<article class="expense-item">
        <span class="expense-item-icon">${iconSvg(expense.category === "水电燃气" ? "plug" : expense.category === "房屋账单" ? "home" : "box")}</span>
        <div class="expense-item-main"><b>${escapeHTML(expense.title)}</b><small>${memberName(expense.payer)} 垫付 · ${escapeHTML(expense.date)}</small></div>
        <div class="expense-item-side"><strong>¥ ${money(Number(expense.amount))}</strong><button class="status ${expense.settled ? "" : "pending"}" data-toggle-settle="${expense.id}"><span>${iconSvg(expense.settled ? "circle-check" : "clock")}</span>${expense.settled ? "已结清" : "待结算"}</button></div>
        <button class="more-button" data-menu-type="expense" data-menu-id="${expense.id}" aria-label="管理${escapeHTML(expense.title)}">${iconSvg("more")}</button>
      </article>`).join("") : `<div class="empty-state">还没有符合条件的账单</div>`}</div>
    </section>
    <section class="panel member-balance-panel" style="margin-top:12px"><div class="panel-head"><h3>室友分摊概览</h3><span class="panel-icon">${iconSvg("users")}</span></div>
      <div class="member-balance">${PEOPLE.map((person, index) => {
        const paid = state.expenses.filter(expense => expense.payer === index).reduce((sum, expense) => sum + Number(expense.amount), 0);
        const share = total / 3;
        const difference = paid - share;
        return `<div class="member-balance-row">${avatar(index)}<div><b>${person.name}</b><small>已付 ¥ ${money(paid)} · 应分 ¥ ${money(share)}</small></div><strong class="${difference >= 0 ? "balance-positive" : "balance-negative"}">${difference >= 0 ? "+" : "−"} ¥ ${money(Math.abs(difference))}</strong></div>`;
      }).join("")}</div>
    </section>`;
}

function renderChores() {
  const week = weekDays();
  const today = state.chores.filter(chore => chore.day === "今天");
  const done = today.filter(chore => chore.done).length;
  return `${pageHead("", "清洁值日", "本周轮值", button("添加任务", "add-chore"))}
    <section class="section-split"><div><article class="panel chore-schedule-panel">
      <div class="panel-head"><h3>本周轮值</h3><button class="button button-soft" data-action="rotate">轮换室友 ${iconSvg("arrow-up-right", "button-icon")}</button></div>
      <div class="chore-week">${week.map((day, index) => `<div class="day-card ${day.today ? "today" : ""}"><small>周${day.weekday}</small><b>${day.date}</b>${index < 5 ? "<i></i>" : ""}</div>`).join("")}</div>
      <div class="chore-list">${state.chores.length ? state.chores.map(chore => `<div class="chore-row ${chore.done ? "done" : ""}">
        <span class="task-icon">${iconSvg(choreIcon(chore))}</span><div class="task-copy"><b>${escapeHTML(chore.title)}</b><small>${escapeHTML(chore.area)} · ${escapeHTML(chore.day)}</small></div>
        <div class="assigned">${avatar(chore.person)}${memberName(chore.person).slice(0, 1)}</div>
        <button class="check-button ${chore.done ? "checked" : ""}" data-chore="${chore.id}" aria-label="${chore.done ? "取消完成" : "标记完成"}">${iconSvg(chore.done ? "check" : "circle-check")}</button>
        <button class="more-button" data-menu-type="chore" data-menu-id="${chore.id}" aria-label="管理${escapeHTML(chore.title)}">${iconSvg("more")}</button>
      </div>`).join("") : `<div class="empty-state">还没有值日任务，添加一项开始排班吧。</div>`}</div>
    </article></div>
    <aside class="chores-side"><article class="rotation-card"><h3>本周轮值小队</h3><div class="rotation-avatars">${PEOPLE.map((_, index) => avatar(index)).join("")}<span>按周循环轮值</span></div></article>
      <article class="panel"><div class="panel-head"><h3>今日进度</h3><span class="panel-icon">${iconSvg("sparkle")}</span></div><div class="stat-value">${done} <small>/ ${today.length} 项完成</small></div><div class="progress-track" style="margin:10px 0 7px"><span style="width:${today.length ? done / today.length * 100 : 100}%"></span></div><div class="stat-note">${today.length - done ? `还有 ${today.length - done} 件小事待完成` : "今天的值日已经完成啦"}</div></article>
      <article class="panel"><div class="panel-head"><h3>轮值怎么安排？</h3></div><div class="schedule-step"><span>01</span><span><b>轮流分配：</b>每周换一位负责公共区域</span></div><div class="schedule-step"><span>02</span><span><b>任务细分：</b>按厨房、卫生间、客厅拆开</span></div><div class="schedule-step"><span>03</span><span><b>完成打卡：</b>做完顺手勾选，室友都看得到</span></div></article>
    </aside></section>`;
}

function renderInventory() {
  const low = state.items.filter(item => item.qty <= item.threshold);
  return `${pageHead("", "公共物品", "库存和补货提醒一目了然。", button("添加物品", "add-item"))}
    ${low.length ? `<div class="inventory-alert"><span class="alert-icon">${iconSvg("alert")}</span><div class="alert-copy"><b>${low.map(item => escapeHTML(item.name)).join("、")}快用完啦</b><small>已加入补货清单。</small></div><span class="alert-count">${low.length} 项提醒</span></div>` : ""}
    <div class="page-toolbar"><div><b class="inventory-count">物品清单</b><span class="inventory-total">${state.items.length} 件</span></div><button class="text-link" data-action="mark-bought">标记已采购 ${iconSvg("arrow-up-right", "text-icon")}</button></div>
    <section class="inventory-grid">${state.items.length ? state.items.map(item => `<article class="inventory-card"><div class="inventory-card-head"><span class="item-thumb ${item.tone || ""}">${iconSvg(iconForItem(item))}</span><button class="more-button" data-menu-type="item" data-menu-id="${item.id}" aria-label="管理${escapeHTML(item.name)}">${iconSvg("more")}</button></div>
      <h4>${escapeHTML(item.name)}</h4><p>${escapeHTML(item.place)}</p><div class="stock-meter ${item.qty <= item.threshold ? "low" : ""}"><span style="width:${Math.max(14, Math.min(100, item.threshold ? item.qty / item.threshold * 48 : 100))}%"></span></div>
      <div class="inventory-card-foot"><small>${item.qty <= item.threshold ? "快用完 · " : "库存 · "}${item.qty} ${escapeHTML(item.unit)}</small><div class="qty-control"><button data-qty="${item.id}" data-step="-1" aria-label="减少">${iconSvg("minus")}</button><b>${item.qty}</b><button data-qty="${item.id}" data-step="1" aria-label="增加">${iconSvg("plus")}</button></div></div>
    </article>`).join("") : `<div class="empty-state">清单还是空的，添加第一件公共物品吧。</div>`}</section>
    <section class="panel purchase-rules"><div class="panel-head"><h3>采购小约定</h3><span class="panel-icon">${iconSvg("file")}</span></div><div class="rule-line"><span class="rule-check">${iconSvg("check")}</span><span>用到最后一份时，在清单里点一下补货提醒</span></div><div class="rule-line"><span class="rule-check">${iconSvg("check")}</span><span>公共物品由当周值日室友顺路采购</span></div></section>`;
}

function renderRules() {
  const categories = [...new Set(state.rules.map(rule => rule.category))];
  return `${pageHead("", "室友公约", "一起商量、共同确认的生活约定。", button("添加公约", "add-rule"))}
    <section class="rules-layout"><article class="panel">${categories.length ? categories.map(category => `<section class="rule-category"><h3><span>${iconSvg(ruleIcon(category))}</span>${category}</h3>
      ${state.rules.filter(rule => rule.category === category).map(rule => {
        const confirmed = rule.people.includes(0);
        return `<div class="agreement-item"><span class="agreement-check">${iconSvg("check")}</span><div class="agreement-copy"><b>${escapeHTML(rule.title)}</b><p>${escapeHTML(rule.description)}</p></div>
          <div class="agreement-meta">${rule.people.map(index => avatar(index)).join("")}<button class="agreement-confirm ${confirmed ? "confirmed" : ""}" data-confirm-rule="${rule.id}" aria-pressed="${confirmed}">${iconSvg(confirmed ? "circle-check" : "check")}${confirmed ? "已确认" : "确认"}</button><button class="more-button" data-menu-type="rule" data-menu-id="${rule.id}" aria-label="管理${escapeHTML(rule.title)}">${iconSvg("more")}</button></div>
        </div>`;
      }).join("")}</section>`).join("") : `<div class="empty-state">还没有室友公约，添加一条共同约定吧。</div>`}</article>
      <aside><article class="house-note"><h3>一个舒服的家，<br/>靠我们一起照顾。</h3><div class="signed-row">${PEOPLE.map((_, index) => avatar(index)).join("")}<span>${state.rules.filter(rule => rule.people.length === PEOPLE.length).length} 条公约已获全员确认</span></div><div class="rules-updated">每个人都可以确认或取消确认</div><button class="invite-action" data-action="invite">邀请室友 <span>${iconSvg("arrow-up-right","text-icon")}</span></button></article>
        <article class="panel rule-tip"><div class="panel-head"><h3>公约小提示</h3><span class="panel-icon">${iconSvg("sparkle")}</span></div><p>遇到分歧时，先说自己的感受，再一起找办法。</p></article>
      </aside>
    </section>`;
}

function bindPageActions() {
  document.querySelectorAll("[data-nav]").forEach(element => {
    element.onclick = () => navigate(element.dataset.nav);
    if (element.classList.contains("summary-card")) {
      element.tabIndex = 0;
      element.setAttribute("role", "link");
      element.onkeydown = event => {
        if (event.key === "Enter" || event.key === " ") { event.preventDefault(); navigate(element.dataset.nav); }
      };
    }
  });
  document.querySelectorAll("[data-filter]").forEach(element => element.onclick = () => { activeFilter = element.dataset.filter; render(); });
  document.querySelectorAll("[data-toggle-settle]").forEach(element => element.onclick = () => {
    const expense = state.expenses.find(item => item.id === Number(element.dataset.toggleSettle));
    if (!expense) return;
    expense.settled = !expense.settled; save(); render(); notify(expense.settled ? "这笔账单已结清" : "已恢复为待结算");
  });
  document.querySelectorAll("[data-chore]").forEach(element => element.onclick = () => {
    const chore = state.chores.find(item => item.id === Number(element.dataset.chore));
    if (!chore) return;
    chore.done = !chore.done; save(); render(); notify(chore.done ? "值日任务已完成" : "已取消完成状态");
  });
  document.querySelectorAll("[data-qty]").forEach(element => element.onclick = () => {
    const item = state.items.find(entry => entry.id === Number(element.dataset.qty));
    if (!item) return;
    item.qty = Math.max(0, item.qty + Number(element.dataset.step)); save(); render(); notify(`${item.name}库存已更新`);
  });
  document.querySelectorAll("[data-menu-type]").forEach(element => element.onclick = () => openRecordMenu(element.dataset.menuType, Number(element.dataset.menuId)));
  document.querySelectorAll("[data-confirm-rule]").forEach(element => element.onclick = () => {
    const rule = state.rules.find(item => item.id === Number(element.dataset.confirmRule));
    if (!rule) return;
    const confirmed = rule.people.includes(0);
    rule.people = confirmed ? rule.people.filter(person => person !== 0) : [...rule.people, 0];
    save(); render(); notify(confirmed ? "已取消公约确认" : "已确认这条公约");
  });
}
function navigate(page) {
  currentPage = page; render();
  document.querySelector(".main-area").scrollTo({ top: 0, behavior: "smooth" });
}
function handleAction(action) {
  if (action === "add-expense") openEntry("expense");
  if (action === "add-chore") openEntry("chore");
  if (action === "add-item") openEntry("item");
  if (action === "add-rule") openEntry("rule");
  if (action === "settle") openSettlement();
  if (action === "invite") inviteRoommates();
  if (action === "rotate") {
    if (!state.chores.length) return notify("还没有值日任务可以轮换");
    state.chores = state.chores.map(chore => ({ ...chore, person: (Number(chore.person) + 1) % PEOPLE.length }));
    save(); render(); notify(`已轮换 ${state.chores.length} 项任务，负责人都顺延一位`);
  }
  if (action === "mark-bought") {
    const low = state.items.filter(item => item.qty <= item.threshold);
    if (!low.length) return notify("当前库存充足，不需要补货");
    low.forEach(item => { item.qty = Math.max(item.threshold + 2, 3); });
    save(); render(); notify(`已更新 ${low.length} 件物品的库存`);
  }
}
function recordsFor(type) { return ({ expense: state.expenses, chore: state.chores, item: state.items, rule: state.rules })[type] || []; }
function recordTitle(type, record) { return type === "item" ? record.name : record.title; }
function recordLabel(type) { return ({ expense: "费用", chore: "值日任务", item: "公共物品", rule: "室友公约" })[type] || "记录"; }
function openRecordMenu(type, id) {
  const record = recordsFor(type).find(item => item.id === id);
  if (!record) return;
  selectedRecord = { type, id };
  document.querySelector("#recordMenuTitle").textContent = recordTitle(type, record);
  document.querySelector("#recordMenu").showModal();
}
function editSelectedRecord() {
  if (!selectedRecord) return;
  const { type, id } = selectedRecord;
  const record = recordsFor(type).find(item => item.id === id);
  if (!record) return;
  document.querySelector("#recordMenu").close();
  openEntry(type, record);
}
function deleteSelectedRecord() {
  if (!selectedRecord) return;
  const { type, id } = selectedRecord;
  const record = recordsFor(type).find(item => item.id === id);
  if (!record || !window.confirm(`确定删除“${recordTitle(type, record)}”吗？`)) return;
  const key = { expense: "expenses", chore: "chores", item: "items", rule: "rules" }[type];
  state[key] = state[key].filter(item => item.id !== id);
  document.querySelector("#recordMenu").close(); selectedRecord = null; save(); render(); notify(`${recordLabel(type)}已删除`);
}
function openSettlement() {
  const pending = state.expenses.filter(expense => !expense.settled);
  const amount = pending.reduce((sum, expense) => sum + Number(expense.amount), 0);
  const content = document.querySelector("#settlementContent");
  content.innerHTML = pending.length
    ? `<div class="settlement-total"><span>待结算账单</span><strong>¥ ${money(amount)}</strong><small>每位室友均摊 ¥ ${money(amount / 3)}</small></div><div class="settlement-list">${pending.map(expense => `<div class="settlement-row"><span>${iconSvg("file")}</span><div><b>${escapeHTML(expense.title)}</b><small>${memberName(expense.payer)} 垫付 · ${escapeHTML(expense.date)}</small></div><strong>¥ ${money(Number(expense.amount))}</strong></div>`).join("")}</div>`
    : `<div class="settlement-empty">${iconSvg("circle-check")}<b>本月账单已全部结清</b></div>`;
  document.querySelector("#settleAll").disabled = !pending.length;
  document.querySelector("#settlementDialog").showModal();
}
async function inviteRoommates() {
  const message = "加入合拍 · 春日里 3 栋共享空间，一起记账、排班和管理公共物品。";
  try { await navigator.clipboard.writeText(message); notify("邀请信息已复制，可以发给室友了"); }
  catch { notify(message); }
}
function completeSettlement() {
  const pending = state.expenses.filter(expense => !expense.settled);
  if (!pending.length) return;
  pending.forEach(expense => { expense.settled = true; });
  document.querySelector("#settlementDialog").close(); save(); render(); notify(`已结清 ${pending.length} 笔账单`);
}

function field(label, name, placeholder = "", type = "text", value = "") {
  const numeric = type === "number" ? `min="${name === "amount" ? "0.01" : "0"}" step="${name === "amount" ? "0.01" : "1"}"` : "";
  return `<div class="field"><label for="${name}">${label}</label><input id="${name}" name="${name}" type="${type}" ${numeric} placeholder="${placeholder}" value="${value}" required /></div>`;
}
function selectField(label, name, options, values = options.map((_, index) => index)) {
  return `<div class="field"><label for="${name}">${label}</label><select id="${name}" name="${name}">${options.map((option, index) => `<option value="${escapeHTML(values[index])}">${escapeHTML(option)}</option>`).join("")}</select></div>`;
}
function openEntry(type, record = null) {
  const config = {
    expense: { title: "记一笔费用", html: `${field("费用名称", "title", "比如：厨房纸巾")}<div class="field-grid">${field("金额（元）", "amount", "0.00", "number")}${selectField("费用类别", "category", EXPENSE_CATEGORIES)}</div>${selectField("谁先垫付？", "payer", PEOPLE.map(person => person.name))}` },
    chore: { title: "添加值日任务", html: `${field("任务名称", "title", "比如：清洁卫生间")}${field("具体内容", "area", "写下区域和事项")}<div class="field-grid">${selectField("安排给谁", "person", PEOPLE.map(person => person.name))}${selectField("哪一天", "day", DAYS, DAYS)}</div>` },
    item: { title: "登记公共物品", html: `${field("物品名称", "title", "比如：洗碗液")}<div class="field-grid">${field("当前库存", "qty", "1", "number")}${field("补货提醒值", "threshold", "2", "number")}</div><div class="field-grid">${field("计量单位", "unit", "瓶 / 卷 / 个")}${field("放置位置", "place", "比如：厨房 · 水槽旁")}</div>` },
    rule: { title: "添加一条公约", html: `${field("公约内容", "title", "比如：晚上十点后轻声活动")}<div class="field"><label for="description">补充说明</label><textarea id="description" name="description" placeholder="写下大家约定怎么做"></textarea></div>${selectField("所属类别", "category", RULE_CATEGORIES)}` }
  }[type];
  if (!config) return;
  const form = document.querySelector("#entryForm");
  form.dataset.type = type;
  form.dataset.editId = record ? String(record.id) : "";
  document.querySelector("#dialogEyebrow").textContent = record ? `编辑${recordLabel(type)}` : "新记录";
  document.querySelector("#dialogTitle").textContent = record ? `编辑${recordLabel(type)}` : config.title;
  document.querySelector("#saveEntry").innerHTML = record ? `保存修改 <span>${iconSvg("check", "button-icon")}</span>` : `保存记录 <span>${iconSvg("arrow-up-right", "button-icon")}</span>`;
  document.querySelector("#dialogFields").innerHTML = config.html;
  if (record) {
    const values = {
      title: type === "item" ? record.name : record.title,
      amount: record.amount,
      category: type === "expense" ? EXPENSE_CATEGORIES.indexOf(record.category) : type === "rule" ? RULE_CATEGORIES.indexOf(record.category) : undefined,
      payer: record.payer, area: record.area, person: record.person, day: record.day,
      qty: record.qty, threshold: record.threshold, unit: record.unit, place: record.place, description: record.description
    };
    for (const [name, value] of Object.entries(values)) {
      const input = form.elements.namedItem(name);
      if (input && value !== undefined && value !== null) input.value = String(value);
    }
  }
  document.querySelector("#entryDialog").showModal();
  form.elements.namedItem("title")?.focus();
}
function saveEntry(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const data = Object.fromEntries(new FormData(form).entries());
  const type = form.dataset.type;
  const editId = Number(form.dataset.editId) || 0;
  const existing = editId ? recordsFor(type).find(record => record.id === editId) : null;
  if (type === "expense") {
    activeFilter = "全部";
    const updates = { title: data.title.trim(), category: EXPENSE_CATEGORIES[Number(data.category)], amount: Number(data.amount), payer: Number(data.payer) };
    if (existing) { Object.assign(existing, updates); existing.settled = false; notify("费用已更新，状态已改为待结算"); }
    else { state.expenses.unshift({ id: Date.now(), ...updates, date: `${new Date().getMonth() + 1}月${new Date().getDate()}日`, settled: false }); notify("费用已记录，已按三人均摊"); }
    currentPage = "expenses";
  }
  if (type === "chore") {
    const updates = { title: data.title.trim(), area: data.area.trim(), person: Number(data.person), day: data.day };
    if (existing) { Object.assign(existing, updates); notify("值日任务已更新"); }
    else { state.chores.push({ id: Date.now(), ...updates, icon: "sparkle", done: false }); notify("值日任务已加入排班"); }
    currentPage = "chores";
  }
  if (type === "item") {
    const updates = { name: data.title.trim(), place: data.place.trim(), qty: Math.max(0, Number(data.qty)), threshold: Math.max(0, Number(data.threshold)), unit: data.unit.trim(), icon: iconForItem({ name: data.title.trim() }) };
    if (existing) { Object.assign(existing, updates); notify("公共物品已更新"); }
    else { state.items.unshift({ id: Date.now(), ...updates, tone: "blue" }); notify("公共物品已登记"); }
    currentPage = "inventory";
  }
  if (type === "rule") {
    const category = RULE_CATEGORIES[Number(data.category)];
    const updates = { title: data.title.trim(), category, description: data.description.trim() || "室友共同确认的生活约定。", icon: ruleIcon(category) };
    if (existing) { Object.assign(existing, updates); notify("公约已更新"); }
    else { state.rules.push({ id: Date.now(), ...updates, people: [0] }); notify("新公约已添加"); }
    currentPage = "rules";
  }
  selectedRecord = null;
  save();
  document.querySelector("#entryDialog").close();
  form.reset();
  delete form.dataset.editId;
  render();
}
function notify(message) {
  const element = document.querySelector("#toast");
  element.textContent = storageUnavailable ? `${message} · 刷新后数据不会保留` : message;
  element.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => element.classList.remove("show"), 2400);
}

function openNotifications() {
  const pending = state.expenses.filter(expense => !expense.settled).length;
  const low = state.items.filter(item => item.qty <= item.threshold).length;
  const unfinished = state.chores.filter(chore => chore.day === "今天" && !chore.done).length;
  const notices = [pending && `待结算 ${pending} 笔`, low && `补货提醒 ${low} 项`, unfinished && `今日值日 ${unfinished} 项`].filter(Boolean);
  notify(notices.length ? notices.join(" · ") : "目前没有新的提醒");
}

document.querySelectorAll(".nav-item").forEach(item => { item.onclick = () => navigate(item.dataset.page); });
document.querySelector("#pageContent").addEventListener("click", event => {
  const action = event.target.closest("[data-action]");
  if (action) handleAction(action.dataset.action);
});
document.querySelector(".brand").onclick = event => { event.preventDefault(); navigate("home"); };
const homeSwitcher = document.querySelector(".home-switcher");
homeSwitcher.onclick = () => notify("当前空间：春日里 · 3 栋 · 3 位室友");
homeSwitcher.onkeydown = event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); homeSwitcher.click(); } };
document.querySelector(".notification").onclick = openNotifications;
document.querySelector(".profile-button").onclick = () => notify("当前身份：林小满 · 屋主管理员");
document.querySelector(".top-avatar").onclick = () => notify("当前身份：林小满");
document.querySelector("#entryForm").addEventListener("submit", saveEntry);
document.querySelector("#cancelDialog").onclick = () => document.querySelector("#entryDialog").close();
document.querySelector("#closeEntry").onclick = () => document.querySelector("#entryDialog").close();
document.querySelector("#closeSettlement").onclick = () => document.querySelector("#settlementDialog").close();
document.querySelector("#cancelSettlement").onclick = () => document.querySelector("#settlementDialog").close();
document.querySelector("#settleAll").onclick = completeSettlement;
document.querySelector("#closeRecordMenu").onclick = () => document.querySelector("#recordMenu").close();
document.querySelector("#editSelected").onclick = editSelectedRecord;
document.querySelector("#deleteSelected").onclick = deleteSelectedRecord;
document.querySelector("#copyInvite").onclick = inviteRoommates;
document.querySelectorAll("dialog").forEach(dialog => dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); }));
render();

let installPrompt = null;
window.addEventListener("beforeinstallprompt", event => { event.preventDefault(); installPrompt = event; document.querySelector("#installApp").hidden = false; });
document.querySelector("#installApp").addEventListener("click", async () => {
  if (!installPrompt) { notify("在浏览器菜单中选择‘添加到主屏幕’即可安装"); return; }
  installPrompt.prompt();
  await installPrompt.userChoice;
  installPrompt = null;
  document.querySelector("#installApp").hidden = true;
});
window.addEventListener("appinstalled", () => { document.querySelector("#installApp").hidden = true; notify("合拍已安装到手机"); });
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}
