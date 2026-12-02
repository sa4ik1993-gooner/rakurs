/* Декомпозиция воронки: «откуда деньги с одного лида».
   Каждая строка — путь к деньгам (покупка на вебинаре, акция после вебинара, продажи не пришедшим, допродажи…):
   цепочка шагов с процентами и чек. Выручка с лида = Σ (произведение % шагов × чек).
   Потолок цены лида = выручка с лида × доля маркетинга проекта. Им пользуются fT (цели, пульс, карта, задачи, Хиро).
   Пока таблицу не трогали, строка 1 берётся из старых целей воронки (лид→бронь, бронь→оплата, чек) — расчёт не меняется.
   Подключается после ws.js? Нет — до ws.js: ws.js вызывает decRows/decView. */
const decPct = v => { const n = +String(v == null ? "" : v).replace(",", "."); return isFinite(n) && n > 0 ? n : 0; };
const decConv = r => { const f = (r.s || []).filter(s => decPct(s[1])); return f.length ? f.reduce((a, s) => a * decPct(s[1]) / 100, 1) : 0; };
const decRows = f => f && f.dec && Array.isArray(f.dec.rows) && f.dec.rows.length ? f.dec.rows : null;
/* строки по умолчанию — из старых целей воронки, чтобы ничего не поменялось, пока человек не правит */
/* Перший шлях — з того, як продає ця воронка (f.sale): консультація, дзвінок, запис… Вебінарний — лише для вебінарних воронок (Дмитрій, 02.12.2026). */
const DEC_WEB = ["web", "autoweb", ""];
const decCap = x => x ? x.charAt(0).toUpperCase() + x.slice(1) : x;
function decBase(f){ const sp = typeof saleGet === "function" ? saleGet(f.sale) : null;
  if (!sp || DEC_WEB.includes(f.sale || "")) return [{n:L("Купили на вебінарі","Купили на вебинаре"), s:[[L("Лід → бронювання","Лид → бронь"), f.tg.l2b], [L("Бронювання → оплата","Бронь → оплата"), f.tg.b2p]], c:f.tg.check}];
  const st = String(sp.steps || "").split("→").map(x => x.trim()).filter(Boolean), pre = /^(реклама|лендинг|сайт|квіз|квиз|картка товару|карточка товара)$/i;
  let i = 0; while (i < st.length - 1 && pre.test(st[i])) i++;   /* перший крок після реклами й лендингу — це лід */
  const after = st.slice(i + 1), nodes = [L("Лід","Лид"), ...after];
  const steps = after.length ? after.map((x, j) => [decCap(nodes[j]) + " → " + x, ""]) : [[L("Лід → оплата","Лид → оплата"), f.tg.b2p]];
  if (steps.length === 2) { steps[0][1] = f.tg.l2b; steps[1][1] = f.tg.b2p; } else if (steps.length === 1) steps[0][1] = steps[0][1] || f.tg.b2p;
  return [{n:sp.name, s:steps, c:f.tg.check}]; }
/* Старий шаблон «Купили на вебінарі» у невебінарній воронці — замінюємо на шлях її продажу (відсотки й чек лишаємо). */
function decFixBase(f){ const r = decRows(f); if (!r || DEC_WEB.includes(f.sale || "") || !(typeof saleGet === "function" && saleGet(f.sale))) return;
  const r0 = r[0], web = ["Купили на вебінарі", "Купили на вебинаре"];
  if (!r0 || !web.includes(r0.n) || r0.s.length !== 2 || r0.s[0][0] !== "Лід → бронювання" && r0.s[0][0] !== "Лид → бронь") return;
  const b = decBase(f)[0]; r0.n = b.n; if (b.s.length === 2) { r0.s[0][0] = b.s[0][0]; r0.s[1][0] = b.s[1][0]; } else r0.s = b.s.map((x, j) => [x[0], (r0.s[j] || [])[1] || x[1]]); }
