const graph = document.querySelector('#drop-graph');
const svg = graph.querySelector('svg');
const slider = graph.querySelector('#drop-slider');
const percent = graph.querySelector('#drop-percent');
const tooltip = svg.querySelector('#drop-selection');
const dot = tooltip.querySelector('circle');
const left = 51;
const top = 12;
let width, height, p, xMin, yMin, xSpan, ySpan;
let selection;
const X = x => left + (x - xMin) / xSpan * width;
const Y = y => top + height - (y - yMin) / ySpan * height;
const run = u => xMin + (u - left) * xSpan / width;
const value = v => yMin + (top + height - v) * ySpan / height;
const curves = {
  'drop-expected': x => p * x,
  'drop-exact': x => Math.exp(Math.log1p(-p) * x),
  'drop-poisson': x => Math.exp(-p * x)
};

function setAttrs(element, attributes) {
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
}

function ticks(start, span, count) {
  const step = span / count;
  const unit = 10 ** Math.floor(Math.log10(step));
  const gap = [1, 2, 2.5, 5, 10].find(n => n * unit >= step) * unit;
  const first = Math.ceil(start / gap);
  const values = [];
  for (let i = 0; i <= count && (first + i) * gap <= start + span; i++) {
    values.push(Number(((first + i) * gap).toPrecision(10)));
  }
  return values;
}

function formatRuns(x) {
  return Math.abs(x) >= 1e6 ? x.toExponential() : String(x);
}

function draw() {
  const right = left + width;
  const bottom = top + height;

  let grid = '';
  for (const x of ticks(xMin, xSpan, width / 65)) {
    const label = formatRuns(x);
    grid += `<line x1="${X(x)}" x2="${X(x)}" y1="${top}" y2="${bottom}" stroke="${x ? '#e1e8ec' : '#8ba2af'}"/>
             <text x="${X(x)}" y="${bottom + 20}" text-anchor="middle">${label}</text>`;
  }
  for (const y of ticks(yMin, ySpan, height / 38)) {
    grid += `<line x1="${left}" x2="${right}" y1="${Y(y)}" y2="${Y(y)}" stroke="${y ? '#e1e8ec' : '#8ba2af'}"/>
             <text x="${left - 8}" y="${Y(y) + 4}" text-anchor="end">${y}</text>`;
  }
  svg.querySelector('#drop-grid').innerHTML = grid +
    `<text x="${left + width / 2}" y="${bottom + 44}" text-anchor="middle">Number of runs (x)</text>`;
  drawCurves();
}

function drawCurves() {
  const right = left + width;
  const bottom = top + height;

  // Sample only the visible interval, even when a rare drop takes millions of runs.
  const start = Math.max(0, xMin);
  const end = xMin + xSpan;
  function plot(series, f, segments = width) {
    let path = '';
    if (end > start) {
      for (let i = 0; i <= segments; i++) {
        const x = start + (end - start) * (i / segments);
        path += `${i ? 'L' : 'M'}${X(x).toFixed(2)} ${Y(f(x)).toFixed(2)}`;
      }
    }
    svg.querySelector('path.' + series).setAttribute('d', path);
  }
  for (const [series, f] of Object.entries(curves)) {
    plot(series, f, series === 'drop-expected' ? 1 : width);
  }

  const mean = 1 / p;
  const marker = X(mean);
  setAttrs(svg.querySelector('#drop-mean'), { x1: marker, x2: marker, y1: top, y2: bottom });
  setAttrs(svg.querySelector('#drop-mean-point'), { cx: marker, cy: Y(1) });
  drawSelection();
  const label = svg.querySelector('#drop-label');
  if (marker < left || marker > right) {
    label.textContent = '';
    return;
  }
  const rounded = Number(mean.toPrecision(4));
  label.textContent = ``;
  const room = label.getComputedTextLength() + 12;
  const before = marker - left >= room || marker - left > right - marker;
  if (Math.max(marker - left, right - marker) < room) label.textContent = 'x = 1/p';
  setAttrs(label, {
    x: marker + (before ? -8 : 8),
    y: before ? top + 19 : Math.max(top + 19, Math.min(bottom - 10, Y(1) + 24)),
    'text-anchor': before ? 'end' : 'start'
  });
}

