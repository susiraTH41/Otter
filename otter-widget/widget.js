// นากทะเลลอยน้ำ: วาดแบน ๆ จากโมเดล 3D ตัวเดิม แตะปุ่มแล้วเปลี่ยนท่า
const settingsOf = ctx => ctx.settings ?? Object.fromEntries(Object.entries(widget.settings).map(([key, s]) => [key, s.default]));
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const pin = (root, ...kids) => ZStack({ align: "topLeading", ...FULL, frameAlign: "topLeading", ...root }, kids);
const box = (x, y, w, h, ...kids) => ZStack({ align: "topLeading", width: w, height: h, frameAlign: "topLeading", offset: { x, y } }, kids);
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => { const p = {}; for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(new Date(when))) p[type] = +value; return dayAt(p.year, p.month, p.day); };
const sayDay = (day, locale, options) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const hourOf = ctx => Number(formatOf("en-US", { timeZone: ctx.timeZone, hour: "numeric", hourCycle: "h23" }).format(new Date(ctx.now)));

// สี: กลางวันทะเลสว่าง กลางคืนทะเลมืด
const NIGHT = { sky: "#0B2F3A", sea: "#14505F", foam: "#2B7383", ink: "#E8F7F8", gray: "#E8F7F8C8" };
const pair = (light, dark) => ({ light, dark });
const DAYTIME = { sky: pair("#A5DDE2", NIGHT.sky), sea: pair("#63C1CC", NIGHT.sea), foam: pair("#A5DDE2", NIGHT.foam), ink: pair("#062C34", NIGHT.ink), gray: pair("#062C34CC", NIGHT.gray) };
const FUR = "#8A5A3E", FAR = "#6E4630", PAW = "#563626", CREAM = "#EED5A8", MUZZLE = "#FFF4DE", DARK = "#24140E", ROCK = "#8FA6B1", BAND = "#E4ECEB", KELP = "#5F7F22";

// ตัวนากอยู่บนผืน 200 x 110 เส้นน้ำอยู่ที่ y = 74
const AW = 200, AH = 110, SEA = 74;
const P = (...steps) => steps.map(([c, ...n]) => [c, ...n.map((v, i) => (i % 2 ? v / AH : v / AW))]);
const oval = (cx, cy, rx, ry, deg = 0) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), k = 0.5523, q = (x, y) => [cx + x * rx * c - y * ry * s, cy + x * rx * s + y * ry * c];
  return P(["M", ...q(1, 0)], ["C", ...q(1, k), ...q(k, 1), ...q(0, 1)], ["C", ...q(-k, 1), ...q(-1, k), ...q(-1, 0)], ["C", ...q(-1, -k), ...q(-k, -1), ...q(0, -1)], ["C", ...q(k, -1), ...q(1, -k), ...q(1, 0)], ["Z"]); };
const TILT = 18 * Math.PI / 180, HX = 160, HY = 47;
const onFace = (x, y) => [HX + x * Math.cos(TILT) - y * Math.sin(TILT), HY + x * Math.sin(TILT) + y * Math.cos(TILT)];
const faceOval = (x, y, rx, ry) => oval(...onFace(x, y), rx, ry, 18);