const decOf = f => { if (decRows(f)) { decFixBase(f); decLtv(f); } return decRows(f) || decBase(f); };
/* шаблоны: проценты новых строк пустые — их заполняет человек или Хиро из продаж, выдуманных цифр нет */
const DEC_TPL = () => ({
  web: [L("Вебінар","Вебинар"), f => [decBase(f)[0],
    {n:L("Акція після вебінару","Акция после вебинара"), s:[[L("Були на вебінарі, не купили","Были на вебинаре, не купили"), ""], [L("Купили на акції","Купили на акции"), ""]], c:""},
    {n:L("Продажі тим, хто не прийшов","Продажи тем, кто не пришел"), s:[[L("Не прийшли на вебінар","Не пришли на вебинар"), ""], [L("Купили з розсилки чи дзвінка","Купили из рассылки или звонка"), ""]], c:""},
    {n:L("Допродажі покупцям","Допродажи купившим"), s:[[L("Купили будь-що","Купили что-нибудь"), ""], [L("Докупили","Докупили"), ""]], c:""}]],
  form: [L("Лід-форма → дзвінок","Лид-форма → звонок"), f => [{n:L("Продаж після дзвінка","Продажа после звонка"), s:[[L("Лід → додзвонилися","Лид → дозвонились"), ""], [L("Дзвінок → оплата","Звонок → оплата"), ""]], c:f.tg.check}]],
  cons: [L("Консультація","Консультация"), f => [{n:L("Продаж на консультації","Продажа на консультации"), s:[[L("Лід → записались","Лид → записались"), ""], [L("Прийшли","Пришли"), ""], [L("Купили","Купили"), ""]], c:f.tg.check}]],
  shop: [L("Магазин","Магазин"), f => [{n:L("Замовлення","Заказ"), s:[[L("Лід → замовлення","Лид → заказ"), ""]], c:f.tg.check}, {n:L("Повторні покупки","Повторные покупки"), s:[[L("Купили ще раз","Купили еще раз"), ""]], c:""}]],
});
/* итог по таблице. r.on === false — путь не считается (галочка); f.dec.fee — комиссии, % от выручки (эквайринг, рассрочка) */
const decOn = r => r && r.on !== false;
/* Комиссий в декомпозиции нет (Дмитрий, 02.12.2026): они уже внутри доли выручки на рекламу и у каждого источника свои. Старое f.dec.fee не учитывается. */
const decFee = () => 0;
/* ROAS по плану = 100 / доля выручки на рекламу (Дмитрий, 02.12.2026): таргетологу или агентству могут не показывать выручку — заказчик с ним согласовывает ROAS */
const decRoas = share => +share > 0 ? Math.round(10000 / +share) / 100 : 0, decRoasT = r => r ? String(r).replace(".", ",") : "";
function decCalc(f, p){ const rows = decOf(f), share = (+p.tg.share || 0) / 100;
  const per = rows.map(r => decOn(r) ? decConv(r) * decPct(r.c) : 0), gross = per.reduce((a, b) => a + b, 0), fee = decFee(f), rpl = gross * (1 - fee / 100);
  const r0 = rows[0] || {s:[]};
  return {rows, per, gross, fee, rpl, share, cap:rpl * share, conv1:decConv(r0), c1:decPct(r0.c) * (1 - fee / 100)}; }
/* первая правка — таблица становится своей у воронки; строка 1 держит старые поля целей в согласии */
function decOwn(f){ if (!decRows(f)) f.dec = {rows:JSON.parse(JSON.stringify(decBase(f)))}; decFixBase(f); decLtv(f); return f.dec.rows; }
/* Допродажи из целей воронки (tg.ltv, % к первой оплате) — отдельной строкой таблицы, иначе своя таблица их теряла (26.11: 3,60 $ вместо 5,04 $) */
function decLtv(f){ const d = f && f.dec; if (!d || !Array.isArray(d.rows) || d.ltvDone) return; d.ltvDone = 1; const v = decPct((f.tg || {}).ltv), r0 = d.rows[0]; if (!v || !r0) return;
  d.rows.push({k:"up", n:L("Допродажі покупцям","Допродажи купившим"), s:[[L("Купили (рядок 1)","Купили (строка 1)"), Math.round(decConv(r0) * 10000) / 100], [L("Докупили","Докупили"), v]], c:decPct(r0.c) || ""}); }