function drawSelection() {
  tooltip.setAttribute('visibility', 'hidden');
  if (!selection) return;
  const { series } = selection;
  const x = selection.atMean ? 1 / p : selection.x;
  const y = series ? curves[series](x) : selection.y;
  const cx = X(x), cy = Y(y);
  if (cx < left || cx > left + width || cy < top || cy > top + height) return;

  const text = tooltip.querySelector('text');
  text.textContent = `(${Number(x.toPrecision(6))}, ${Number(y.toPrecision(6))})`;
  const w = Math.ceil(text.getComputedTextLength()) + 20;
  const bx = Math.max(4, Math.min(cx - w / 2, svg.clientWidth - w - 4));
  const by = cy < 46 ? cy + 12 : cy - 42;
  setAttrs(dot, { cx, cy, class: series || 'drop-expected' });
  setAttrs(tooltip.querySelector('rect'), { x: bx, y: by, width: w });
  setAttrs(text, { x: bx + w / 2, y: by + 20 });
  tooltip.setAttribute('visibility', 'visible');
}

function pointAt(event, preferDot = false) {
  const rect = svg.getBoundingClientRect();
  const px = event.clientX - rect.left, py = event.clientY - rect.top;
  const radius = event.pointerType === 'touch' ? 15 : 8;
  if (preferDot && tooltip.getAttribute('visibility') === 'visible' &&
      Math.hypot(px - dot.cx.baseVal.value, py - dot.cy.baseVal.value) <= radius) {
    return selection;
  }
  const mean = X(1 / p);
  const meanVisible = mean >= left && mean <= left + width;
  let closest = radius;
  let point = null;
  if (meanVisible && Math.abs(px - mean) < closest && py >= top && py <= top + height) {
    closest = Math.abs(px - mean);
    point = { atMean: true, y: value(py) };
  }

  // Compare distances in screen pixels so the hit area stays consistent at any zoom.
  const start = Math.max(left, X(0), px - radius);
  const end = Math.min(left + width, px + radius);
  let nearestCrossing = 4;
  for (const [series, f] of Object.entries(curves)) {
    if (start > end) break;
    // Prefer an exact intersection when clicking where a curve crosses 1/p.
    const crossingY = Y(f(1 / p));
    const crossing = Math.hypot(mean - px, crossingY - py);
    if (meanVisible && crossing < nearestCrossing && crossingY >= top && crossingY <= top + height) {
      point = { series, atMean: true };
      nearestCrossing = crossing;
      closest = 0;
    }
    if (closest === 0) continue;

    // Find the nearest point along the curve, including steep sections.
    const distance = u => Math.hypot(u - px, Y(f(run(u))) - py);
    let lo = start, hi = end;
    while (hi - lo > 0.00001) {
      const third = (hi - lo) / 3;
      if (distance(lo + third) < distance(hi - third)) hi -= third;
      else lo += third;
    }
    const u = (lo + hi) / 2;
    if (distance(u) >= closest) continue;
    let x = Math.max(0, run(u));
    const whole = Math.round(x);
    if (X(whole) >= start && X(whole) <= end && distance(X(whole)) < 1.5 &&
        Y(f(whole)) >= top && Y(f(whole)) <= top + height) x = whole;
    if (Y(f(x)) < top || Y(f(x)) > top + height) continue;
    point = { series, x };
    closest = distance(u);
  }
  return point;
}

function dragPoint(event, point) {
  const rect = svg.getBoundingClientRect();
  const { series } = point;
  if (!series) {
    const py = Math.max(top, Math.min(top + height, event.clientY - rect.top));
    selection = { atMean: true, y: value(py) };
  } else {
    const px = Math.max(left, Math.min(left + width, event.clientX - rect.left));
    let x = Math.max(0, run(px));
    const visible = x => Y(curves[series](x)) >= top && Y(curves[series](x)) <= top + height;

    // All three curves are monotone. Stop at the visible endpoint on a steep section.
    if (!visible(x)) {
      let inside = point.atMean ? 1 / p : point.x;
      let outside = x;
      for (let i = 0; i < 32; i++) {
        const mid = (inside + outside) / 2;
        if (visible(mid)) inside = mid;
        else outside = mid;
      }
      x = inside;
    }
    selection = { series, x };
  }
  drawSelection();
}

function reset() {
  xMin = yMin = 0;
  xSpan = Math.ceil(3 / p);
  ySpan = 1.25;
  draw();
}

