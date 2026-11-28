// Canvas charts for Hearth Ledger, drawn by hand — no chart library.
// One donut for where this month's money went, and one grouped bar
// chart comparing income with spending across recent months.
const COLOUR_INK = "#22312a";
const COLOUR_MUTED = "#66766c";
const COLOUR_GRID = "#ddd5c2";
const COLOUR_INCOME = "#3e7c4f";
const COLOUR_SPENT = "#d9930d";

// Whole-dollar label used on the charts, e.g. 4610 -> "$4,610".
// Charts round to whole dollars: cents would only crowd the labels.
function dollarLabel(value) {
  return "$" + Math.round(value).toLocaleString("en-US");
}

// Donut of spending by category. `entries` is [{ label, value, color }].
export function drawDonut(canvas, entries) {
  const pen = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  pen.clearRect(0, 0, width, height);

  let total = 0;
  for (const entry of entries) total += entry.value;
  if (total <= 0) {
    pen.fillStyle = COLOUR_MUTED;
    pen.font = "14px system-ui";
    pen.textAlign = "center";
    pen.fillText("No spending recorded yet", width / 2, height / 2);
    return;
  }

  const centreX = width / 2;
  const centreY = height / 2;
  const outerRadius = Math.min(width, height) / 2 - 10;
  const innerRadius = outerRadius * 0.6;
  let cursor = -Math.PI / 2; // start at twelve o'clock
  for (const entry of entries) {
    const sweepAngle = (entry.value / total) * Math.PI * 2;
    pen.beginPath();
    pen.arc(centreX, centreY, outerRadius, cursor, cursor + sweepAngle);
    pen.arc(centreX, centreY, innerRadius, cursor + sweepAngle, cursor, true);
    pen.closePath();
    pen.fillStyle = entry.color;
    pen.fill();
    cursor += sweepAngle;
  }

  pen.textAlign = "center";
  pen.fillStyle = COLOUR_INK;
  pen.font = "bold 17px system-ui";
  pen.fillText(dollarLabel(total), centreX, centreY + 1);
  pen.fillStyle = COLOUR_MUTED;
  pen.font = "11px system-ui";
  pen.fillText("spent this month", centreX, centreY + 19);
}

// Grouped bars: a green income bar and an amber spending bar for
// each month in `months` ([{ label, income, spent }]), with a light
// grid, value labels over the bars and month names underneath.
export function drawBars(canvas, months) {
  const pen = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  pen.clearRect(0, 0, width, height);

  let peak = 1;
  for (const m of months) peak = Math.max(peak, m.income, m.spent);
  const baseline = height - 30;
  const ceiling = 22;
  const plotHeight = baseline - ceiling;

  // Gridlines at thirds, each labelled with its dollar value.
  pen.strokeStyle = COLOUR_GRID;
  pen.lineWidth = 1;
  for (let step = 0; step <= 3; step++) {
    const y = baseline - (plotHeight * step) / 3;
    pen.beginPath();
    pen.moveTo(10, y);
    pen.lineTo(width - 6, y);
    pen.stroke();
    pen.fillStyle = COLOUR_MUTED;
    pen.font = "9px system-ui";
    pen.textAlign = "left";
    pen.fillText(dollarLabel((peak * step) / 3), 10, y - 3);
  }

  const slotWidth = (width - 24) / months.length;
  months.forEach((month, index) => {
    const slotX = 16 + index * slotWidth;
    const barWidth = Math.min(26, slotWidth * 0.3);
    const incomeHeight = (month.income / peak) * plotHeight;
    const spentHeight = (month.spent / peak) * plotHeight;

    pen.fillStyle = COLOUR_INCOME;
    pen.fillRect(slotX, baseline - incomeHeight, barWidth, incomeHeight);
    pen.fillStyle = COLOUR_SPENT;
    pen.fillRect(slotX + barWidth + 5, baseline - spentHeight, barWidth, spentHeight);

    pen.textAlign = "center";
    pen.fillStyle = COLOUR_INK;
    pen.font = "bold 10px system-ui";
    if (month.income) pen.fillText(dollarLabel(month.income), slotX + barWidth / 2, baseline - incomeHeight - 4);
    if (month.spent) pen.fillText(dollarLabel(month.spent), slotX + barWidth + 5 + barWidth / 2, baseline - spentHeight - 4);
    pen.fillStyle = COLOUR_MUTED;
    pen.font = "11px system-ui";
    pen.fillText(month.label, slotX + barWidth + 2, baseline + 16);
  });
}