function decSync(f){ const r = (decRows(f) || [])[0]; if (!r) return; if (decPct(r.c)) f.tg.check = decPct(r.c); if (r.s.length >= 2) { if (decPct(r.s[0][1])) f.tg.l2b = decPct(r.s[0][1]); if (decPct(r.s[1][1])) f.tg.b2p = decPct(r.s[1][1]); } }
/* пути, которые можно добавить: проценты пустые — их вписывает человек или Хиро из продаж, выдуманных цифр нет */
const DEC_ADD = f => [
  ["web", L("Купили на вебінарі без броні","Купили на вебинаре без брони"), [[L("Прийшли на вебінар","Пришли на вебинар"), ""], [L("Купили без броні","Купили без брони"), ""]], f.tg.check],
  ["noshow", L("Не були на вебінарі","Не были на вебинаре"), [[L("Не прийшли","Не пришли"), ""], [L("Купили з розсилки чи дзвінка","Купили из рассылки или звонка"), ""]], f.tg.check],
  ["promo", L("Акція","Акция"), [[L("Отримали акцію","Получили акцию"), ""], [L("Купили на акції","Купили на акции"), ""]], ""],
  ["push", L("Дожимна воронка","Дожимная воронка"), [[L("Потрапили в дожим","Попали в дожим"), ""], [L("Купили","Купили"), ""]], f.tg.check],
  ["up", L("Допродажі","Допродажи"), [[L("Купили (рядок 1)","Купили (строка 1)"), ""], [L("Докупили","Докупили"), ""]], ""],
  ["own", L("Свій шлях","Свой путь"), [["", ""]], ""]];
/* сколько людей после каждого шага из 1 000 лидов */
const decPeople = r => { let cur = 1000; return (r.s || []).map(s => { if (decPct(s[1])) cur = cur * decPct(s[1]) / 100; return decPct(s[1]) ? cur : null; }); };
const decN = v => v == null ? "—" : v >= 10 ? num(Math.round(v)) : dec(v, 1);
const decMoney = v => (v >= 100 ? num(Math.round(v)) : dec(v)) + " $";

/* «Декомпозиція» одной таблицей, как в Excel (Дмитрий, 01.12.2026: «компактно, заполняешь поля — сразу пересчитывает, и сразу выводы»).
   Сверху строка исходных: план оплат, доля на рекламу (общая для проекта), комиссии. Ниже пути к деньгам с шагами (+ крок).
   Справа — выводы, пересчитываются на каждый ввод (decLive). */
