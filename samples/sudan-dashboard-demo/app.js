/* Demo management system — fictional company, made-up numbers. Built by Creativity. */
(function () {
  "use strict";

  var KEY = "tutigate-demo-v1";
  var RATE = 2600; // example SDG per USD, demo only
  var DAY = 86400000;

  // ---------- text ----------
  var T = {
    ar: {
      skip: "تخطَّ إلى المحتوى",
      ribbon: "نسخة تجريبية للعرض فقط: الشركة والأرقام من الخيال. صمّمتها Creativity.",
      reset: "إرجاع البيانات للبداية",
      company: "بوابة توتي للتجارة والاستيراد",
      companySub: "شركة وهمية لأغراض العرض",
      navDash: "لوحة اليوم", navStock: "المخزون", navSales: "المبيعات", navOwed: "الديون علينا ولنا", navExp: "المصروفات",
      navDashS: "اليوم", navStockS: "المخزون", navSalesS: "المبيعات", navOwedS: "الديون", navExpS: "المصروفات",
      branch: "الفرع", allBranches: "كل الفروع",
      foot: "هذا نموذج للعرض صمّمته Creativity لتوضيح الفكرة. في المشاريع الحقيقية نجهّز نظاماً مجرّباً (مثل Odoo) حسب طريقة عمل الشركة، ونتفق على التفاصيل والمدة بعد فهم احتياجها.",
      cancel: "إلغاء", langOther: "English",
      today: "اليوم",
      tDash: "صورة الشركة اليوم", tStock: "المخزون في كل الفروع", tSales: "المبيعات", tOwed: "مين عليه لينا، ولمين علينا", tExp: "المصروفات",
      cashNow: "الكاش المتوفر الآن", cashBox: "الخزنة", bank: "البنك والتطبيقات",
      salesToday: "مبيعات اليوم حتى الآن", vsAvg: "متوسط آخر 14 يوم", owedUs: "لينا عند الزبائن", overdue: "متأخر أكثر من 30 يوم",
      stockValue: "قيمة المخزون", atCost: "بسعر التكلفة", items: "صنف",
      sales14: "المبيعات في آخر 14 يوم", sales14h: "كل عمود يوم. البرتقالي هو اليوم.",
      attention: "محتاج انتباهك اليوم", attentionH: "النظام يجمعها تلقائياً من المخزون والديون والمصروفات.",
      byBranch: "المخزون حسب الفرع", byBranchH: "القيمة بسعر التكلفة",
      expMonth: "مصروفات هذا الشهر", expMonthH: "حسب البند",
      topItems: "الأكثر مبيعاً هذا الشهر", topItemsH: "حسب قيمة المبيعات",
      low: "ناقص", out: "نفد", ok: "كويس", late: "متأخر",
      tagStock: "مخزون", tagDebt: "دين", tagExp: "مصروف", tagGood: "تمام",
      lowMsg: function (p, b, q, u) { return p + " في " + b + ": باقي " + q + " " + u; },
      lowSub: function (r) { return "حد إعادة الطلب " + r; },
      outMsg: function (p, b) { return p + " نفد في " + b; },
      debtMsg: function (c, a) { return c + " عليه " + a; },
      debtSub: function (d) { return "متأخر " + d + " يوم"; },
      expMsg: function (c, pct) { return "مصروف " + c + " زاد " + pct + "% عن الشهر الفات"; },
      expSub: "قارن بنفس الفترة من الشهر الفات",
      goodMsg: "كل الفروع سلّمت تقفيل الخزنة امبارح", goodSub: "الفرق بين المسجّل والموجود: صفر",
      product: "الصنف", qty: "الكمية", status: "الحالة", value: "القيمة", reorder: "حد الطلب", unitPrice: "سعر البيع",
      recordPurchase: "استلام بضاعة", transfer: "تحويل بين الفروع", newSale: "فاتورة بيع جديدة", recordPay: "تسجيل دفعة من زبون", addExp: "إضافة مصروف",
      date: "التاريخ", customer: "الزبون", total: "المبلغ", type: "النوع", cash: "كاش", credit: "آجل", by: "الطريقة",
      recentSales: "آخر الفواتير", recentSalesH: "كل فاتورة تنقّص المخزون وتزيد النقد أو الدين تلقائياً.",
      monthSales: "مبيعات الشهر", cashSales: "كاش", creditSales: "آجل",
      aging: "أعمار الديون", agingH: "كم يوم فات على كل دين",
      d0: "حتى 30 يوم", d1: "31 – 60 يوم", d2: "أكثر من 60 يوم",
      custOwe: "الزبائن البعليهم فلوس", oldest: "أقدم دين", amount: "المبلغ",
      supOwe: "الموردين الليهم علينا", due: "تاريخ الاستحقاق", supplier: "المورد",
      expRecent: "آخر المصروفات", category: "البند", note: "ملاحظة",
      from: "من فرع", to: "إلى فرع", payMethod: "طريقة الدفع",
      save: "حفظ", saveSale: "حفظ الفاتورة",
      errQty: "اكتب كمية أكبر من صفر.", errStock: function (q) { return "الموجود في الفرع " + q + " بس."; }, errAmt: "اكتب مبلغ صحيح.", errSame: "اختار فرعين مختلفين.", errDebt: function (a) { return "الزبون عليه " + a + " بس."; },
      okSale: "اتحفظت الفاتورة، والمخزون اتحدّث.", okPur: "اتسجّل استلام البضاعة.", okTr: "اتحوّلت البضاعة.", okPay: "اتسجّلت الدفعة.", okExp: "اتسجّل المصروف.", okReset: "رجعت البيانات للبداية.",
      unitPriceHelp: "السعر من قائمة الأسعار، ويمكن تعديله.",
      previewTotal: "الإجمالي",
      rateNote: "التحويل للدولار بسعر افتراضي للعرض فقط: 1 دولار = 2,600 جنيه.",
      expCats: { fuel: "وقود ومولّد", rent: "إيجار", salaries: "مرتبات", transport: "ترحيل ونقل", customs: "جمارك وتخليص", other: "أخرى" },
      noDebt: "ما في ديون متأخرة. ممتاز.",
      days: "يوم",
      sdg: "ج.س", usd: "$"
    },
    en: {
      skip: "Skip to content",
      ribbon: "Demo only: fictional company, made-up numbers. Designed by Creativity.",
      reset: "Reset demo data",
      company: "Tuti Gate Trading & Import",
      companySub: "Fictional company for demo",
      navDash: "Today", navStock: "Stock", navSales: "Sales", navOwed: "Who owes what", navExp: "Expenses",
      navDashS: "Today", navStockS: "Stock", navSalesS: "Sales", navOwedS: "Owed", navExpS: "Expenses",
      branch: "Branch", allBranches: "All branches",
      foot: "A demo made by Creativity to show the idea. In real projects we set up a proven system (such as Odoo) around how the company works, and agree scope and timing after we understand its needs.",
      cancel: "Cancel", langOther: "العربية",
      today: "Today",
      tDash: "The company today", tStock: "Stock across branches", tSales: "Sales", tOwed: "Who owes us, who we owe", tExp: "Expenses",
      cashNow: "Cash available now", cashBox: "Cash box", bank: "Bank & apps",
      salesToday: "Sales so far today", vsAvg: "14-day average", owedUs: "Owed to us", overdue: "over 30 days late",
      stockValue: "Stock value", atCost: "at cost", items: "items",
      sales14: "Sales, last 14 days", sales14h: "One bar per day. Orange is today.",
      attention: "Needs your attention today", attentionH: "Collected automatically from stock, debts and expenses.",
      byBranch: "Stock by branch", byBranchH: "Value at cost",
      expMonth: "Expenses this month", expMonthH: "By category",
      topItems: "Best sellers this month", topItemsH: "By sales value",
      low: "Low", out: "Out", ok: "OK", late: "Late",
      tagStock: "Stock", tagDebt: "Debt", tagExp: "Expense", tagGood: "Good",
      lowMsg: function (p, b, q, u) { return p + " in " + b + ": " + q + " " + u + " left"; },
      lowSub: function (r) { return "Reorder level " + r; },
      outMsg: function (p, b) { return p + " is out of stock in " + b; },
      debtMsg: function (c, a) { return c + " owes " + a; },
      debtSub: function (d) { return d + " days late"; },
      expMsg: function (c, pct) { return c + " up " + pct + "% on last month"; },
      expSub: "Compared with the same days last month",
      goodMsg: "All branches closed their cash box yesterday", goodSub: "Difference between recorded and counted: zero",
      product: "Item", qty: "Qty", status: "Status", value: "Value", reorder: "Reorder at", unitPrice: "Sale price",
      recordPurchase: "Receive goods", transfer: "Transfer between branches", newSale: "New sale invoice", recordPay: "Record customer payment", addExp: "Add expense",
      date: "Date", customer: "Customer", total: "Amount", type: "Type", cash: "Cash", credit: "Credit", by: "Method",
      recentSales: "Latest invoices", recentSalesH: "Each invoice reduces stock and updates cash or debts automatically.",
      monthSales: "Sales this month", cashSales: "Cash", creditSales: "Credit",
      aging: "Debt ageing", agingH: "How long each debt has been open",
      d0: "Up to 30 days", d1: "31 – 60 days", d2: "Over 60 days",
      custOwe: "Customers who owe us", oldest: "Oldest debt", amount: "Amount",
      supOwe: "Suppliers we owe", due: "Due", supplier: "Supplier",
      expRecent: "Latest expenses", category: "Category", note: "Note",
      from: "From branch", to: "To branch", payMethod: "Payment method",
      save: "Save", saveSale: "Save invoice",
      errQty: "Enter a quantity above zero.", errStock: function (q) { return "Only " + q + " in that branch."; }, errAmt: "Enter a valid amount.", errSame: "Pick two different branches.", errDebt: function (a) { return "This customer only owes " + a + "."; },
      okSale: "Invoice saved and stock updated.", okPur: "Goods received.", okTr: "Stock transferred.", okPay: "Payment recorded.", okExp: "Expense recorded.", okReset: "Demo data reset.",
      unitPriceHelp: "Taken from the price list; you can change it.",
      previewTotal: "Total",
      rateNote: "USD view uses an example rate for the demo only: 1 USD = 2,600 SDG.",
      expCats: { fuel: "Fuel & generator", rent: "Rent", salaries: "Salaries", transport: "Transport", customs: "Customs & clearing", other: "Other" },
      noDebt: "No late debts. Excellent.",
      days: "days",
      sdg: "SDG", usd: "$"
    }
  };

  var BR = [
    { id: "PS", ar: "بورتسودان", en: "Port Sudan" },
    { id: "KH", ar: "الخرطوم", en: "Khartoum" },
    { id: "AT", ar: "عطبرة", en: "Atbara" }
  ];
  var PR = [
    { id: "sug", ar: "سكر 50 كيلو", en: "Sugar 50 kg", uar: "جوال", uen: "bags", cost: 118000, price: 132000, re: 60 },
    { id: "ric", ar: "أرز 25 كيلو", en: "Rice 25 kg", uar: "جوال", uen: "bags", cost: 74000, price: 84000, re: 40 },
    { id: "oil", ar: "زيت طعام 18 لتر", en: "Cooking oil 18 L", uar: "جركانة", uen: "cans", cost: 96000, price: 109000, re: 50 },
    { id: "flr", ar: "دقيق 50 كيلو", en: "Flour 50 kg", uar: "جوال", uen: "bags", cost: 88000, price: 99000, re: 70 },
    { id: "len", ar: "عدس 25 كيلو", en: "Lentils 25 kg", uar: "جوال", uen: "bags", cost: 81000, price: 93000, re: 25 },
    { id: "mlk", ar: "لبن بودرة (كرتونة)", en: "Milk powder (carton)", uar: "كرتونة", uen: "cartons", cost: 152000, price: 171000, re: 30 },
    { id: "pas", ar: "مكرونة (كرتونة)", en: "Pasta (carton)", uar: "كرتونة", uen: "cartons", cost: 31000, price: 36500, re: 80 },
    { id: "tea", ar: "شاي (كرتونة)", en: "Tea (carton)", uar: "كرتونة", uen: "cartons", cost: 64000, price: 74000, re: 25 }
  ];
  var CU = [
    { id: "c1", ar: "بقالة الأمل", en: "Al-Amal Grocery", b: "KH" },
    { id: "c2", ar: "سوبرماركت النيلين", en: "Two Niles Supermarket", b: "KH" },
    { id: "c3", ar: "محلات ود الحاج", en: "Wad Al-Haj Stores", b: "AT" },
    { id: "c4", ar: "مخبز السلام", en: "Al-Salam Bakery", b: "PS" },
    { id: "c5", ar: "تموينات البحر الأحمر", en: "Red Sea Provisions", b: "PS" },
    { id: "c6", ar: "مطعم الضيافة", en: "Al-Diyafa Restaurant", b: "PS" },
    { id: "c7", ar: "بقالة الشرق", en: "Al-Sharq Grocery", b: "AT" },
    { id: "c8", ar: "زبون كاش", en: "Walk-in customer", b: "", cashOnly: true }
  ];
  var SU = [
    { id: "s1", ar: "مورد الأرز والعدس (وهمي)", en: "Rice & lentils supplier (fictional)", amt: 186000000, due: 12 },
    { id: "s2", ar: "مورد الزيوت (وهمي)", en: "Oils supplier (fictional)", amt: 94500000, due: 5 },
    { id: "s3", ar: "شركة الترحيل (وهمية)", en: "Haulage company (fictional)", amt: 7800000, due: -3 }
  ];

  // ---------- seeded data ----------
  function rng(seed) { return function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }; }
  function startOfDay(t) { var d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }

  function seed() {
    var r = rng(20261205), today = startOfDay(Date.now());
    var stock = {};
    var base = { PS: 1.6, KH: 1.0, AT: 0.55 };
    BR.forEach(function (b) {
      stock[b.id] = {};
      PR.forEach(function (p) { stock[b.id][p.id] = Math.round(p.re * base[b.id] * (1.4 + r() * 2.2)); });
    });
    // planted situations for the alerts
    stock.KH.sug = 22; stock.AT.oil = 0; stock.KH.len = 18;

    var sales = [], n = 1000;
    for (var d = 59; d >= 0; d--) {
      var day = today - d * DAY, count = d === 0 ? 7 : 6 + Math.floor(r() * 7);
      for (var i = 0; i < count; i++) {
        var cu = CU[Math.floor(r() * CU.length)], br = cu.b || BR[Math.floor(r() * 3)].id;
        var lines = [], k = 1 + Math.floor(r() * 3);
        for (var j = 0; j < k; j++) {
          var p = PR[Math.floor(r() * PR.length)];
          lines.push({ p: p.id, q: 2 + Math.floor(r() * 14), u: p.price });
        }
        var credit = !cu.cashOnly && r() < 0.42;
        var tot = lines.reduce(function (s, l) { return s + l.q * l.u; }, 0);
        // older credit sales mostly paid; some left open
        var paid = credit ? (d > 20 && r() < 0.8 ? tot : (d > 8 && r() < 0.4 ? Math.round(tot * 0.5) : 0)) : tot;
        sales.push({ id: "INV-" + (n++), t: day + (8 + i) * 3600000, b: br, c: cu.id, lines: lines, credit: credit, paid: paid, m: r() < 0.62 ? "bank" : "cash" });
      }
    }
    // a planted long-overdue debt
    sales.push({ id: "INV-" + (n++), t: today - 47 * DAY + 10 * 3600000, b: "KH", c: "c1", lines: [{ p: "sug", q: 24, u: 132000 }, { p: "oil", q: 14, u: 109000 }], credit: true, paid: 0, m: "bank" });
    sales.push({ id: "INV-" + (n++), t: today - 66 * DAY + 10 * 3600000, b: "AT", c: "c3", lines: [{ p: "flr", q: 20, u: 99000 }], credit: true, paid: 400000, m: "cash" });

    var exps = [], cats = ["fuel", "rent", "salaries", "transport", "customs", "other"];
    for (var e = 59; e >= 0; e--) {
      var dt = today - e * DAY, dd = new Date(dt).getDate();
      if (dd === 1) BR.forEach(function (b) { exps.push({ t: dt, b: b.id, cat: "rent", a: b.id === "PS" ? 9000000 : 6000000, n: "" }); });
      if (dd === 25) BR.forEach(function (b) { exps.push({ t: dt, b: b.id, cat: "salaries", a: b.id === "PS" ? 21000000 : 14000000, n: "" }); });
      if (r() < 0.55) exps.push({ t: dt, b: BR[Math.floor(r() * 3)].id, cat: "fuel", a: Math.round((350000 + r() * 900000) * (e < 14 ? 1.45 : 1) / 1000) * 1000, n: "" });
      if (r() < 0.3) exps.push({ t: dt, b: BR[Math.floor(r() * 3)].id, cat: "transport", a: Math.round((600000 + r() * 1800000) / 1000) * 1000, n: "" });
      if (r() < 0.08) exps.push({ t: dt, b: "PS", cat: "customs", a: Math.round((4000000 + r() * 9000000) / 1000) * 1000, n: "" });
      if (r() < 0.2) exps.push({ t: dt, b: BR[Math.floor(r() * 3)].id, cat: "other", a: Math.round((100000 + r() * 500000) / 1000) * 1000, n: "" });
    }
    return { v: 1, stock: stock, sales: sales, exps: exps, pays: [], cashOpen: { cash: 38500000, bank: 112000000 }, n: n };
  }

  var S, lang = localStorage.getItem(KEY + "-lang") || "ar", cur = "SDG", branch = "ALL";
  function load() { try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; } if (!S || S.v !== 1) { S = seed(); save(); } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  // ---------- helpers ----------
  function t(k) { return T[lang][k]; }
  function nm(o) { return o[lang]; }
  function brName(id) { var b = BR.filter(function (x) { return x.id === id; })[0]; return b ? nm(b) : ""; }
  function prod(id) { return PR.filter(function (x) { return x.id === id; })[0]; }
  function cust(id) { return CU.filter(function (x) { return x.id === id; })[0]; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var nf0 = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
  var nf1 = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });
  function money(v, compact) {
    var x = cur === "USD" ? v / RATE : v, s, word = "";
    if (compact && Math.abs(x) >= 1e6) { s = nf1.format(x / 1e6); word = lang === "ar" ? "مليون" : "M"; }
    else if (compact && cur === "USD" && Math.abs(x) >= 1e4) { s = nf1.format(x / 1e3); word = lang === "ar" ? "ألف" : "K"; }
    else s = nf0.format(x);
    var unit = cur === "USD" ? (lang === "ar" ? "دولار" : "USD") : t("sdg");
    if (lang === "en" && word) return '<span class="num">' + s + word + '</span> <span class="unit">' + unit + "</span>";
    return '<span class="num">' + s + '</span> <span class="unit">' + (word ? word + " " : "") + unit + "</span>";
  }
  function n(v) { return '<span class="num">' + nf0.format(v) + "</span>"; }
  function fmtDate(ts) {
    return "<span>" + new Intl.DateTimeFormat(lang === "ar" ? "ar-EG-u-nu-latn" : "en-GB", { day: "numeric", month: "short" }).format(new Date(ts)) + "</span>";
  }
  function inBranch(b) { return branch === "ALL" || b === branch; }
  function saleTotal(s) { return s.lines.reduce(function (a, l) { return a + l.q * l.u; }, 0); }
  function today0() { return startOfDay(Date.now()); }
  function monthStart(off) { var d = new Date(); d.setDate(1); d.setHours(0, 0, 0, 0); d.setMonth(d.getMonth() + (off || 0)); return d.getTime(); }

  function cashPosition() {
    // opening balances counted this morning + everything recorded today
    var cash = S.cashOpen.cash, bank = S.cashOpen.bank, now = today0();
    if (branch !== "ALL") { var share = { PS: 0.5, KH: 0.32, AT: 0.18 }[branch]; cash *= share; bank *= share; }
    S.sales.forEach(function (s) { if (s.t < now || !inBranch(s.b)) return; var amt = s.credit ? s.paid : saleTotal(s); if (s.m === "bank") bank += amt; else cash += amt; });
    S.pays.forEach(function (p) { if (p.t < now) return; if (p.m === "bank") bank += p.a; else cash += p.a; });
    S.exps.forEach(function (e) { if (e.t < now || !inBranch(e.b)) return; cash -= e.a; });
    return { cash: cash, bank: bank };
  }
  function debts() {
    var map = {};
    S.sales.forEach(function (s) {
      if (!s.credit || !inBranch(s.b)) return;
      var open = saleTotal(s) - s.paid; if (open <= 0) return;
      var m = map[s.c] || (map[s.c] = { c: s.c, a: 0, oldest: s.t, inv: [] });
      m.a += open; m.inv.push({ t: s.t, a: open, s: s }); if (s.t < m.oldest) m.oldest = s.t;
    });
    return Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) { return b.a - a.a; });
  }
  function stockValue(b) { var v = 0; PR.forEach(function (p) { v += (S.stock[b][p.id] || 0) * p.cost; }); return v; }
  function status(q, re) { return q <= 0 ? "out" : q < re ? "low" : "ok"; }
  function reOf(p, b) { return Math.round(p.re * { PS: 1.6, KH: 1, AT: 0.55 }[b]); }

  // ---------- views ----------
  var main = document.getElementById("main");
  var VIEWS = ["dashboard", "stock", "sales", "owed", "expenses"];
  var TITLES = { dashboard: "tDash", stock: "tStock", sales: "tSales", owed: "tOwed", expenses: "tExp" };

  function renderDashboard() {
    var cp = cashPosition(), now = today0();
    var salesByDay = []; for (var i = 13; i >= 0; i--) salesByDay.push(0);
    var todaySales = 0;
    S.sales.forEach(function (s) {
      if (!inBranch(s.b)) return;
      var idx = 13 - Math.floor((now - startOfDay(s.t)) / DAY);
      if (idx >= 0 && idx < 14) salesByDay[idx] += saleTotal(s);
      if (s.t >= now) todaySales += saleTotal(s);
    });
    var avg = salesByDay.slice(0, 13).reduce(function (a, b) { return a + b; }, 0) / 13;
    var ds = debts(), owed = ds.reduce(function (a, d) { return a + d.a; }, 0);
    var late = 0; ds.forEach(function (d) { d.inv.forEach(function (x) { if (now - x.t > 30 * DAY) late += x.a; }); });
    var brs = branch === "ALL" ? BR : BR.filter(function (b) { return b.id === branch; });
    var sv = brs.reduce(function (a, b) { return a + stockValue(b.id); }, 0);

    // alerts
    var al = [];
    brs.forEach(function (b) {
      PR.forEach(function (p) {
        var q = S.stock[b.id][p.id], re = reOf(p, b.id), st = status(q, re);
        if (st === "out") al.push({ k: "bad", tag: t("tagStock"), m: t("outMsg")(nm(p), nm(b)), s: t("lowSub")(re), w: 0 });
        else if (st === "low") al.push({ k: "", tag: t("tagStock"), m: t("lowMsg")(nm(p), nm(b), q, lang === "ar" ? p.uar : p.uen), s: t("lowSub")(re), w: 1 + q / re });
      });
    });
    var dn = 0;
    ds.forEach(function (d) { var age = Math.floor((now - d.oldest) / DAY); if (age > 30 && dn++ < 2) al.push({ k: "bad", tag: t("tagDebt"), m: t("debtMsg")(nm(cust(d.c)), money(d.a, true)), s: t("debtSub")(age), w: 0.5 }); });
    var fuelNow = 0, fuelPrev = 0, dom = new Date().getDate();
    S.exps.forEach(function (e) { if (e.cat !== "fuel" || !inBranch(e.b)) return; var dd = new Date(e.t); if (e.t >= monthStart(0)) fuelNow += e.a; else if (e.t >= monthStart(-1) && dd.getDate() <= dom) fuelPrev += e.a; });
    if (fuelPrev && fuelNow > fuelPrev * 1.15) al.push({ k: "", tag: t("tagExp"), m: t("expMsg")(t("expCats").fuel, Math.round((fuelNow / fuelPrev - 1) * 100)), s: t("expSub"), w: 1.5 });
    al.sort(function (a, b) { return a.w - b.w; });
    al = al.slice(0, 5);
    al.push({ k: "ok", tag: t("tagGood"), m: t("goodMsg"), s: t("goodSub") });

    var max = Math.max.apply(null, salesByDay) || 1;
    var bars = salesByDay.map(function (v, i) {
      var d = new Date(now - (13 - i) * DAY);
      var label = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }).format(d);
      return '<div class="b' + (i === 13 ? " today" : "") + '" style="height:' + Math.max(2, v / max * 100) + '%" title="' + label + ": " + nf0.format(cur === "USD" ? v / RATE : v) + '"></div>';
    }).join("");

    var bv = BR.map(function (b) { return { b: b, v: stockValue(b.id) }; }), bmax = Math.max.apply(null, bv.map(function (x) { return x.v; }));
    var ex = {}; S.exps.forEach(function (e) { if (e.t >= monthStart(0) && inBranch(e.b)) ex[e.cat] = (ex[e.cat] || 0) + e.a; });
    var exl = Object.keys(ex).map(function (k) { return { k: k, v: ex[k] }; }).sort(function (a, b) { return b.v - a.v; }), emax = exl.length ? exl[0].v : 1;
    var top = {}; S.sales.forEach(function (s) { if (s.t < monthStart(0) || !inBranch(s.b)) return; s.lines.forEach(function (l) { top[l.p] = (top[l.p] || 0) + l.q * l.u; }); });
    var tl = Object.keys(top).map(function (k) { return { p: prod(k), v: top[k] }; }).sort(function (a, b) { return b.v - a.v; }).slice(0, 5), tmax = tl.length ? tl[0].v : 1;
    var diff = avg ? Math.round((todaySales / avg - 1) * 100) : 0;

    main.innerHTML =
      '<section class="kpis reveal" aria-label="' + esc(t("tDash")) + '">' +
        '<div class="kpi"><p class="lbl">' + t("cashNow") + '</p><span class="val">' + money(cp.cash + cp.bank, true) + '</span>' +
          '<div class="split"><span>' + t("cashBox") + ": " + money(cp.cash, true) + '</span><span>' + t("bank") + ": " + money(cp.bank, true) + "</span></div></div>" +
        '<div class="kpi"><p class="lbl">' + t("salesToday") + '</p><span class="val">' + money(todaySales, true) + '</span><p class="sub">' + t("vsAvg") + ": " + money(avg, true) + (diff ? ' (<span class="num">' + (diff > 0 ? "+" : "") + diff + "%</span>)" : "") + "</p></div>" +
        '<div class="kpi"><p class="lbl">' + t("owedUs") + '</p><span class="val">' + money(owed, true) + '</span><p class="sub">' + money(late, true) + " " + t("overdue") + "</p></div>" +
        '<div class="kpi"><p class="lbl">' + t("stockValue") + '</p><span class="val">' + money(sv, true) + '</span><p class="sub">' + t("atCost") + " · " + n(PR.length) + " " + t("items") + "</p></div>" +
      "</section>" +
      '<div class="grid">' +
        '<section class="card reveal"><h2>' + t("sales14") + '</h2><p class="hint">' + t("sales14h") + '</p><div class="bars" dir="ltr" role="img" aria-label="' + esc(t("sales14")) + '">' + bars + '</div><div class="bars-x" dir="ltr"><span>' + fmtDate(now - 13 * DAY) + "</span><span>" + t("today") + "</span></div></section>" +
        '<section class="card reveal"><h2>' + t("attention") + '</h2><p class="hint">' + t("attentionH") + '</p><ul class="alerts">' +
          al.map(function (a) { return '<li class="' + a.k + '"><span class="tag">' + a.tag + "</span><p>" + a.m + "</p><small>" + a.s + "</small></li>"; }).join("") +
        "</ul></section>" +
      "</div>" +
      '<div class="grid-3">' +
        '<section class="card reveal"><h2>' + t("byBranch") + '</h2><p class="hint">' + t("byBranchH") + "</p>" + bv.map(function (x) { return '<div class="hbar"><span>' + nm(x.b) + '</span><span class="track"><span class="fill' + (x.b.id === branch ? " acc" : "") + '" style="width:' + (x.v / bmax * 100) + '%;display:block"></span></span><span class="v">' + money(x.v, true) + "</span></div>"; }).join("") + "</section>" +
        '<section class="card reveal"><h2>' + t("expMonth") + '</h2><p class="hint">' + t("expMonthH") + "</p>" + (exl.length ? exl.map(function (x) { return '<div class="hbar"><span>' + t("expCats")[x.k] + '</span><span class="track"><span class="fill' + (x.k === "fuel" ? " acc" : "") + '" style="width:' + (x.v / emax * 100) + '%;display:block"></span></span><span class="v">' + money(x.v, true) + "</span></div>"; }).join("") : '<p class="empty">—</p>') + "</section>" +
        '<section class="card reveal"><h2>' + t("topItems") + '</h2><p class="hint">' + t("topItemsH") + "</p>" + tl.map(function (x) { return '<div class="hbar"><span>' + nm(x.p) + '</span><span class="track"><span class="fill" style="width:' + (x.v / tmax * 100) + '%;display:block"></span></span><span class="v">' + money(x.v, true) + "</span></div>"; }).join("") + "</section>" +
      "</div>" +
      (cur === "USD" ? '<p class="note">' + t("rateNote") + "</p>" : "");
  }

  function renderStock() {
    var brs = branch === "ALL" ? BR : BR.filter(function (b) { return b.id === branch; });
    var head = "<tr><th>" + t("product") + "</th>" + brs.map(function (b) { return '<th class="r">' + nm(b) + "</th>"; }).join("") + '<th class="r hide-sm">' + t("unitPrice") + '</th><th class="r">' + t("value") + "</th></tr>";
    var rows = PR.map(function (p) {
      var val = 0;
      var cells = brs.map(function (b) {
        var q = S.stock[b.id][p.id], re = reOf(p, b.id), st = status(q, re); val += q * p.cost;
        var w = Math.min(100, q / (re * 2.5) * 100);
        return '<td class="r">' + n(q) + (st !== "ok" ? ' <span class="pill ' + st + '">' + t(st) + "</span>" : "") + '<div class="meter" aria-hidden="true"><i class="' + st + '" style="width:' + w + '%"></i></div></td>';
      }).join("");
      return "<tr><td><strong>" + nm(p) + '</strong><br><small class="empty">' + (lang === "ar" ? p.uar : p.uen) + "</small></td>" + cells + '<td class="r hide-sm">' + money(p.price) + '</td><td class="r">' + money(val, true) + "</td></tr>";
    }).join("");
    main.innerHTML =
      '<div class="actions reveal"><button class="btn primary" data-act="purchase">' + t("recordPurchase") + '</button><button class="btn" data-act="transfer">' + t("transfer") + "</button></div>" +
      '<section class="card reveal" style="margin-top:16px"><div class="table-wrap"><table><thead>' + head + "</thead><tbody>" + rows + "</tbody></table></div></section>";
  }

  function renderSales() {
    var list = S.sales.filter(function (s) { return inBranch(s.b); }).sort(function (a, b) { return b.t - a.t; });
    var ms = monthStart(0), mc = 0, mcr = 0;
    list.forEach(function (s) { if (s.t >= ms) { if (s.credit) mcr += saleTotal(s); else mc += saleTotal(s); } });
    var rows = list.slice(0, 25).map(function (s) {
      return "<tr><td>" + fmtDate(s.t) + '</td><td class="num hide-sm">' + s.id + "</td><td>" + nm(cust(s.c)) + '<br><small class="empty">' + brName(s.b) + '</small></td><td><span class="pill ' + (s.credit ? "low" : "ok") + '">' + (s.credit ? t("credit") : t("cash")) + '</span></td><td class="r">' + money(saleTotal(s)) + "</td></tr>";
    }).join("");
    main.innerHTML =
      '<div class="actions reveal"><button class="btn primary" data-act="sale">' + t("newSale") + "</button></div>" +
      '<section class="kpis reveal" style="margin-top:16px;grid-template-columns:repeat(3,1fr)">' +
        '<div class="kpi"><p class="lbl">' + t("monthSales") + '</p><span class="val">' + money(mc + mcr, true) + "</span></div>" +
        '<div class="kpi"><p class="lbl">' + t("cashSales") + '</p><span class="val">' + money(mc, true) + "</span></div>" +
        '<div class="kpi"><p class="lbl">' + t("creditSales") + '</p><span class="val">' + money(mcr, true) + "</span></div>" +
      "</section>" +
      '<section class="card reveal" style="margin-top:20px"><h2>' + t("recentSales") + '</h2><p class="hint">' + t("recentSalesH") + '</p><div class="table-wrap"><table><thead><tr><th>' + t("date") + '</th><th class="hide-sm">#</th><th>' + t("customer") + "</th><th>" + t("type") + '</th><th class="r">' + t("total") + "</th></tr></thead><tbody>" + rows + "</tbody></table></div></section>";
  }

  function renderOwed() {
    var ds = debts(), now = today0(), b = [0, 0, 0];
    ds.forEach(function (d) { d.inv.forEach(function (x) { var age = (now - x.t) / DAY; b[age > 60 ? 2 : age > 30 ? 1 : 0] += x.a; }); });
    var bm = Math.max(b[0], b[1], b[2]) || 1;
    var rows = ds.map(function (d) {
      var age = Math.floor((now - d.oldest) / DAY);
      return "<tr><td><strong>" + nm(cust(d.c)) + '</strong></td><td>' + n(age) + " " + t("days") + (age > 30 ? ' <span class="pill late">' + t("late") + "</span>" : "") + '</td><td class="r">' + money(d.a) + '</td><td class="r"><button class="btn small" data-act="pay" data-c="' + d.c + '">' + t("recordPay") + "</button></td></tr>";
    }).join("") || '<tr><td colspan="4" class="empty">' + t("noDebt") + "</td></tr>";
    var srows = SU.map(function (s) {
      return "<tr><td>" + nm(s) + "</td><td>" + fmtDate(today0() + s.due * DAY) + (s.due < 0 ? ' <span class="pill late">' + t("late") + "</span>" : "") + '</td><td class="r">' + money(s.amt) + "</td></tr>";
    }).join("");
    main.innerHTML =
      '<div class="grid">' +
        '<section class="card reveal"><h2>' + t("custOwe") + '</h2><p class="hint">' + t("recentSalesH") + '</p><div class="table-wrap"><table><thead><tr><th>' + t("customer") + "</th><th>" + t("oldest") + '</th><th class="r">' + t("amount") + '</th><th class="r"><span class="hide-sm">' + t("by") + "</span></th></tr></thead><tbody>" + rows + "</tbody></table></div></section>" +
        '<section class="card reveal"><h2>' + t("aging") + '</h2><p class="hint">' + t("agingH") + "</p>" +
          [t("d0"), t("d1"), t("d2")].map(function (l, i) { return '<div class="hbar"><span>' + l + '</span><span class="track"><span class="fill' + (i ? " acc" : "") + '" style="width:' + (b[i] / bm * 100) + '%;display:block"></span></span><span class="v">' + money(b[i], true) + "</span></div>"; }).join("") +
          '<h2 style="margin-top:24px">' + t("supOwe") + '</h2><div class="table-wrap"><table><thead><tr><th>' + t("supplier") + "</th><th>" + t("due") + '</th><th class="r">' + t("amount") + "</th></tr></thead><tbody>" + srows + "</tbody></table></div>" +
        "</section>" +
      "</div>";
  }

  function renderExpenses() {
    var list = S.exps.filter(function (e) { return inBranch(e.b); }).sort(function (a, b) { return b.t - a.t; });
    var ex = {}; list.forEach(function (e) { if (e.t >= monthStart(0)) ex[e.cat] = (ex[e.cat] || 0) + e.a; });
    var exl = Object.keys(ex).map(function (k) { return { k: k, v: ex[k] }; }).sort(function (a, b) { return b.v - a.v; }), emax = exl.length ? exl[0].v : 1;
    var rows = list.slice(0, 25).map(function (e) { return "<tr><td>" + fmtDate(e.t) + "</td><td>" + t("expCats")[e.cat] + (e.n ? '<br><small class="empty">' + esc(e.n) + "</small>" : "") + '</td><td class="hide-sm">' + brName(e.b) + '</td><td class="r">' + money(e.a) + "</td></tr>"; }).join("");
    main.innerHTML =
      '<div class="actions reveal"><button class="btn primary" data-act="expense">' + t("addExp") + "</button></div>" +
      '<div class="grid" style="grid-template-columns:1fr 1.4fr">' +
        '<section class="card reveal"><h2>' + t("expMonth") + '</h2><p class="hint">' + t("expMonthH") + "</p>" + exl.map(function (x) { return '<div class="hbar"><span>' + t("expCats")[x.k] + '</span><span class="track"><span class="fill' + (x.k === "fuel" ? " acc" : "") + '" style="width:' + (x.v / emax * 100) + '%;display:block"></span></span><span class="v">' + money(x.v, true) + "</span></div>"; }).join("") + "</section>" +
        '<section class="card reveal"><h2>' + t("expRecent") + '</h2><div class="table-wrap"><table><thead><tr><th>' + t("date") + "</th><th>" + t("category") + '</th><th class="hide-sm">' + t("branch") + '</th><th class="r">' + t("amount") + "</th></tr></thead><tbody>" + rows + "</tbody></table></div></section>" +
      "</div>";
  }

  var R = { dashboard: renderDashboard, stock: renderStock, sales: renderSales, owed: renderOwed, expenses: renderExpenses };

  // ---------- dialogs ----------
  var dlg = document.getElementById("dlg"), dlgBody = document.getElementById("dlgBody"), dlgErr = document.getElementById("dlgErr");
  var onOk = null;
  function opts(arr, sel) { return arr.map(function (o) { return '<option value="' + o.id + '"' + (o.id === sel ? " selected" : "") + ">" + nm(o) + "</option>"; }).join(""); }
  function field(id, label, html, help) { return '<div class="field"><label for="' + id + '">' + label + "</label>" + html + (help ? '<span class="help">' + help + "</span>" : "") + "</div>"; }
  function open(title, okLabel, body, ok) {
    document.getElementById("dlgTitle").textContent = title;
    document.getElementById("dlgOk").textContent = okLabel;
    dlgBody.innerHTML = body; dlgErr.textContent = ""; onOk = ok;
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    var first = dlgBody.querySelector("select,input"); if (first) first.focus();
  }
  function val(id) { return document.getElementById(id).value; }
  var defBranch = function () { return branch === "ALL" ? "PS" : branch; };
  document.getElementById("dlgForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var err = onOk && onOk();
    if (err) { dlgErr.textContent = err; return; }
    dlg.close(); save(); route();
  });
  document.getElementById("dlgCancel").addEventListener("click", function () { dlg.close(); });

  var ACT = {
    sale: function () {
      open(t("newSale"), t("saveSale"),
        field("fB", t("branch"), '<select id="fB">' + opts(BR, defBranch()) + "</select>") +
        field("fC", t("customer"), '<select id="fC">' + opts(CU, "c8") + "</select>") +
        field("fP", t("product"), '<select id="fP">' + opts(PR, "sug") + "</select>") +
        field("fQ", t("qty"), '<input id="fQ" type="number" inputmode="numeric" min="1" value="5" dir="ltr">') +
        field("fU", t("unitPrice"), '<input id="fU" type="number" inputmode="numeric" min="0" value="' + prod("sug").price + '" dir="ltr">', t("unitPriceHelp")) +
        '<div class="field"><span style="font-size:14px;font-weight:500">' + t("type") + '</span><div class="radio-row"><label><input type="radio" name="fT" value="cash" checked> ' + t("cash") + '</label><label><input type="radio" name="fT" value="credit"> ' + t("credit") + "</label></div></div>" +
        '<div class="preview" id="fPrev"></div>',
        function () {
          var b = val("fB"), p = val("fP"), q = parseInt(val("fQ"), 10), u = parseInt(val("fU"), 10), c = val("fC");
          var credit = document.querySelector('input[name=fT]:checked').value === "credit" && !cust(c).cashOnly;
          if (!(q > 0)) return t("errQty");
          if (!(u >= 0)) return t("errAmt");
          if (S.stock[b][p] < q) return t("errStock")(S.stock[b][p]);
          S.stock[b][p] -= q;
          var tot = q * u;
          S.sales.push({ id: "INV-" + (S.n++), t: Date.now(), b: b, c: c, lines: [{ p: p, q: q, u: u }], credit: credit, paid: credit ? 0 : tot, m: "cash" });
          toast(t("okSale"));
        });
      function upd() { var q = parseInt(val("fQ"), 10) || 0, u = parseInt(val("fU"), 10) || 0; document.getElementById("fPrev").innerHTML = t("previewTotal") + ": <strong>" + money(q * u) + "</strong>"; }
      document.getElementById("fP").addEventListener("change", function () { document.getElementById("fU").value = prod(val("fP")).price; upd(); });
      ["fQ", "fU"].forEach(function (id) { document.getElementById(id).addEventListener("input", upd); });
      upd();
    },
    purchase: function () {
      open(t("recordPurchase"), t("save"),
        field("fB", t("branch"), '<select id="fB">' + opts(BR, defBranch()) + "</select>") +
        field("fP", t("product"), '<select id="fP">' + opts(PR, "sug") + "</select>") +
        field("fQ", t("qty"), '<input id="fQ" type="number" inputmode="numeric" min="1" value="50" dir="ltr">'),
        function () { var q = parseInt(val("fQ"), 10); if (!(q > 0)) return t("errQty"); S.stock[val("fB")][val("fP")] += q; toast(t("okPur")); });
    },
    transfer: function () {
      open(t("transfer"), t("save"),
        field("fF", t("from"), '<select id="fF">' + opts(BR, "PS") + "</select>") +
        field("fT2", t("to"), '<select id="fT2">' + opts(BR, "KH") + "</select>") +
        field("fP", t("product"), '<select id="fP">' + opts(PR, "sug") + "</select>") +
        field("fQ", t("qty"), '<input id="fQ" type="number" inputmode="numeric" min="1" value="40" dir="ltr">'),
        function () {
          var f = val("fF"), to = val("fT2"), p = val("fP"), q = parseInt(val("fQ"), 10);
          if (f === to) return t("errSame"); if (!(q > 0)) return t("errQty"); if (S.stock[f][p] < q) return t("errStock")(S.stock[f][p]);
          S.stock[f][p] -= q; S.stock[to][p] += q; toast(t("okTr"));
        });
    },
    pay: function (el) {
      var c = el.getAttribute("data-c"), d = debts().filter(function (x) { return x.c === c; })[0];
      open(t("recordPay") + ": " + nm(cust(c)), t("save"),
        field("fA", t("amount") + " (SDG)", '<input id="fA" type="number" inputmode="numeric" min="1" value="' + Math.round(d.a) + '" dir="ltr">') +
        '<div class="field"><span style="font-size:14px;font-weight:500">' + t("payMethod") + '</span><div class="radio-row"><label><input type="radio" name="fM" value="bank" checked> ' + t("bank") + '</label><label><input type="radio" name="fM" value="cash"> ' + t("cashBox") + "</label></div></div>",
        function () {
          var a = parseInt(val("fA"), 10); if (!(a > 0)) return t("errAmt"); if (a > d.a + 1) return t("errDebt")(nf0.format(d.a));
          var left = a;
          d.inv.sort(function (x, y) { return x.t - y.t; }).forEach(function (x) { var use = Math.min(left, x.a); x.s.paid += use; left -= use; });
          S.pays.push({ t: Date.now(), c: c, a: a, m: document.querySelector("input[name=fM]:checked").value });
          toast(t("okPay"));
        });
    },
    expense: function () {
      var cats = Object.keys(t("expCats")).map(function (k) { return { id: k, ar: T.ar.expCats[k], en: T.en.expCats[k] }; });
      open(t("addExp"), t("save"),
        field("fB", t("branch"), '<select id="fB">' + opts(BR, defBranch()) + "</select>") +
        field("fK", t("category"), '<select id="fK">' + opts(cats, "fuel") + "</select>") +
        field("fA", t("amount") + " (SDG)", '<input id="fA" type="number" inputmode="numeric" min="1" value="450000" dir="ltr">') +
        field("fN", t("note"), '<input id="fN" type="text" maxlength="80">'),
        function () { var a = parseInt(val("fA"), 10); if (!(a > 0)) return t("errAmt"); S.exps.push({ t: Date.now(), b: val("fB"), cat: val("fK"), a: a, n: val("fN") }); toast(t("okExp")); });
    }
  };
  main.addEventListener("click", function (e) { var b = e.target.closest("[data-act]"); if (b && ACT[b.getAttribute("data-act")]) ACT[b.getAttribute("data-act")](b); });

  var toastEl = document.getElementById("toast"), toastT;
  function toast(msg) { toastEl.textContent = msg; toastEl.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove("show"); }, 2600); }

  // ---------- chrome ----------
  function applyLang() {
    var html = document.documentElement;
    html.lang = lang; html.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = lang === "ar" ? "نظام إدارة المخزون والمبيعات والمصروفات — نسخة تجريبية" : "Stock, sales & expenses system — demo";
    document.querySelectorAll("[data-t]").forEach(function (el) { var v = t(el.getAttribute("data-t")); if (typeof v === "string") el.textContent = v; });
    ["langBtn", "langBtn2"].forEach(function (id) { var b = document.getElementById(id); b.textContent = t("langOther"); b.lang = lang === "ar" ? "en" : "ar"; });
    var sel = document.getElementById("branchSel");
    sel.innerHTML = '<option value="ALL">' + t("allBranches") + "</option>" + opts(BR, branch);
    sel.value = branch;
    document.getElementById("todayLabel").innerHTML = new Intl.DateTimeFormat(lang === "ar" ? "ar-EG-u-nu-latn" : "en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date());
    var bn = document.getElementById("bottomNav");
    bn.innerHTML = Array.prototype.map.call(document.querySelectorAll("#nav a"), function (a) {
      var v = a.getAttribute("data-view"), key = { dashboard: "navDashS", stock: "navStockS", sales: "navSalesS", owed: "navOwedS", expenses: "navExpS" }[v];
      return '<a href="#' + v + '" data-view="' + v + '">' + a.querySelector("svg").outerHTML + "<span>" + t(key) + "</span></a>";
    }).join("");
  }
  function route(focus) {
    var v = (location.hash || "#dashboard").slice(1); if (VIEWS.indexOf(v) < 0) v = "dashboard";
    document.querySelectorAll("[data-view]").forEach(function (a) { if (a.getAttribute("data-view") === v) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    var h = document.getElementById("viewTitle"); h.textContent = t(TITLES[v]);
    R[v]();
    if (focus) h.focus({ preventScroll: true });
  }

  document.getElementById("branchSel").addEventListener("change", function (e) { branch = e.target.value; route(); });
  document.getElementById("curGroup").addEventListener("click", function (e) {
    var b = e.target.closest("[data-cur]"); if (!b) return; cur = b.getAttribute("data-cur");
    this.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); route();
  });
  function toggleLang() { lang = lang === "ar" ? "en" : "ar"; try { localStorage.setItem(KEY + "-lang", lang); } catch (e) {} applyLang(); route(); }
  document.getElementById("langBtn").addEventListener("click", toggleLang);
  document.getElementById("langBtn2").addEventListener("click", toggleLang);
  document.getElementById("resetBtn").addEventListener("click", function () { S = seed(); save(); route(); toast(t("okReset")); });
  window.addEventListener("hashchange", function () { route(true); window.scrollTo(0, 0); });

  var qs = new URLSearchParams(location.search);
  if (qs.get("lang") === "en" || qs.get("lang") === "ar") lang = qs.get("lang");
  load(); applyLang(); route();
})();