function updateProbability() {
  p = slider.valueAsNumber;
  percent.textContent = (100 * p).toFixed(1) + '%';
  slider.setAttribute('aria-valuetext', percent.textContent);
  if (width) drawCurves();
}

function translate(dx, dy) {
  xMin -= dx / width * xSpan;
  yMin += dy / height * ySpan;
}

function pan(dx, dy) {
  translate(dx, dy);
  draw();
}

// Keep the data point under the cursor or pinch midpoint stationary.
function zoom(factor, x = left + width / 2, y = top + height / 2) {
  factor = Math.max(0.005 / ySpan, Math.min(25 / ySpan, factor));
  xMin += (x - left) / width * xSpan * (1 - factor);
  yMin += (1 - (y - top) / height) * ySpan * (1 - factor);
  xSpan *= factor;
  ySpan *= factor;
  draw();
}

updateProbability();
slider.addEventListener('input', updateProbability);
graph.querySelector('#drop-in').onclick = () => zoom(2 / 3);
graph.querySelector('#drop-out').onclick = () => zoom(1.5);
graph.querySelector('#drop-reset').onclick = reset;

svg.addEventListener('keydown', event => {
  const actions = {
    ArrowLeft: () => pan(40, 0), ArrowRight: () => pan(-40, 0),
    ArrowUp: () => pan(0, 40), ArrowDown: () => pan(0, -40),
    '+': () => zoom(2 / 3), '=': () => zoom(2 / 3), '-': () => zoom(1.5), Home: reset,
    Escape: () => { selection = null; drawSelection(); }
  };
  if (!event.ctrlKey && !event.metaKey && actions[event.key]) {
    event.preventDefault();
    actions[event.key]();
  }
});

svg.addEventListener('wheel', event => {
  if ((event.deltaY > 0 && ySpan >= 25) || (event.deltaY < 0 && ySpan <= 0.005)) return;
  const rect = svg.getBoundingClientRect();
  event.preventDefault();
  const delta = event.deltaMode ? event.deltaY * 16 : event.deltaY;
  zoom(Math.exp(Math.max(-0.5, Math.min(0.5, delta / 500))),
    event.clientX - rect.left, event.clientY - rect.top);
}, { passive: false });

const pointers = new Map();
let tap;
let dragStart;
svg.addEventListener('pointerdown', event => {
  if (event.button !== 0 || pointers.size >= 2) return;
  svg.setPointerCapture(event.pointerId);
  pointers.set(event.pointerId, event);
  tap = pointers.size === 1 ? event : null;
  dragStart = null;
});
svg.addEventListener('pointerup', event => {
  if (tap?.pointerId === event.pointerId) {
    selection = pointAt(event);
    drawSelection();
  }
  tap = null;
  dragStart = null;
});
svg.addEventListener('lostpointercapture', event => pointers.delete(event.pointerId));
svg.addEventListener('pointermove', event => {
  const previous = pointers.get(event.pointerId);
  if (!previous) return;
  if (tap) {
    if (Math.hypot(event.clientX - tap.clientX, event.clientY - tap.clientY) < 4) return;
    // Lock onto the original line even when the pointer crosses another one.
    dragStart = pointAt(tap, true);
    tap = null;
  }
  pointers.set(event.pointerId, event);
  if (dragStart) {
    dragPoint(event, dragStart);
  } else if (pointers.size === 1) {
    pan(event.clientX - previous.clientX, event.clientY - previous.clientY);
  } else {
    const other = [...pointers.values()].find(pointer => pointer !== event);
    const distance = a => Math.max(1, Math.hypot(a.clientX - other.clientX, a.clientY - other.clientY));
    const rect = svg.getBoundingClientRect();
    // A pointer event moves one finger, so the midpoint moves half as far.
    translate((event.clientX - previous.clientX) / 2, (event.clientY - previous.clientY) / 2);
    zoom(distance(previous) / distance(event),
      (event.clientX + other.clientX) / 2 - rect.left,
      (event.clientY + other.clientY) / 2 - rect.top);
  }
});

new ResizeObserver(() => {
  width = svg.clientWidth - left - 30;
  height = svg.clientHeight - top - 56;
  setAttrs(svg.querySelector('#drop-clip rect'), { x: left, y: top, width, height });
  if (xSpan === undefined) reset();
  else draw();
}).observe(svg);