function decView(f, p){ if (decRows(f)) decLtv(f); const x = decCalc(f, p), d = f.dec || {};
  const cell = (key, val, ph, lab, unit) => `<label class="dsg__c"><span>${lab}</span><span class="dsg__v"><input class="dsin" data-dec="${key}" value="${esc(String(val == null ? "" : val))}" inputmode="decimal" placeholder="${ph}" aria-label="${esc(lab)}">${unit ? `<i>${unit}</i>` : ""}</span></label>`;
  const strip = `<div class="dsg">${cell("g:pay", f.tg.pay, "0", L("План оплат на місяць","План оплат в месяц"), "")}
    ${cell("g:share", p.tg.share, "25", L("Частка виручки на рекламу","Доля выручки на рекламу") + " " + hint(L("Спільна для всіх воронок проєкту. Ціль ліда = виручка з 1 ліда × ця частка.","Общая для всех воронок проекта. Цель лида = выручка с 1 лида × эта доля.")), "%")}
    ${cell("g:roas", decRoasT(decRoas(p.tg.share)), "4", "ROAS " + hint(L("Скільки виручки дає 1 $ реклами: 100 / частку на рекламу. Змінюєте одне — друге перераховується. Погодьте його з власником бізнесу чи замовником — особливо якщо виручку вам не показують.","Сколько выручки дает 1 $ рекламы: 100 / долю на рекламу. Меняете одно — второе пересчитывается. Согласуйте его с владельцем бизнеса или заказчиком — особенно если выручку вам не показывают.")), "×")}</div>`;
  const stepH = (r, i) => { const pp = decPeople(r); return r.s.map((s, j) => `<tr class="dsh__st${decOn(r) ? "" : " is-off"}"><td class="dsh__nm"><i>→</i><input class="dsin dsin--t" data-dec="${i}:s:${j}:0" value="${esc(s[0])}" placeholder="${L("що сталося","что произошло")}" aria-label="${L("Крок","Шаг")}">${r.s.length > 1 ? `<button type="button" class="dsx" data-act="decDelStep" data-i="${i}" data-j="${j}" aria-label="${L("Прибрати крок","Убрать шаг")}">${ico("close")}</button>` : ""}</td>
      <td class="n"><input class="dsin" data-dec="${i}:s:${j}:1" value="${esc(String(s[1] == null ? "" : s[1]))}" inputmode="decimal" placeholder="—" aria-label="${L("Конверсія, %","Конверсия, %")}"></td>
      <td class="n num" id="dec-p${i}-${j}">${decN(pp[j])}</td><td></td><td></td></tr>`).join(""); };
  const rowH = (r, i, rows) => `<tr class="dsh__path${decOn(r) ? "" : " is-off"}"><td class="dsh__nm"><input type="checkbox" data-dec="${i}:on"${decOn(r) ? " checked" : ""} aria-label="${L("Рахувати цей шлях","Считать этот путь")}"><span class="decno">${i + 1}</span><input class="dsin dsin--t dsin--b" data-dec="${i}:n" value="${esc(r.n)}" placeholder="${L("Як лід приносить гроші","Как лид приносит деньги")}" aria-label="${L("Назва шляху","Название пути")}">${rows.length > 1 ? `<button type="button" class="dsx" data-act="decDelRow" data-i="${i}" aria-label="${L("Прибрати шлях","Убрать путь")}">${ico("trash")}</button>` : ""}</td>
      <td></td><td></td>
      <td class="n"><input class="dsin" data-dec="${i}:c" value="${esc(String(r.c == null ? "" : r.c))}" inputmode="decimal" placeholder="0" aria-label="${L("Чек, $","Чек, $")}"></td>
      <td class="n num" id="dec-v${i}"><b>${decOn(r) && x.per[i] ? decMoney(x.per[i] * 1000) : "—"}</b></td></tr>
    ${stepH(r, i)}<tr class="dsh__add"><td colspan="5"><button type="button" class="dsadd" data-act="decAddStep" data-i="${i}">${ico("plus")} ${L("крок","шаг")}</button></td></tr>`;
  return `<div class="dsgrid"><div class="panel decp dsp"><div class="row sp"><span class="tag">${L("Декомпозиція: звідки гроші з 1 000 лідів","Декомпозиция: откуда деньги с 1 000 лидов")}</span>${hint(L("Кожен рядок — шлях до грошей. Відсоток кроку — від попереднього кроку, перший — від лідів. Галочка — рахувати шлях чи ні. Усе перераховується одразу.","Каждая строка — путь к деньгам. Процент шага — от предыдущего шага, первый — от лидов. Галочка — считать путь или нет. Все пересчитывается сразу."))}</div>
    ${strip}
    <div class="tw dsh"><table><thead><tr><th>${L("Етап","Этап")}</th><th class="n">${L("Конв., %","Конв., %")}</th><th class="n">${L("Людей","Людей")}</th><th class="n">${L("Чек, $","Чек, $")}</th><th class="n">${L("Виручка","Выручка")}</th></tr></thead>
    <tbody><tr class="dsh__lead"><td>${L("Ліди","Лиды")}</td><td></td><td class="n num">1 000</td><td></td><td></td></tr>
    ${x.rows.map(rowH).join("")}
    <tr class="dsh__tot"><td>${L("Разом","Итого")}<small id="dec-fee">${x.fee && x.gross ? " · " + L("комісії − ","комиссии − ") + decMoney(x.gross * 1000 * x.fee / 100) : ""}</small></td><td></td><td></td><td></td><td class="n num" id="dec-tot">${x.rpl ? decMoney(x.rpl * 1000) : "—"}</td></tr></tbody></table></div>
    <div class="dect__more"><span class="sub">${L("Додати шлях:","Добавить путь:")}</span>${DEC_ADD(f).map(a => `<button type="button" class="chip" data-act="decAddRow" data-v="${a[0]}">${ico("plus")} ${a[1]}</button>`).join("")}</div></div>
    <aside class="panel dsc" aria-live="polite"><span class="tag">${L("Висновки","Выводы")}</span><div id="dec-sum">${decSumH(x, p, f)}</div></aside></div>`; }