const otter = (pose, asleep, s) => {
  const size = { width: AW * s, height: AH * s }, fill = (d, color, o = {}) => Path({ d, fill: color, ...size, ...o }), pen = (d, color, w, o = {}) => Path({ d, stroke: color, lineWidth: w * s, lineCap: "round", ...size, ...o });
  const move = { animation: { curve: "bouncy", duration: 0.7, value: pose } }, arm = (x, y, cx, cy, tx, ty, color, id) => [pen(P(["M", x, y], ["Q", cx, cy, tx, ty]), color, 12, { id, ...move }), fill(oval(tx, ty, 7.5, 7), PAW, { id: id + "Paw", ...move })];
  const back = pose === "roll", up = pose === "toss", rub = pose === "rub", wave = pose === "wave", swim = pose === "swim", shut = asleep || rub || back;
  const feet = swim ? [[36, 52, -62], [62, 40, 4]] : [[44, 44, -24], [60, 41, 2]];
  const far = rub ? [150, 80, 172, 84, 171, 67] : up ? [124, 54, 96, 48, 86, 28] : [124, 54, 98, 54, 88, 38];
  const near = rub ? [126, 62, 134, 74, 146, 60] : up ? [127, 62, 122, 56, 120, 32] : wave ? [126, 62, 116, 44, 121, 17] : [126, 64, 116, 64, 111, 40];
  return ZStack({ align: "topLeading", ...size, label: asleep ? "นากทะเลหลับอยู่" : "นากทะเลลอยน้ำ" },
    pen(P(["M", 58, 74], ["Q", 34, 76, 10, swim ? 60 : 66]), FUR, 11),
    back ? null : fill([...oval(feet[0][0], feet[0][1], 8, 18, feet[0][2])], PAW, { id: "footFar", ...move }),
    back ? null : fill(oval(feet[1][0], feet[1][1], 8.5, 19, feet[1][2]), PAW, { id: "footNear", ...move }),
    back || rub ? null : arm(...far, FAR, "far"),
    fill(P(["M", 40, 72], ["C", 48, back ? 36 : 48, 70, back ? 28 : 38, 96, back ? 28 : 38], ["C", 124, back ? 28 : 38, 146, 42, 156, 62], ["C", 158, 84, 140, 96, 100, 96], ["C", 66, 96, 40, 92, 40, 72], ["Z"]), FUR),
    pen(P(["M", 66, back ? 36 : 45], ["Q", 76, 60, 73, 84], ["M", 84, back ? 30 : 40], ["Q", 95, 58, 91, 86]), KELP, 5),
    fill([...faceOval(-19, -17, 6.5, 6.5), ...faceOval(19, -17, 6.5, 6.5)], FUR),
    fill(faceOval(0, 0, 26, 24), CREAM),
    [fill(faceOval(0, 9, 14, 11), MUZZLE),
      shut ? pen(P(["M", ...onFace(-15, 0)], ["Q", ...onFace(-10, 4), ...onFace(-6, 0)], ["M", ...onFace(6, 0)], ["Q", ...onFace(10, 4), ...onFace(15, 0)]), DARK, 2) : fill([...faceOval(-11, -1, 3.8, 4.2), ...faceOval(11, -1, 3.8, 4.2)], DARK),
      fill(faceOval(0, 5, 4.6, 3.3), DARK),
      pen(P(["M", ...onFace(-6, 11)], ["Q", ...onFace(-3, 15), ...onFace(0, 11)], ["Q", ...onFace(3, 15), ...onFace(6, 11)]), DARK, 1.4)],
    back ? null : ZStack({ align: "topLeading", ...size, id: "stone", offset: { x: 0, y: up ? -19 * s : 0 }, ...move }, fill(oval(100, 30, 11, 10), ROCK), pen(P(["M", 91, 32], ["Q", 100, 25, 109, 28]), BAND, 3)),
    back ? null : arm(...near, FAR, "near"), rub ? arm(...far, FAR, "far") : null);
};

const FRESH = 60000, POSES = ["wave", "rub", "swim", "roll"];
const WORD = { toss: "หินลอย!", catch: "รับได้!", wave: "สวัสดี!", rub: "ถูแก้ม", swim: "ว่ายน้ำ", roll: "กลิ้งตัว", float: "ลอยเล่น", sleep: "หลับอยู่" };
const WORD_OF = { wave: "โบกมือ", rub: "ถูแก้ม", swim: "ว่ายน้ำ", roll: "กลิ้งตัว" };
const poseOf = ctx => (ctx.state.pose && ctx.now - ctx.state.at < FRESH ? ctx.state.pose : "float");
const setPose = (ctx, pose) => { ctx.state.pose = pose; ctx.state.at = ctx.now; };

