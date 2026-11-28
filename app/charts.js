// Canvas charts for Hearth Ledger, drawn by hand with no libraries:
// a spending donut with a labelled centre, and a grouped bar chart with values.
const INK = "#22312a";
const MUTED = "#66766c";
const GRID = "#ddd5c2";

function shortMoney(n) {
  return "$" + Math.round(n).toLocaleString("en-US");
}

export function drawDonut(canvas, entries) {
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  const total = entries.reduce((sum, e) => sum + e.value, 0);
  if (!total) {
    ctx.fillStyle = MUTED;
    ctx.font = "14px system-ui";
    ctx.textAlign = "center";
    ctx.fillText("No spending recorded yet", W / 2, H / 2);
    return;
  }
  const cx = W / 2;
  const cy = H / 2;
  const radius = Math.min(W, H) / 2 - 10;
  const inner = radius * 0.6;
  let angle = -Math.PI / 2;
  for (const entry of entries) {
    const sweep = (entry.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, angle, angle + sweep);
    ctx.arc(cx, cy, inner, angle + sweep, angle, true);
    ctx.closePath();
    ctx.fillStyle = entry.color;
    ctx.fill();
    angle += sweep;
  }
  ctx.fillStyle = INK;
  ctx.font = "bold 17px system-ui";
  ctx.textAlign = "center";
  ctx.fillText(shortMoney(total), cx, cy + 1);
  ctx.font = "11px system-ui";
  ctx.fillStyle = MUTED;
  ctx.fillText("spent this month", cx, cy + 19);
}

export function drawBars(canvas, months) {
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  const max = Math.max(1, ...months.map((m) => Math.max(m.income, m.spent)));
  const base = H - 30;
  const top = 22;
  const plotH = base - top;
  ctx.strokeStyle = GRID;
  ctx.lineWidth = 1;
  for (let step = 0; step <= 3; step++) {
    const y = base - (plotH * step) / 3;
    ctx.beginPath();
    ctx.moveTo(10, y);
    ctx.lineTo(W - 6, y);
    ctx.stroke();
    ctx.fillStyle = MUTED;
    ctx.font = "9px system-ui";
    ctx.textAlign = "left";
    ctx.fillText(shortMoney((max * step) / 3), 10, y - 3);
  }
  const slot = (W - 24) / months.length;
  months.forEach((m, i) => {
    const x = 16 + i * slot;
    const barW = Math.min(26, slot * 0.3);
    const incomeH = (m.income / max) * plotH;
    const spentH = (m.spent / max) * plotH;
    ctx.fillStyle = "#3e7c4f";
    ctx.fillRect(x, base - incomeH, barW, incomeH);
    ctx.fillStyle = "#d9930d";
    ctx.fillRect(x + barW + 5, base - spentH, barW, spentH);
    ctx.fillStyle = INK;
    ctx.font = "bold 10px system-ui";
    ctx.textAlign = "center";
    if (m.income) ctx.fillText(shortMoney(m.income), x + barW / 2, base - incomeH - 4);
    if (m.spent) ctx.fillText(shortMoney(m.spent), x + barW + 5 + barW / 2, base - spentH - 4);
    ctx.fillStyle = MUTED;
    ctx.font = "11px system-ui";
    ctx.fillText(m.label, x + barW + 2, base + 16);
  });
}