/* выводы: цифры наверху, ниже — что из них следует (пересчёт на каждый ввод) */
/* подпись цены лида по периоду «Пульсу» (Дмитрий, 02.12: «не "лід зараз", а "лід сьогодні"») */
const decCplL = () => typeof PR === "undefined" || PR.mode === "t" ? L("Лід сьогодні","Лид сегодня") : PR.mode === "y" ? L("Лід вчора","Лид вчера") : L("Лід за ","Лид за ") + ((typeof prRange === "function" && prRange().span) || "") + L(" дн."," дн.");
function decSumH(x, p, f){ const fact = f && typeof geFact === "function" ? geFact(p, f) : null, cpl = fact && fact.cpl > 0 ? fact.cpl : 0, roas = cpl && x.rpl ? x.rpl / cpl : 0, pt = f && typeof decPilot === "function" ? decPilot(f, p) : null;
  const k = (t, v, cls, h) => `<div${cls ? ` class="${cls}"` : ""}><dt>${t}${h ? " " + hint(h) : ""}</dt><dd class="num">${v}</dd></div>`, M = v => decMoney(v), pc = v => Math.round(v) + "%";
  const out = [];
  if (!x.rpl) out.push(["bad", L("Заповни відсотки й чек хоча б в одному шляху — без цього ціль ліда не порахувати.","Заполни проценты и чек хотя бы в одном пути — без этого цель лида не посчитать.")]);
  else {
    out.push(["", L("Ціль ліда ","Цель лида ") + `<b>${M(x.cap)}</b>` + L(" = з 1 ліда "," = с 1 лида ") + M(x.rpl) + " × " + pc(x.share * 100) + L(" на рекламу."," на рекламу.")]);
    if (x.share) out.push(["", L("ROAS план ","ROAS план ") + `<b>${decRoasT(decRoas(x.share * 100))}</b>` + L(": кожен 1 $ реклами має принести ",": каждый 1 $ рекламы должен принести ") + M(1 / x.share) + L(" виручки. Погодьте його з власником бізнесу чи замовником."," выручки. Согласуйте его с владельцем бизнеса или заказчиком.")]);
    if (cpl) out.push(cpl <= x.cap ? ["ok", decCplL() + " " + M(cpl) + L(" — у межах цілі, запас "," — в пределах цели, запас ") + pc((1 - cpl / x.cap) * 100) + L(". Реклама забирає ",". Реклама забирает ") +pc(cpl / x.rpl * 100) + L(" виручки."," выручки.")]
      : ["bad", decCplL() + " " + M(cpl) + L(" — дорожче цілі на "," — дороже цели на ") + pc((cpl / x.cap - 1) * 100) + L(": реклама забирає ",": реклама забирает ") + pc(cpl / x.rpl * 100) + L(" виручки замість "," выручки вместо ") + pc(x.share * 100) + "."]);
    const t = typeof fT === "function" ? fT(f, p) : null;
    if (t && t.pay > 0 && t.leads > 0) out.push(["", L("На ","На ") + num(t.pay) + L(" оплат на місяць треба "," оплат в месяц нужно ") + `<b>${num(Math.round(t.leads))}</b>` + L(" лідів і бюджет "," лидов и бюджет ") + `<b>${M(t.leads * x.cap)}</b>` + L(" за ціною цілі"," по цене цели") + (cpl ? L(", за нинішньою ціною — ",", по нынешней цене — ") + M(t.leads * cpl) : "") + L(". Виручка ~",". Выручка ~") + M(t.leads * x.rpl) + "."]);
    const on = x.rows.map((r, i) => ({r, v:x.per[i]})).filter(z => z.v > 0);
    if (on.length > 1) { const b = on.sort((a, c) => c.v - a.v)[0]; out.push(["", L("Найбільше грошей дає «","Больше всего денег дает «") + esc(b.r.n || "—") + "» — " + pc(b.v / x.gross * 100) + L(" виручки."," выручки.")]); }
    /* самый сильный рычаг: +10% к конверсии одного шага поднимает выручку его пути на 10% */
    let best = null; x.rows.forEach((r, i) => { if (!decOn(r) || !x.per[i]) return; (r.s || []).forEach(s => { if (!decPct(s[1])) return; const dv = x.per[i] * 0.1 * (1 - x.fee / 100) * x.share; if (!best || dv > best.dv) best = {dv, s:s[0], n:r.n}; }); });
    if (best && best.dv >= 0.01) out.push(["", L("Найсильніший важіль — крок «","Самый сильный рычаг — шаг «") + esc(best.s || "—") + "» (" + esc(best.n || "") + L("): +10% до його конверсії піднімуть ціль ліда на ","): +10% к его конверсии поднимут цель лида на ") + M(best.dv) + "."]); }
  const empty = x.rows.reduce((n, r) => n + (decOn(r) ? (r.s || []).filter(s => !decPct(s[1])).length + (decPct(r.c) ? 0 : 1) : 0), 0);
  if (empty) out.push(["warn", L("Не заповнено полів: ","Не заполнено полей: ") + empty + L(" — ці шляхи поки дають 0 $."," — эти пути пока дают 0 $.")]);
  return `<dl class="dsc__k">${k(L("З 1 ліда","С 1 лида"), x.rpl ? M(x.rpl) : "—")}${k(L("Ціль ліда","Цель лида"), x.cap ? M(x.cap) : "—", "dsc__cap")}${k(L("ROAS план","ROAS план"), x.share ? decRoasT(decRoas(x.share * 100)) + "×" : "—")}
    ${cpl ? k(decCplL(), M(cpl), cpl <= x.cap ? "dsc__ok" : "dsc__bad", fact.label) : ""}
    ${roas ? k(L("Окупність","Окупаемость"), "×" + dec(roas, 1), roas >= 1 ? "dsc__ok" : "dsc__bad", L("Виручка з ліда за всіма шляхами ÷ ціна ліда за той самий період. Менше ×1 — реклама дорожча за гроші, які приносить.","Выручка с лида по всем путям ÷ цена лида за тот же период. Меньше ×1 — реклама дороже денег, которые приносит.")) : ""}</dl>
    <ul class="dsc__l">${out.map(o => `<li${o[0] ? ` class="is-${o[0]}"` : ""}>${o[1]}</li>`).join("")}</ul>
    ${pt ? `<p class="sub decsum__pl">${pt}</p>` : ""}`; }