widget = {
  layout: 2,
  settings: { name: { title: "ชื่อ", type: "text", default: "นากทะเล" } },
  initialState: { pose: "", at: 0, log: {} }, // log: จำนวนครั้งที่รับหินได้ในแต่ละวัน
  refreshMinutes: 360,
  leftOut: { small: ["pose"], medium: ["next"], large: ["next"], extraLarge: ["next"] },
  timeline(ctx) {
    const d = new Date(ctx.now), at = (n, h) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, h).getTime() + 1000;
    return [ctx.state.at + FRESH + 1000, at(0, 6), at(0, 21), at(1, 0), at(1, 6), at(1, 21)].filter(t => t > ctx.now).sort((a, b) => a - b).map(t => ({ at: t, state: {} }));
  },
  actions: {
    toss(ctx) {
      if (poseOf(ctx) !== "toss") return setPose(ctx, "toss");
      const today = dayOf(ctx.now, ctx.timeZone), log = ctx.state.log;
      log[today] = (log[today] ?? 0) + 1;
      for (const key of Object.keys(log)) if (+key < today - 13) delete log[key];
      setPose(ctx, "catch");
    },
    pose(ctx, args) { setPose(ctx, poseOf(ctx) === args.pose ? "" : args.pose); },
    next(ctx) { setPose(ctx, POSES[(POSES.indexOf(poseOf(ctx)) + 1) % POSES.length]); },
  },
  extraWide: ctx => widget.render(ctx),
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.family, pose = poseOf(ctx), hour = hourOf(ctx), night = hour >= 21 || hour < 6, asleep = night && pose === "float";
    const C = night ? NIGHT : DAYTIME, name = settingsOf(ctx).name || "นากทะเล", word = WORD[asleep ? "sleep" : pose], today = dayOf(ctx.now, ctx.timeZone), log = ctx.state.log, n = log[today] ?? 0;
    const t = (s, font, weight = "regular", o = {}) => Text(String(s), { font, weight, color: C.ink, lineLimit: 1, ...o }), wide = { maxWidth: "infinity", frameAlign: "leading" };
    const main = (w, h) => Button({ action: "toss" }, t(pose === "toss" ? "รับหิน" : "โยนหิน", h > 40 ? 17 : 15, "semibold", { color: C.sky, background: C.ink, clip: "capsule", width: w, height: h }));
    const poses = (w, h, names = ["โบกมือ", "ถูแก้ม", "ว่ายน้ำ", "กลิ้งตัว"]) => POSES.map((p, i) => Button({ action: "pose", args: { pose: p }, label: pose === p ? "กำลัง" + WORD_OF[p] : WORD_OF[p] }, t(names[i], h > 36 ? 15 : 13, "semibold", { width: w, height: h, clip: "capsule", ...(pose === p ? { background: C.sky } : { border: { color: { color: C.ink, opacity: 0.35 }, width: 1 } }) })));
    const caught = n ? "รับหินวันนี้ " + n + " ครั้ง" : "วันนี้ยังไม่ได้โยนหิน";
    // ทะเลเต็มความกว้าง ผิวน้ำอยู่ที่ y
    const sea = (y, x, s, ripple = true) => { const h = H - y + 4, k = 4 / h, waves = Math.round(W / 57), d = [["M", 0, k]];
      for (let i = 0; i < waves; i++) d.push(["Q", (i + 0.5) / waves, i % 2 ? 2 * k : 0, (i + 1) / waves, k]);
      return [box(x, y - SEA * s, AW * s, AH * s, otter(pose, asleep, s)), box(0, y - 4, W, h, Path({ d: [...d, ["L", 1, 1], ["L", 0, 1], ["Z"]], fill: C.sea, width: W, height: h })),
        pose === "swim" ? box(x + 6 * s, y - 34 * s, 40 * s, 30 * s, Path({ d: [["M", 0.1, 0.8], ["L", 0.02, 0.5], ["M", 0.3, 0.55], ["L", 0.26, 0.2], ["M", 0.0, 0.98], ["L", -0.0, 0.9]], stroke: C.ink, lineWidth: 2 * s, lineCap: "round", width: 40 * s, height: 30 * s })) : null,
        ripple && box(x + 40 * s, y + 5 * s, 110 * s, 8 * s, Path({ d: [["M", 0, 0.2], ["Q", 0.5, 1.2, 1, 0.2]], stroke: C.foam, lineWidth: 2, lineCap: "round", width: 110 * s, height: 8 * s }))]; };
    const root = { fullBleed: true, padding: 0, containerBackground: { linear: [C.sky, C.sky] }, tint: C.ink, color: C.ink, design: "rounded", ...FULL };
    const head = (w, font) => VStack({ align: "leading", spacing: 10, width: w, frameAlign: "leading" }, t(name, 15, "regular", { color: C.gray, minScale: 0.87, ...wide }), t(word, font, "bold", { minScale: 0.7, accentable: true, ...wide }));
    if (f === "small")
      return pin(root, sea(100, 4, 0.77), box(20, 18, W - 40, 22, t(pose === "float" && !asleep ? name : word, 17, "bold", { minScale: 0.76, accentable: true, ...wide })),
        box(16, H - 52, W - 32, 36, HStack({ spacing: 8 }, main(W - 76, 36), Button({ action: "next" }, Icon("shuffle", { label: "เปลี่ยนท่า", font: 17, weight: "bold", color: C.ink, width: 36, height: 36, clip: "circle", border: { color: { color: C.ink, opacity: 0.35 }, width: 1 } })))));
    if (f === "medium") { const b = (W - 32 - 76 - 32) / 4;
      return pin(root, sea(98, W - 218, 1.05), box(20, 20, 108, 66, head(108, 28)),
        box(16, H - 52, W - 32, 36, HStack({ spacing: 8 }, main(76, 36), poses(b, 36, ["โบก", "ถูแก้ม", "ว่าย", "กลิ้ง"])))); }
    const week = Array.from({ length: 7 }, (_, i) => today - 6 + i), top = Math.max(3, ...week.map(d => log[d] ?? 0));
    const chart = (w, h) => VStack({ align: "leading", spacing: 8, width: w, height: h }, t("รับหินใน 7 วัน", 17, "semibold", { height: 22, ...wide }),
      HStack({ align: "bottom", spacing: 0, height: h - 30 }, week.map(d => { const v = log[d] ?? 0, room = h - 30 - 44;
        return VStack({ spacing: 4, maxWidth: "infinity", height: h - 30, frameAlign: "bottom" }, t(v || " ", 13, "semibold", { height: 18, hidden: !v }), Capsule({ fill: d === today ? C.ink : { color: C.ink, opacity: v ? 0.6 : 0.25 }, width: 14, height: Math.max(14, v / top * room) }), t(d === today ? "วันนี้" : sayDay(d, "th", { weekday: "narrow" }), 13, d === today ? "semibold" : "regular", { color: C.ink, height: 18 })); })));
    const controls = w => VStack({ spacing: 12, width: w }, main(w, 44), HStack({ spacing: 8 }, poses((w - 24) / 4, 40)));
    if (f === "extraWide") { const half = (W - 72) / 2;
      return pin(root, sea(228, 12, 1.75), box(20, 20, half, 66, head(half, 28)), box(20, H - 40, half, 20, t(caught, 15, "regular", { contentTransition: "numericText", ...wide })),
        box(W - 20 - half, 18, half, 190, chart(half, 190)), box(W - 20 - half, H - 112, half + 4, 96, controls(half + 4))); }
    const tall = f === "extraLarge";
    return pin(root, sea(212, (W - 306) / 2 - 4, 1.53, false), box(20, 20, W - 40, 66, head(W - 40, 28)),
      box(20, 218, W - 40, 20, t(caught, 15, "regular", { contentTransition: "numericText", ...wide })),
      box(16, 246, W - 32, 96, controls(W - 32)), tall ? box(20, 366, W - 40, H - 386, chart(W - 40, H - 386)) : null);
  },
};