/* живой пересчёт без перерисовки экрана — фокус в поле не теряется */
function decLive(f, p){ const x = decCalc(f, p);
  x.rows.forEach((r, i) => { const v = $("dec-v" + i); if (v) v.innerHTML = "<b>" + (decOn(r) && x.per[i] ? decMoney(x.per[i] * 1000) : "—") + "</b>"; decPeople(r).forEach((n, j) => { const el = $("dec-p" + i + "-" + j); if (el) el.textContent = decN(n); }); });
  const fe = $("dec-fee"); if (fe) fe.textContent = x.fee && x.gross ? " · " + L("комісії − ","комиссии − ") + decMoney(x.gross * 1000 * x.fee / 100) : "";
  const tt = $("dec-tot"); if (tt) tt.textContent = x.rpl ? decMoney(x.rpl * 1000) : "—";
  const sm = $("dec-sum"); if (sm) sm.innerHTML = decSumH(x, p, f); const c = $("w-calc"); if (c) c.innerHTML = calcF(f, p); decPilotPush(f, p); }
document.addEventListener("input", e => { const t = e.target; if (!t.dataset || t.dataset.dec == null || !own()) return; const f = F(), p = P(); if (!f || !p) return;
  const k = t.dataset.dec.split(":");
  if (k[0] === "g") { const v = Math.max(0, +String(t.value).replace(",", ".") || 0); if (k[1] === "pay") f.tg.pay = v; else if (k[1] === "share") { p.tg.share = Math.min(100, v); const ri = document.querySelector('[data-dec="g:roas"]'); if (ri) ri.value = decRoasT(decRoas(p.tg.share)); }
    else if (k[1] === "roas") { if (!(v >= 1)) return; /* ROAS < 1 — реклама дороже выручки, долю > 100% не ставим */ p.tg.share = Math.round(10000 / v) / 100; const si = document.querySelector('[data-dec="g:share"]'); if (si) si.value = String(p.tg.share).replace(".", ","); }
    save(); decLive(f, p); return; }
  const rows = decOwn(f);
  if (k[0] === "fee") { if (k[1] === "on") { f.dec.feeOn = t.checked; t.closest("tr").classList.toggle("is-off", !t.checked); } else { f.dec.fee = t.value; f.dec.feeOn = true; } save(); decLive(f, p); return; }
  const r = rows[+k[0]]; if (!r) return;
  if (k[1] === "on") { r.on = t.checked; const tr = t.closest("tr"); for (let el = tr; el && !(el !== tr && el.classList.contains("dsh__path")); el = el.nextElementSibling) el.classList.toggle("is-off", !t.checked); }
  else if (k[1] === "n") r.n = t.value; else if (k[1] === "c") r.c = t.value; else if (k[1] === "s") { const s = r.s[+k[2]]; if (s) s[+k[3]] = t.value; }
  decSync(f); save(); decLive(f, p); });
Object.assign(ACT, {
  decTpl(d){ const f = F(); if (!f) return false; const t = DEC_TPL()[d.v]; if (!t) return false; f.dec = {tpl:d.v, rows:JSON.parse(JSON.stringify(t[1](f)))}; decSync(f); save(); },
  decAddRow(d){ const f = F(), p = P(); if (!f) return false; const rows = decOwn(f), a = DEC_ADD(f).find(z => z[0] === d.v) || DEC_ADD(f).slice(-1)[0], s = JSON.parse(JSON.stringify(a[2]));
    if (a[0] === "up" && rows[0]) s[0][1] = Math.round(decConv(rows[0]) * 10000) / 100;
    rows.push({k:a[0], n:a[0] === "own" ? "" : a[1], s, c:a[3] || ""}); save(); if (p) decPilotPush(f, p); },
  decDelRow(d){ const f = F(), p = P(); if (!f) return false; const rows = decOwn(f); if (rows.length > 1) { rows.splice(+d.i, 1); decSync(f); } save(); if (p) decPilotPush(f, p); },
  decAddStep(d){ const f = F(); if (!f) return false; const r = decOwn(f)[+d.i]; if (r) r.s.push(["", ""]); save(); },
  decDelStep(d){ const f = F(); if (!f) return false; const r = decOwn(f)[+d.i]; if (r && r.s.length > 1) r.s.splice(+d.j, 1); decSync(f); save(); const p = P(); if (p) decPilotPush(f, p); },
});

/* Цель лида автопилота = итог декомпозиции (Дмитрий, 26.11: «должно задаваться автоматически из декомпозиции»).
   f.dec.autoT: true — цель в автопилоте обновляется сама при правке таблицы; false — человек поставил свою в автопилоте.
   Пока не решено (старые воронки): если в автопилоте уже стоит другое число — считаем его ручным, ничего молча не меняем. */
const decT = (f, p) => Math.round((fT(f, p).cap || 0) * 100) / 100;
function decZone(f, p){ const st = typeof PL !== "undefined" ? PL.st[p.id] : null, zs = st && st.ok && st.settings && Array.isArray(st.settings.zones) ? st.settings.zones : null; return zs ? zs.find(z => z.fid === f.id) || null : null; }
function decAuto(f, p){ const d = f.dec || {}; if (d.autoT != null) return !!d.autoT; const z = decZone(f, p); return !z || Math.abs((+z.target_cpl || 0) - decT(f, p)) < 0.01; }
function decPilot(f, p){ const z = decZone(f, p); if (!z) return ""; const T = decT(f, p), cur = +z.target_cpl || 0;
  if (decAuto(f, p)) return L("Автопілот бере ціль ліда звідси: ","Автопилот берет цель лида отсюда: ") + dec(T) + " $.";
  return L("В автопілоті ціль поставлено вручну: ","В автопилоте цель поставлена вручную: ") + dec(cur) + ` $. <button type="button" class="btn btn--sm btn--text" data-act="decUseT" data-p="${p.id}" data-f="${f.id}">${L("Брати звідси: ","Брать отсюда: ") + dec(T)} $</button>`; }
let DEC_PT = 0;
function decPilotPush(f, p){ clearTimeout(DEC_PT); DEC_PT = setTimeout(() => {
  const st = typeof PL !== "undefined" ? PL.st[p.id] : null, z = decZone(f, p), T = decT(f, p); if (!st || !st.admin || !z || !(T > 0) || !decAuto(f, p) || Math.abs((+z.target_cpl || 0) - T) < 0.01) return;
  if (f.dec) f.dec.autoT = true; save();
  if (!PL.edit[p.id]) PL.edit[p.id] = plDefaults(p, st.settings); const ez = (PL.edit[p.id].zones || []).find(q => q.fid === f.id); if (ez) ez.target_cpl = T;
  ACT.plSave({p:p.id}).then(() => toast(L("Ціль ліда в автопілоті: ","Цель лида в автопилоте: ") + dec(T) + L(" $ — з декомпозиції"," $ — из декомпозиции"))); }, 1500); }
ACT.decUseT = d => { const p = (W.projs || []).find(x => x.id === d.p), f = p && p.funnels.find(x => x.id === d.f); if (!f) return false; decOwn(f); f.dec.autoT = true; save(); decPilotPush(f, p); };
