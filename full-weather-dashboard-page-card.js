(() => {
const FW_TAG = 'full-weather-dashboard-page-card';
const FW_EDITOR_TAG = 'full-weather-dashboard-page-card-editor';

const ENTITY_KEYS = [
  'weather_entity', 'temperature_entity', 'feels_like_entity', 'humidity_entity', 'updated_entity', 'battery_entity', 'battery_voltage_entity', 'signal_entity',
  'dew_point_entity', 'heat_index_entity', 'wind_chill_entity',
  'wind_speed_entity', 'wind_speed_average_entity', 'wind_gust_entity', 'wind_lull_entity', 'wind_direction_entity', 'wind_direction_average_entity', 'wind_cardinal_entity',
  'rain_rate_entity', 'rain_today_entity', 'rain_yesterday_entity', 'rain_month_entity', 'rain_last_month_entity', 'rain_ytd_entity', 'rain_last_year_entity',
  'pressure_entity', 'pressure_trend_entity', 'uv_entity', 'uv_description_entity', 'solar_radiation_entity', 'illuminance_entity', 'visibility_entity', 'cloud_base_entity', 'freezing_altitude_entity', 'moon_phase_entity',
  'year_temp_high_entity', 'year_temp_low_entity', 'year_swing_entity', 'year_rain_entity', 'year_rain_days_entity', 'year_wettest_day_entity', 'year_solar_energy_entity', 'year_freeze_free_days_entity',
];

const RECORD_KEYS = ['year_temp_high_entity', 'year_temp_low_entity', 'year_swing_entity', 'year_rain_entity', 'year_rain_days_entity', 'year_wettest_day_entity', 'year_solar_energy_entity', 'year_freeze_free_days_entity'];

const BOOL_DEFAULTS = {
  show_hero: true,
  show_hero_chips: true,
  show_hero_summary_chips: false,
  show_thermal: true,
  show_wind: true,
  show_precipitation: true,
  show_atmosphere: true,
  show_hourly: true,
  show_outlook: true,
  show_records: true,
  show_home_button: false,
};

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function fin(v) {
  if (v === null || v === undefined || v === '' || typeof v === 'boolean') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}
function esc(s) {
  return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function fmtNum(v, d) {
  const n = fin(v);
  return n === null ? '—' : n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
}
function fmtInt(v) {
  const n = fin(v);
  return n === null ? '—' : Math.round(n).toLocaleString('en-US');
}

const COND_LABELS = {
  'clear-night': 'Clear Night', cloudy: 'Cloudy', exceptional: 'Exceptional', fog: 'Fog', hail: 'Hail',
  lightning: 'Thunderstorm', 'lightning-rainy': 'Thunderstorm', partlycloudy: 'Partly Cloudy', pouring: 'Pouring',
  rainy: 'Rainy', snowy: 'Snowy', 'snowy-rainy': 'Snow & Rain', sunny: 'Sunny', windy: 'Windy', 'windy-variant': 'Windy',
};
function condLabel(c) {
  const k = String(c || '').toLowerCase();
  if (COND_LABELS[k]) return COND_LABELS[k];
  if (!k || k === 'unknown' || k === 'unavailable') return '—';
  return k.replace(/[-_]+/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase());
}

const CARDINALS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
function cardinal(deg) {
  const d = fin(deg);
  if (d === null) return '';
  return CARDINALS[Math.round((((d % 360) + 360) % 360) / 22.5) % 16];
}

let __uid = 0;
function condIcon(cond, size, uid) {
  const c = String(cond || '').toLowerCase();
  const id = uid + 'g' + (++__uid);
  const cloud = (a, b) => '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="' + a + '"/><stop offset="100%" stop-color="' + b + '"/></linearGradient></defs>';
  const wrap = (inner) => '<svg width="' + size + '" height="' + size + '" viewBox="0 0 36 36" style="display:block">' + inner + '</svg>';
  const sun = (cx, cy, r) => '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#fbbf24" stroke="#f59e0b" stroke-width="0.8"/>' +
    '<g stroke="#fbbf24" stroke-width="1.8" stroke-linecap="round">' +
    '<line x1="' + cx + '" y1="' + (cy - r - 5) + '" x2="' + cx + '" y2="' + (cy - r - 2) + '"/><line x1="' + cx + '" y1="' + (cy + r + 2) + '" x2="' + cx + '" y2="' + (cy + r + 5) + '"/>' +
    '<line x1="' + (cx - r - 5) + '" y1="' + cy + '" x2="' + (cx - r - 2) + '" y2="' + cy + '"/><line x1="' + (cx + r + 2) + '" y1="' + cy + '" x2="' + (cx + r + 5) + '" y2="' + cy + '"/>' +
    '<line x1="' + (cx - r - 3.5) + '" y1="' + (cy - r - 3.5) + '" x2="' + (cx - r - 1.5) + '" y2="' + (cy - r - 1.5) + '"/><line x1="' + (cx + r + 1.5) + '" y1="' + (cy + r + 1.5) + '" x2="' + (cx + r + 3.5) + '" y2="' + (cy + r + 3.5) + '"/>' +
    '<line x1="' + (cx + r + 1.5) + '" y1="' + (cy - r - 1.5) + '" x2="' + (cx + r + 3.5) + '" y2="' + (cy - r - 3.5) + '"/><line x1="' + (cx - r - 3.5) + '" y1="' + (cy + r + 3.5) + '" x2="' + (cx - r - 1.5) + '" y2="' + (cy + r + 1.5) + '"/>' +
    '</g>';
  const moon = () => '<defs><linearGradient id="' + id + 'm" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="100%" stop-color="#f59e0b"/></linearGradient></defs>' +
    '<path d="M21.5 6.5a11.5 11.5 0 1 0 8 19.5A9.6 9.6 0 0 1 21.5 6.5z" fill="url(#' + id + 'm)"/>' +
    '<circle cx="26.5" cy="10.5" r="1.6" fill="#fde047"/><circle cx="30" cy="16" r="1.1" fill="#fef08a"/><circle cx="23.5" cy="16" r="0.9" fill="#fde047"/>';
  const cloudPath = (dy) => '<path d="M10 ' + (22 + dy) + 'h16a6 6 0 0 0 1-11.9A8 8 0 0 0 11.4 ' + (8.5 + dy) + ' 5.5 5.5 0 0 0 10 ' + (22 + dy) + 'z" fill="url(#' + id + ')"/>';
  if (c.includes('lightning')) {
    return wrap(cloud('#cbd5e1', '#64748b') + cloudPath(0) +
      '<polygon points="18,18 13,26 17.5,26 15.5,33 23,23.5 18.5,23.5 21,18" fill="#facc15" stroke="#ca8a04" stroke-width="0.6"/>' +
      '<line x1="10" y1="25" x2="8.5" y2="29" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"/>' +
      '<line x1="25" y1="25" x2="23.5" y2="29" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"/>');
  }
  if (c.includes('snowy-rainy') || c.includes('hail')) {
    return wrap(cloud('#e2e8f0', '#94a3b8') + cloudPath(0) +
      '<line x1="12" y1="25" x2="10" y2="30" stroke="#38bdf8" stroke-width="2.3" stroke-linecap="round"/>' +
      '<circle cx="18" cy="28" r="1.8" fill="#f8fafc"/><circle cx="25" cy="28" r="1.8" fill="#f8fafc"/>');
  }
  if (c.includes('snow')) {
    return wrap(cloud('#e2e8f0', '#94a3b8') + cloudPath(0) +
      '<circle cx="12" cy="28" r="1.8" fill="#f8fafc"/><circle cx="18.5" cy="30" r="1.8" fill="#f8fafc"/><circle cx="25" cy="28" r="1.8" fill="#f8fafc"/>');
  }
  if (c.includes('rain') || c.includes('pouring')) {
    return wrap(cloud('#e2e8f0', '#94a3b8') + cloudPath(0) +
      '<line x1="12" y1="25" x2="10" y2="31" stroke="#38bdf8" stroke-width="2.3" stroke-linecap="round"/>' +
      '<line x1="18.5" y1="25" x2="16.5" y2="31" stroke="#38bdf8" stroke-width="2.3" stroke-linecap="round"/>' +
      '<line x1="25" y1="25" x2="23" y2="31" stroke="#38bdf8" stroke-width="2.3" stroke-linecap="round"/>');
  }
  if (c.includes('fog')) {
    return wrap(cloud('#e2e8f0', '#94a3b8') + cloudPath(-2) +
      '<line x1="7" y1="25" x2="29" y2="25" stroke="#cbd5e1" stroke-width="2" stroke-linecap="round"/>' +
      '<line x1="10" y1="30" x2="26" y2="30" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/>');
  }
  if (c.includes('partly')) {
    const small = '<path d="M11 27h15a5.5 5.5 0 0 0 1-10.9A7.5 7.5 0 0 0 12.3 14.6 5 5 0 0 0 11 27z" fill="url(#' + id + ')"/>';
    if (c.includes('night')) return wrap(moon() + cloud('#e2e8f0', '#94a3b8') + small);
    return wrap(sun(13, 13, 5.5) + cloud('#f1f5f9', '#94a3b8') + small);
  }
  if (c.includes('cloud') || c.includes('windy-variant')) {
    return wrap(cloud('#e2e8f0', '#94a3b8') + '<path d="M10 25h16a6 6 0 0 0 1-11.9A8 8 0 0 0 11.4 11.5 5.5 5.5 0 0 0 10 25z" fill="url(#' + id + ')"/>');
  }
  if (c.includes('clear-night')) return wrap(moon());
  if (c.includes('windy')) {
    return wrap(sun(17, 15, 6) +
      '<line x1="5" y1="27" x2="27" y2="27" stroke="#cbd5e1" stroke-width="2" stroke-linecap="round"/>' +
      '<line x1="9" y1="32" x2="31" y2="32" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/>');
  }
  if (!c || c === 'unknown' || c === 'unavailable') {
    return wrap('<circle cx="18" cy="18" r="11" fill="none" stroke="#94a3b8" stroke-width="1.8"/><text x="18" y="23" text-anchor="middle" fill="#94a3b8" font-size="15" font-weight="800">?</text>');
  }
  return wrap(sun(18, 18, 7));
}

const BEAUFORT = [
  [0.5, 'Calm'], [1.6, 'Light Air'], [3.4, 'Light Breeze'], [5.5, 'Gentle Breeze'], [8.0, 'Moderate Breeze'],
  [10.8, 'Fresh Breeze'], [13.9, 'Strong Breeze'], [17.2, 'Near Gale'], [20.8, 'Gale'], [24.5, 'Strong Gale'],
  [28.5, 'Storm'], [32.7, 'Violent Storm'], [Infinity, 'Hurricane'],
];
const UV_BANDS = [
  { max: 3, label: 'Low', color: '#34d399' },
  { max: 6, label: 'Moderate', color: '#facc15' },
  { max: 8, label: 'High', color: '#fb923c' },
  { max: 11, label: 'Very High', color: '#f43f5e' },
  { max: Infinity, label: 'Extreme', color: '#c084fc' },
];
const STATUS_STYLES = {
  comfortable: { color: '#34d399', bg: 'rgba(16, 185, 129, 0.16)', border: 'rgba(52, 211, 153, 0.5)' },
  crisp: { color: '#7dd3fc', bg: 'rgba(56, 189, 248, 0.15)', border: 'rgba(56, 189, 248, 0.5)' },
  humid: { color: '#5eead4', bg: 'rgba(45, 212, 191, 0.15)', border: 'rgba(45, 212, 191, 0.5)' },
  muggy: { color: '#fbbf24', bg: 'rgba(245, 158, 11, 0.16)', border: 'rgba(245, 158, 11, 0.5)' },
  chilly: { color: '#a5b4fc', bg: 'rgba(129, 140, 248, 0.16)', border: 'rgba(129, 140, 248, 0.5)' },
  heat: { color: '#fb7185', bg: 'rgba(244, 63, 94, 0.16)', border: 'rgba(251, 113, 133, 0.55)' },
  cold: { color: '#93c5fd', bg: 'rgba(59, 130, 246, 0.16)', border: 'rgba(147, 197, 253, 0.5)' },
  unknown: { color: '#cbd5e1', bg: 'rgba(148, 163, 184, 0.14)', border: 'rgba(148, 163, 184, 0.35)' },
};

function comfortStatus(tempF, feelsF, dewF, hum, heatF) {
  const feel = feelsF !== null ? feelsF : tempF;
  if (feel === null && dewF === null && hum === null) return { key: 'unknown', label: 'No Data' };
  if ((feel !== null && feel >= 103) || (heatF !== null && heatF >= 103) || (tempF !== null && tempF >= 100)) return { key: 'heat', label: 'Heat Advisory' };
  if (feel !== null && feel <= 32) return { key: 'cold', label: 'Freezing' };
  if (feel !== null && feel < 55) return { key: 'chilly', label: 'Chilly' };
  if (dewF !== null) {
    if (dewF >= 70) return { key: 'muggy', label: 'Muggy' };
    if (dewF >= 65) return { key: 'humid', label: 'Humid' };
    if (dewF < 40 && feel !== null && feel < 75) return { key: 'crisp', label: 'Crisp' };
  } else if (hum !== null && tempF !== null && tempF >= 68) {
    if (hum >= 80) return { key: 'muggy', label: 'Muggy' };
    if (hum >= 65) return { key: 'humid', label: 'Humid' };
  }
  if (feel !== null && feel >= 90) return { key: 'muggy', label: 'Warm' };
  return { key: 'comfortable', label: 'Comfortable' };
}

function niceCeil(v) {
  if (!(v > 0)) return 1;
  const exp = Math.pow(10, Math.floor(Math.log10(v)));
  const f = v / exp;
  const step = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((s) => f <= s + 1e-9) || 10;
  return step * exp;
}

const FW_MOON_LABELS = {
  new_moon: 'New Moon', waxing_crescent: 'Waxing Crescent', first_quarter: 'First Quarter', waxing_gibbous: 'Waxing Gibbous',
  full_moon: 'Full Moon', waning_gibbous: 'Waning Gibbous', last_quarter: 'Last Quarter', third_quarter: 'Last Quarter', waning_crescent: 'Waning Crescent',
};
function moonKey(raw) {
  return String(raw || '').trim().toLowerCase().replace(/[\s-]+/g, '_');
}
function moonLabel(raw) {
  const k = moonKey(raw);
  if (FW_MOON_LABELS[k]) return FW_MOON_LABELS[k];
  return k ? k.replace(/[_-]+/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase()) : '—';
}
function moonPhaseSvg(phase) {
  const p = moonKey(phase);
  const offsets = { waxing_crescent: -5, first_quarter: -10, waxing_gibbous: -15, waning_gibbous: 15, last_quarter: 10, third_quarter: 10, waning_crescent: 5 };
  let lit = '';
  if (p === 'full_moon') lit = '<circle cx="12" cy="12" r="10" fill="#fef9c3"/>';
  else if (p in offsets) lit = '<circle cx="12" cy="12" r="10" fill="#f1f5f9" mask="url(#st-moon)"/>';
  const mask = p in offsets
    ? '<mask id="st-moon" maskUnits="userSpaceOnUse" x="-24" y="-4" width="72" height="32"><rect x="0" y="0" width="24" height="24" fill="#ffffff"/><circle cx="' + (12 + offsets[p]) + '" cy="12" r="10" fill="#000000"/></mask>'
    : '';
  const craters = (p === 'full_moon' || p.includes('gibbous'))
    ? '<g fill="rgba(100,116,139,0.28)"><circle cx="9.4" cy="8.6" r="1.4"/><circle cx="14.4" cy="13.6" r="1.9"/><circle cx="8.8" cy="15.2" r="1"/></g>'
    : '';
  return '<svg class="moon-svg" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><defs>' + mask + '</defs>' +
    '<circle cx="12" cy="12" r="10.4" fill="#1e293b" stroke="rgba(148,163,184,0.45)" stroke-width="1"/>' + lit + craters + '</svg>';
}

const FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif';
const HDROP_SVG = '<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true"><path d="M12 2.2S5.5 9.6 5.5 14.2a6.5 6.5 0 0 0 13 0C18.5 9.6 12 2.2 12 2.2z"/></svg>';

function niceStep(range, target) {
  const raw = Math.max(range, 0.0001) / Math.max(1, target);
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  for (const c of [1, 2, 2.5, 5, 10]) {
    if (c * pow >= raw - 1e-9) return c * pow;
  }
  return 10 * pow;
}

let measureCtx = null;
function textWidth(text, font) {
  try {
    if (!measureCtx) measureCtx = document.createElement('canvas').getContext('2d');
    if (measureCtx) {
      measureCtx.font = font;
      return measureCtx.measureText(text).width;
    }
  } catch (_) {}
  return String(text).length * 7;
}

function hourLabel(date) {
  if (!date || Number.isNaN(date.getTime())) return '';
  try {
    return date.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true }).replace(/\s+/g, ' ');
  } catch (_) {
    const h = date.getHours();
    return (h % 12 === 0 ? 12 : h % 12) + ' ' + (h < 12 ? 'AM' : 'PM');
  }
}

function smoothPath(pts) {
  const n = pts.length;
  if (!n) return '';
  if (n === 1) return 'M' + pts[0][0].toFixed(1) + ',' + pts[0][1].toFixed(1);
  const dx = [];
  const slope = [];
  for (let i = 0; i < n - 1; i += 1) {
    dx.push(pts[i + 1][0] - pts[i][0]);
    slope.push(dx[i] !== 0 ? (pts[i + 1][1] - pts[i][1]) / dx[i] : 0);
  }
  const t = new Array(n);
  t[0] = slope[0];
  t[n - 1] = slope[n - 2];
  for (let i = 1; i < n - 1; i += 1) {
    t[i] = slope[i - 1] * slope[i] <= 0 ? 0 : (slope[i - 1] + slope[i]) / 2;
  }
  for (let i = 0; i < n - 1; i += 1) {
    if (slope[i] === 0) {
      t[i] = 0;
      t[i + 1] = 0;
      continue;
    }
    const a = t[i] / slope[i];
    const b = t[i + 1] / slope[i];
    const s = a * a + b * b;
    if (s > 9) {
      const tau = 3 / Math.sqrt(s);
      t[i] = tau * a * slope[i];
      t[i + 1] = tau * b * slope[i];
    }
  }
  let d = 'M' + pts[0][0].toFixed(1) + ',' + pts[0][1].toFixed(1);
  for (let i = 0; i < n - 1; i += 1) {
    const c1x = pts[i][0] + dx[i] / 3;
    const c1y = pts[i][1] + (t[i] * dx[i]) / 3;
    const c2x = pts[i + 1][0] - dx[i] / 3;
    const c2y = pts[i + 1][1] - (t[i + 1] * dx[i]) / 3;
    d += ' C' + c1x.toFixed(1) + ',' + c1y.toFixed(1) + ' ' + c2x.toFixed(1) + ',' + c2y.toFixed(1) + ' ' + pts[i + 1][0].toFixed(1) + ',' + pts[i + 1][1].toFixed(1);
  }
  return d;
}

function overlaps(a, b, gap) {
  const g = gap || 0;
  return a.x1 < b.x2 + g && a.x2 > b.x1 - g && a.y1 < b.y2 + g && a.y2 > b.y1 - g;
}

function formatAmount(value, metric, dec) {
  return metric ? value.toFixed(dec) + " mm" : value.toFixed(dec) + '"';
}

function hourlySvg(W, H, rows, liveTemp, metric, rainDec) {
    const n = rows.length;
    const narrow = W < 420;
    const fsAxis = narrow ? 11.5 : 12.5;
    const fsTemp = narrow ? 12 : 13.5;
    const fsPct = narrow ? 11 : 12;
    const fsPill = narrow ? 10.5 : 11.5;

    const temps = rows.map((r) => r.temp);
    const valid = temps.filter((t) => t !== null);
    let loT = valid.length ? Math.min(...valid) : 40;
    let hiT = valid.length ? Math.max(...valid) : 70;
    if (liveTemp !== null) {
      loT = Math.min(loT, liveTemp);
      hiT = Math.max(hiT, liveTemp);
  }
    let step = niceStep(Math.max(hiT - loT, 2) + 2, H < 250 ? 3 : 4);
    if (step < 1) step = 1;
    let yMin = Math.floor((loT - 1) / step) * step;
    let yMax = Math.ceil((hiT + 1) / step) * step;
    if (yMax - yMin < step * 2) yMax = yMin + step * 2;
    const ticks = [];
    for (let v = yMin; v <= yMax + 1e-9; v += step) ticks.push(Math.round(v * 100) / 100);

    const axisFont = '700 ' + fsAxis + 'px ' + FONT;
    let yLabelW = 0;
    ticks.forEach((t) => { yLabelW = Math.max(yLabelW, textWidth(Math.round(t) + '°', axisFont)); });
    const padL = Math.ceil(yLabelW) + 8;
    const padR = 10;

    const pops = rows.map((r) => r.pop);
    const hasPop = pops.some((p) => p !== null);
    const hasRain = rows.some((r) => r.rain !== null);
    const showBars = hasPop || hasRain;
    const showRainLabels = showBars;
    const maxRain = hasRain ? Math.max(...rows.map((r) => r.rain || 0)) : 0;
    const anyAmount = showRainLabels && maxRain > 0;

    const pillH = fsPill + 9;
    const pillRows = anyAmount ? 2 : 0;
    const xAxisH = fsAxis + 10;
    const padBot = (pillRows ? 6 + pillRows * (pillH + 3) : 4) + xAxisH;
    const padTop = Math.ceil(fsTemp + 16);
    const baseY = H - padBot;
    const dotR0 = narrow ? 4.5 : 5.5;
    const plotTop = padTop;
    const plotH = Math.max(40, baseY - plotTop);

    const innerW = Math.max(10, W - padL - padR);
    const slot = innerW / n;
    const xFor = (i) => padL + slot * (i + 0.5);

    const tempTop = plotTop + fsTemp + 6;
    const tempBottom = baseY - 6;
    const tempSpan = Math.max(10, tempBottom - tempTop);
    const yForT = (t) => tempTop + (1 - (t - yMin) / (yMax - yMin)) * tempSpan;

    const pts = [];
    for (let i = 0; i < n; i += 1) {
      if (temps[i] === null) continue;
      pts.push([xFor(i), yForT(temps[i]), i]);
    }

    let out = '<defs>' +
      '<linearGradient id="htrFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.30"/><stop offset="100%" stop-color="#38bdf8" stop-opacity="0.02"/></linearGradient>' +
      '<linearGradient id="htrBarSoft" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.42"/><stop offset="100%" stop-color="#0284c7" stop-opacity="0.16"/></linearGradient>' +
      '<linearGradient id="htrBarWet" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.78"/><stop offset="100%" stop-color="#0369a1" stop-opacity="0.32"/></linearGradient>' +
      '<filter id="htrGlow" x="-10%" y="-20%" width="120%" height="140%"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '</defs>';

    ticks.forEach((t) => {
      const y = yForT(t);
      out += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="rgba(148,163,184,0.12)" stroke-dasharray="4 6"/>';
      out += '<text x="' + (padL - 6) + '" y="' + (y + fsAxis * 0.36).toFixed(1) + '" text-anchor="end" fill="#94a3b8" font-size="' + fsAxis + '" font-weight="700">' + Math.round(t) + '°</text>';
    });

    const occupied = [];
    const tempObstacles = [];

    let hiIdx = -1;
    let loIdx = -1;
    temps.forEach((t, i) => {
      if (t === null) return;
      if (hiIdx < 0 || t > temps[hiIdx]) hiIdx = i;
      if (loIdx < 0 || t < temps[loIdx]) loIdx = i;
    });

    let bars = '';
    const barW = clamp(slot * 0.62, 3, 28);
    const barMaxH = plotH * 0.62;
    const barTops = new Array(n).fill(null);
    if (showBars) {
      for (let i = 0; i < n; i += 1) {
        let frac = null;
        if (hasPop) frac = pops[i] === null ? 0 : pops[i] / 100;
        else if (maxRain > 0) frac = (rows[i].rain || 0) / maxRain;
        if (frac === null || frac <= 0) continue;
        const bh = Math.max(4, frac * barMaxH);
        const by = baseY - bh;
        barTops[i] = by;
        const wet = (rows[i].rain || 0) > 0;
        bars += '<rect x="' + (xFor(i) - barW / 2).toFixed(1) + '" y="' + by.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="' + Math.min(5, barW / 2).toFixed(1) + '" fill="' + (wet ? 'url(#htrBarWet)' : 'url(#htrBarSoft)') + '" stroke="rgba(56,189,248,0.35)" stroke-width="1"/>';
      }
    }

    if (pts.length) {
      const lineD = smoothPath(pts);
      const areaD = lineD + ' L' + pts[pts.length - 1][0].toFixed(1) + ',' + baseY.toFixed(1) + ' L' + pts[0][0].toFixed(1) + ',' + baseY.toFixed(1) + ' Z';
      out += '<path d="' + areaD + '" fill="url(#htrFill)"/>';
      out += bars;
      out += '<path d="' + lineD + '" fill="none" stroke="#38bdf8" stroke-width="' + (narrow ? 2.6 : 3.2) + '" stroke-linejoin="round" stroke-linecap="round" filter="url(#htrGlow)"/>';
    } else {
      out += bars;
    }

    out += '<line x1="' + padL + '" y1="' + baseY.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + baseY.toFixed(1) + '" stroke="rgba(148,163,184,0.26)" stroke-width="1"/>';

    let curveBoxesRef = null;
    const barsBoxes = [];
    for (let i = 0; i < n; i += 1) {
      if (barTops[i] === null) continue;
      barsBoxes.push({ x1: xFor(i) - barW / 2, x2: xFor(i) + barW / 2, y1: barTops[i], y2: baseY });
    }
    if (liveTemp !== null && liveTemp >= yMin && liveTemp <= yMax) {
      const ry = yForT(liveTemp);
      curveBoxesRef = { x1: padL, x2: W - padR, y1: ry - 2, y2: ry + 2 };
    }
    const curveBoxes = [];
    for (let k = 0; k < pts.length - 1; k += 1) {
      const a = pts[k];
      const b = pts[k + 1];
      const steps = 6;
      for (let s = 0; s <= steps; s += 1) {
        const t = s / steps;
        const cxp = a[0] + (b[0] - a[0]) * t;
        const cyp = a[1] + (b[1] - a[1]) * t;
        curveBoxes.push({ x1: cxp - 2, x2: cxp + 2, y1: cyp - 3, y2: cyp + 3 });
      }
    }
    pts.forEach((p) => curveBoxes.push({ x1: p[0] - dotR0 - 1, x2: p[0] + dotR0 + 1, y1: p[1] - dotR0 - 1, y2: p[1] + dotR0 + 1 }));

    const tempFont = '800 ' + fsTemp + 'px ' + FONT;
    const labelFor = (i, kind) => {
      const t = temps[i];
      if (t === null) return '';
      const x = xFor(i);
      const y = yForT(t);
      const txt = (kind === 'hi' ? 'H ' : kind === 'lo' ? 'L ' : '') + Math.round(t) + '°';
      const w = textWidth(txt, tempFont);
      const candidates = [{ yb: y - 11 }, { yb: y + 12 + fsTemp }];
      for (let k = 2; k <= 4; k += 1) candidates.push({ yb: y - 11 - k * (fsTemp * 0.6) });
      for (let k = 1; k <= 3; k += 1) candidates.push({ yb: y + 12 + fsTemp + k * (fsTemp * 0.6) });
      for (const cand of candidates) {
        let cx = x;
        const half = w / 2;
        if (cx - half < padL - 2) cx = padL - 2 + half;
        if (cx + half > W - 2) cx = W - 2 - half;
        const box = { x1: cx - half, x2: cx + half, y1: cand.yb - fsTemp, y2: cand.yb + 3 };
        if (box.y1 < 1 || box.y2 > baseY - 1) continue;
        if (occupied.some((o) => overlaps(o, box, 3))) continue;
        if (tempObstacles.some((o) => overlaps(o, box, 2))) continue;
        if (barsBoxes.some((o) => overlaps(o, box, 1))) continue;
        if (curveBoxes.some((o) => overlaps(o, box, 1))) continue;
        if (curveBoxesRef && overlaps(curveBoxesRef, box, 2)) continue;
        occupied.push(box);
        tempObstacles.push(box);
        tempObstacles.push({ x1: x - 7, x2: x + 7, y1: y - 7, y2: y + 7 });
        const fill = kind === 'hi' ? '#fdba74' : kind === 'lo' ? '#7dd3fc' : '#ffffff';
        return '<text x="' + cx.toFixed(1) + '" y="' + cand.yb.toFixed(1) + '" text-anchor="middle" fill="' + fill + '" font-size="' + fsTemp + '" font-weight="800" stroke="#0a1222" stroke-width="3" stroke-linejoin="round" paint-order="stroke">' + txt + '</text>';
      }
      const step = fsTemp * 0.6;
      const clearAbove = (yb) => {
        const half = w / 2;
        let cx = x;
        if (cx - half < padL - 2) cx = padL - 2 + half;
        if (cx + half > W - 2) cx = W - 2 - half;
        const box = { x1: cx - half, x2: cx + half, y1: yb - fsTemp, y2: yb + 3 };
        if (box.y1 < 1 || box.y2 > baseY - 1) return null;
        if (occupied.some((o) => overlaps(o, box, 3))) return null;
        if (tempObstacles.some((o) => overlaps(o, box, 2))) return null;
        if (barsBoxes.some((o) => overlaps(o, box, 1))) return null;
        if (curveBoxes.some((o) => overlaps(o, box, 1))) return null;
        if (curveBoxesRef && overlaps(curveBoxesRef, box, 2)) return null;
        return { cx, box };
      };
      let topLimit = y - 11 - 4 * step;
      for (const o of barsBoxes) {
        if (o.x2 >= x - w / 2 - 1 && o.x1 <= x + w / 2 + 1) topLimit = Math.min(topLimit, o.y1 - 6);
      }
      for (let yb = y - 11 - 5 * step; yb >= Math.max(fsTemp + 1, topLimit - 2 * step); yb -= step) {
        const hit = clearAbove(yb);
        if (!hit) continue;
        occupied.push(hit.box);
        tempObstacles.push(hit.box);
        tempObstacles.push({ x1: x - 7, x2: x + 7, y1: y - 7, y2: y + 7 });
        const fill = kind === 'hi' ? '#fdba74' : kind === 'lo' ? '#7dd3fc' : '#ffffff';
        return '<text x="' + hit.cx.toFixed(1) + '" y="' + yb.toFixed(1) + '" text-anchor="middle" fill="' + fill + '" font-size="' + fsTemp + '" font-weight="800" stroke="#0a1222" stroke-width="3" stroke-linejoin="round" paint-order="stroke">' + txt + '</text>';
      }
      tempObstacles.push({ x1: x - 7, x2: x + 7, y1: y - 7, y2: y + 7 });
      return '';
    };

    let dots = '';
    const dotR = dotR0;
    pts.forEach((p) => {
      const i = p[2];
      if (i === hiIdx || i === loIdx) return;
      if (slot >= 22 || i % 2 === 0) {
        dots += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (dotR - 1.5) + '" fill="#0b1322" stroke="#38bdf8" stroke-width="2"/>';
      }
    });
    const marker = (i, color) => {
      if (i < 0 || temps[i] === null) return '';
      const x = xFor(i);
      const y = yForT(temps[i]);
      return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (dotR + 2.5) + '" fill="' + color + '" fill-opacity="0.22"/>' +
        '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + dotR + '" fill="#0b1322" stroke="' + color + '" stroke-width="3"/>' +
        '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="2" fill="#ffffff"/>';
    };
    out += dots;
    out += marker(hiIdx, '#fb923c');
    if (loIdx !== hiIdx) out += marker(loIdx, '#38bdf8');

    let tempLabels = '';
    tempLabels += labelFor(hiIdx, 'hi');
    if (loIdx !== hiIdx) tempLabels += labelFor(loIdx, 'lo');
    {
      const minGap = fsTemp * 2.6;
      const stride = Math.max(1, Math.ceil(minGap / Math.max(slot, 1)));
      for (let i = 0; i < n; i += stride) {
        if (i === hiIdx || i === loIdx || temps[i] === null) continue;
        if (Math.abs(i - hiIdx) < stride * 0.75 || Math.abs(i - loIdx) < stride * 0.75) continue;
        tempLabels += labelFor(i, '');
      }
    }
    out += tempLabels;

    if (showRainLabels && hasPop) {
      const pctFont = '800 ' + fsPct + 'px ' + FONT;
      const pctGap = fsPct * 3.2;
      const stride = Math.max(1, Math.ceil(pctGap / Math.max(slot, 1)));
      let lastLabeled = -Infinity;
      for (let i = 0; i < n; i += 1) {
        const pop = pops[i];
        if (pop === null || pop < 10 || barTops[i] === null) continue;
        if (i % stride !== 0 && i !== n - 1) continue;
        if (xFor(i) - lastLabeled < pctGap && i !== 0) continue;
        const txt = Math.round(pop) + '%';
        const w = textWidth(txt, pctFont);
        const x = xFor(i);
        const by = barTops[i];
        const box = { x1: x - w / 2, x2: x + w / 2, y1: by - 6 - fsPct, y2: by - 3 };
        const fits = box.x1 >= padL - 4 && box.x2 <= W - 1 && !occupied.some((o) => overlaps(o, box, 2)) && !tempObstacles.some((o) => overlaps(o, box, 2));
        if (fits) {
          occupied.push(box);
          lastLabeled = x;
          out += '<text x="' + x.toFixed(1) + '" y="' + (by - 6).toFixed(1) + '" text-anchor="middle" fill="#7dd3fc" font-size="' + fsPct + '" font-weight="800">' + txt + '</text>';
          continue;
        }
        const bh = baseY - by;
        for (let k = 0; k < 4; k += 1) {
          const iy = by + fsPct + 4 + k * (fsPct + 3);
          const ibox = { x1: x - w / 2 - 2, x2: x + w / 2 + 2, y1: iy - fsPct, y2: iy + 3 };
          if (iy + 3 > baseY - 3) break;
          const fitsInside = bh >= fsPct + 9 && !tempObstacles.some((o) => overlaps(o, ibox, 1)) && !occupied.some((o) => overlaps(o, ibox, 1)) && !curveBoxes.some((o) => overlaps(o, ibox, 2));
          if (fitsInside) {
            occupied.push(ibox);
            lastLabeled = x;
            out += '<text x="' + x.toFixed(1) + '" y="' + iy.toFixed(1) + '" text-anchor="middle" fill="#ffffff" stroke="#0b2540" stroke-width="3" stroke-linejoin="round" paint-order="stroke" font-size="' + fsPct + '" font-weight="800">' + txt + '</text>';
            break;
          }
        }
      }
    }

    if (anyAmount) {
      const pillFont = '800 ' + fsPill + 'px ' + FONT;
      const pills = [];
      for (let i = 0; i < n; i += 1) {
        const rain = rows[i].rain || 0;
        if (rain <= 0) continue;
        const label = formatAmount(rain, metric, rainDec);
        const pw = Math.ceil(textWidth(label, pillFont)) + 12;
        pills.push({ i, cx: xFor(i), label, pw });
      }
      const rowRight = [-Infinity, -Infinity];
      const gap = 3;
      pills.forEach((pl) => {
        const left = pl.cx - pl.pw / 2;
        let row = -1;
        if (left >= rowRight[0] + gap) row = 0;
        else if (left >= rowRight[1] + gap) row = 1;
        pl.row = row;
        if (row >= 0) rowRight[row] = pl.cx + pl.pw / 2;
      });
      pills.forEach((pl) => {
        if (pl.row < 0) return;
        const y0 = baseY + 6 + pl.row * (pillH + 3);
        let px = pl.cx;
        const half = pl.pw / 2;
        if (px - half < 2) px = 2 + half;
        if (px + half > W - 2) px = W - 2 - half;
        out += '<rect x="' + (px - half).toFixed(1) + '" y="' + y0.toFixed(1) + '" width="' + pl.pw + '" height="' + pillH.toFixed(1) + '" rx="5" fill="#0d2236" stroke="rgba(56,189,248,0.48)" stroke-width="1"/>' +
          '<rect x="' + (px - half).toFixed(1) + '" y="' + y0.toFixed(1) + '" width="' + pl.pw + '" height="' + pillH.toFixed(1) + '" rx="5" fill="rgba(14,165,233,0.22)"/>' +
          '<text x="' + px.toFixed(1) + '" y="' + (y0 + pillH / 2 + fsPill * 0.36).toFixed(1) + '" text-anchor="middle" fill="#e0f2fe" font-size="' + fsPill + '" font-weight="800">' + esc(pl.label) + '</text>';
        if (Math.abs(px - pl.cx) > 1) {
          out += '<line x1="' + pl.cx.toFixed(1) + '" y1="' + (baseY + 1).toFixed(1) + '" x2="' + px.toFixed(1) + '" y2="' + y0.toFixed(1) + '" stroke="rgba(56,189,248,0.35)" stroke-width="1"/>';
        }
      });
    }

    const xLabels = [];
    const xFont = '700 ' + fsAxis + 'px ' + FONT;
    const labelText = (i) => {
      const d = rows[i].date;
      if (!d) return '';
      return hourLabel(d);
    };
    let widest = 0;
    for (let i = 0; i < n; i += 1) widest = Math.max(widest, textWidth(labelText(i), xFont));
    const minSpacing = widest + (narrow ? 10 : 14);
    const strideChoices = [1, 2, 3, 4, 6, 8, 12];
    let stride = strideChoices.find((s) => s * slot >= minSpacing) || 12;
    const chosen = [];
    for (let i = 0; i < n; i += stride) chosen.push(i);
    const placed = [];
    const xBox = (i) => {
      const txt = labelText(i);
      const w = textWidth(txt, xFont);
      let cx = xFor(i);
      if (cx - w / 2 < 1) cx = 1 + w / 2;
      if (cx + w / 2 > W - 1) cx = W - 1 - w / 2;
      return { i, cx, w, txt };
    };
    chosen.forEach((i) => placed.push(xBox(i)));
    if (n - 1 > chosen[chosen.length - 1]) {
      const last = xBox(n - 1);
      const prev = placed[placed.length - 1];
      if (prev && last.cx - last.w / 2 < prev.cx + prev.w / 2 + 8) placed.pop();
      placed.push(last);
    }
    const yTime = H - 4;
    for (let k = placed.length - 1; k > 0; k -= 1) {
      const a = placed[k - 1];
      const b = placed[k];
      if (b.cx - b.w / 2 < a.cx + a.w / 2 + 8) {
        placed.splice(k, 1);
      }
    }
    placed.forEach((p) => {
      const txt = p.txt;
      xLabels.push('<text x="' + p.cx.toFixed(1) + '" y="' + yTime.toFixed(1) + '" text-anchor="middle" fill="#cbd5e1" font-size="' + fsAxis + '" font-weight="700">' + esc(txt) + '</text>');
      xLabels.push('<line x1="' + xFor(p.i).toFixed(1) + '" y1="' + baseY.toFixed(1) + '" x2="' + xFor(p.i).toFixed(1) + '" y2="' + (baseY + 4).toFixed(1) + '" stroke="rgba(148,163,184,0.35)" stroke-width="1"/>');
    });
    out += xLabels.join('');

    if (liveTemp !== null && liveTemp >= yMin && liveTemp <= yMax) {
      const y = yForT(liveTemp);
      out += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="rgba(251,191,36,0.45)" stroke-width="1.2" stroke-dasharray="2 5"/>';
    }

    return out;
}


const DROP_SVG = '<svg width="12" height="14" viewBox="0 0 14 16" style="flex-shrink:0;display:block"><path d="M7 1.2C7 1.2 1.8 7.4 1.8 10.6a5.2 5.2 0 1 0 10.4 0C12.2 7.4 7 1.2 7 1.2z" fill="#38bdf8"/></svg>';
const WIND_SVG = '<svg width="16" height="14" viewBox="0 0 18 14" style="display:block;flex-shrink:0"><path d="M1 5h11a2 2 0 1 0-2-2M1 9h14a2 2 0 1 1-2 2M1 12h7" fill="none" stroke="#64748b" stroke-width="1.8" stroke-linecap="round"/></svg>';

function isInsidePicker(el) {
  let node = el;
  let guard = 0;
  while (node && guard < 80) {
    guard += 1;
    const name = String(node.localName || '').toLowerCase();
    if (name === 'hui-card-picker' || name === 'hui-card-preview' || name === 'hui-dialog-create-card') return true;
    if (node.parentNode) node = node.parentNode;
    else if (node.host) node = node.host;
    else break;
    if (node && node.nodeType === 11 && node.host) node = node.host;
  }
  return false;
}

function normalizeConfig(raw) {
  const c = raw && typeof raw === 'object' ? raw : {};
  const out = { type: 'custom:' + FW_TAG };
  Object.keys(BOOL_DEFAULTS).forEach((k) => { out[k] = c[k] === undefined ? BOOL_DEFAULTS[k] : Boolean(c[k]); });
  out.location_name = typeof c.location_name === 'string' ? c.location_name.trim() : '';
  out.home_button_label = typeof c.home_button_label === 'string' && c.home_button_label.trim() ? c.home_button_label.trim() : 'Home';
  out.home_navigation_path = typeof c.home_navigation_path === 'string' ? c.home_navigation_path.trim() : '';
  out.unit_system = ['auto', 'imperial', 'metric'].includes(c.unit_system) ? c.unit_system : 'auto';
  const days = Math.round(Number(c.outlook_days));
  out.outlook_days = Number.isFinite(days) && days > 0 ? clamp(days, 3, 8) : 8;
  ENTITY_KEYS.forEach((k) => { out[k] = typeof c[k] === 'string' ? c[k].trim() : ''; });
  Object.keys(c).forEach((k) => { if (!(k in out)) out[k] = c[k]; });
  return out;
}

const U = {
  tempToF: (v, u) => (v === null ? null : (/c/i.test(u) && !/f/i.test(u) ? v * 9 / 5 + 32 : (/k/i.test(u) ? (v - 273.15) * 9 / 5 + 32 : v))),
  tempFromF: (v, metric) => (v === null ? null : (metric ? (v - 32) * 5 / 9 : v)),
  deltaToF: (v, u) => (v === null ? null : (/c|k/i.test(u) && !/f/i.test(u) ? v * 9 / 5 : v)),
  deltaFromF: (v, metric) => (v === null ? null : (metric ? v * 5 / 9 : v)),
  windToMph: (v, u) => {
    if (v === null) return null;
    const s = String(u || '').toLowerCase();
    if (/km/.test(s)) return v / 1.609344;
    if (/m\/s|ms/.test(s)) return v * 2.236936;
    if (/kn|kt/.test(s)) return v * 1.150779;
    if (/ft\/s/.test(s)) return v * 0.681818;
    return v;
  },
  windFromMph: (v, metric) => (v === null ? null : (metric ? v * 1.609344 : v)),
  pressToInHg: (v, u) => {
    if (v === null) return null;
    const s = String(u || '').toLowerCase();
    if (/hpa|mbar|mb/.test(s)) return v * 0.0295299830714;
    if (/kpa/.test(s)) return v * 0.295299830714;
    if (/psi/.test(s)) return v * 2.036021;
    if (/mmhg/.test(s)) return v * 0.0393700787;
    if (s === 'pa' || s === 'pascal' || s === 'pascals') return v * 0.000295299830714;
    return v;
  },
  rainToIn: (v, u) => {
    if (v === null) return null;
    const s = String(u || '').toLowerCase();
    if (/mm/.test(s)) return v / 25.4;
    if (/cm/.test(s)) return v / 2.54;
    return v;
  },
  distToFt: (v, u) => {
    if (v === null) return null;
    const s = String(u || '').toLowerCase();
    if (/^m$|meter/.test(s)) return v * 3.28084;
    if (/km/.test(s)) return v * 3280.84;
    if (/mi/.test(s)) return v * 5280;
    if (/yd/.test(s)) return v * 3;
    return v;
  },
  visToMi: (v, u) => {
    if (v === null) return null;
    const s = String(u || '').toLowerCase();
    if (/km/.test(s)) return v / 1.609344;
    if (/^m$|meter/.test(s)) return v / 1609.344;
    if (/ft/.test(s)) return v / 5280;
    if (/yd/.test(s)) return v / 1760;
    return v;
  },
};

function demoForecasts() {
  const now = new Date();
  now.setMinutes(0, 0, 0);
  const temps = [58, 57, 56, 55, 54, 54, 53, 53, 54, 56, 59, 62, 65, 67, 68, 68, 67, 65, 63, 61, 60, 59, 58, 57];
  const pops = [5, 5, 10, 10, 15, 20, 25, 30, 45, 60, 70, 75, 65, 50, 40, 30, 25, 20, 15, 10, 10, 5, 5, 5];
  const rain = [0, 0, 0, 0, 0, 0, 0, 0.01, 0.03, 0.06, 0.09, 0.08, 0.05, 0.02, 0.01, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  const hourly = temps.map((t, i) => ({
    datetime: new Date(now.getTime() + (i + 1) * 3600000).toISOString(),
    temperature: t,
    precipitation_probability: pops[i],
    precipitation: rain[i],
    condition: pops[i] >= 50 ? 'rainy' : (pops[i] >= 25 ? 'cloudy' : 'partlycloudy'),
  }));
  const day = new Date();
  day.setHours(8, 0, 0, 0);
  const dailySpec = [
    ['partlycloudy', 68, 53, 20, 0.01, 6],
    ['rainy', 64, 52, 75, 0.34, 12],
    ['lightning-rainy', 61, 50, 90, 0.82, 18],
    ['rainy', 62, 49, 60, 0.21, 9],
    ['cloudy', 65, 48, 30, 0.02, 7],
    ['partlycloudy', 69, 50, 10, 0, 5],
    ['sunny', 72, 51, 0, 0, 4],
    ['partlycloudy', 70, 52, 15, 0, 6],
  ];
  const daily = dailySpec.map((d, i) => ({
    datetime: new Date(day.getTime() + i * 86400000).toISOString(),
    condition: d[0], temperature: d[1], templow: d[2], precipitation_probability: d[3], precipitation: d[4], wind_speed: d[5],
  }));
  return { hourly, daily };
}

const DEMO = {
  condition: 'partlycloudy',
  tempF: 64.2, feelsF: 62.8, humidity: 72, dewF: 55.1, heatF: 64.2, chillF: 62.8,
  windMph: 7.4, windAvgMph: 5.8, gustMph: 14.2, lullMph: 2.1, dir: 227, avgDir: 241,
  rainRateIn: 0.04, todayIn: 0.32, yesterdayIn: 0.18, monthIn: 2.46, lastMonthIn: 3.91, ytdIn: 18.72, lastYearIn: 21.05,
  pressureInHg: 30.04, trend: 'Falling', uv: 3.2, uvDesc: 'Moderate', solar: 412, lux: 28400,
  visMi: 9.4, cloudFt: 3200, freezeFt: 8400, moon: 'waxing_gibbous',
  battery: 92, voltage: 2.61, signal: -58,
  yearHighF: 96.4, yearLowF: 31.8, swingF: 34.6, rainDays: 64, wettestIn: 1.92, solarYear: 1684, freezeFree: 341,
};

function autoDetectEntities(hass) {
  if (!hass || !hass.states) return {};
  const states = hass.states;
  const all = Object.values(states).filter((s) => {
    const domain = String(s.entity_id || '').split('.')[0];
    return ['sensor', 'input_number', 'input_text', 'input_datetime'].includes(domain);
  });
  const dc = (s) => String((s.attributes && s.attributes.device_class) || '').toLowerCase();
  const unit = (s) => String((s.attributes && s.attributes.unit_of_measurement) || '').toLowerCase();
  const text = (s) => (s.entity_id + ' ' + String((s.attributes && s.attributes.friendly_name) || '')).toLowerCase().replace(/[_\-.]+/g, ' ');
  const penalty = (s) =>
    (/utility|accumulation|_0\b|raw|uncorrected|checked|settled/.test(text(s)) ? 3 : 0) +
    (['unavailable', 'unknown'].includes(s.state) ? 2 : 0) +
    (/accurate|corrected|calibrated/.test(text(s)) ? -2 : 0);
  const used = new Set();
  const take = (predicate, prefer) => {
    const hits = all.filter((s) => !used.has(s.entity_id) && predicate(s));
    hits.sort((a, b) => {
      const pa = penalty(a) + (prefer && prefer.test(text(a)) ? -1 : 0);
      const pb = penalty(b) + (prefer && prefer.test(text(b)) ? -1 : 0);
      return pa - pb || a.entity_id.length - b.entity_id.length || a.entity_id.localeCompare(b.entity_id);
    });
    if (!hits.length) return '';
    used.add(hits[0].entity_id);
    return hits[0].entity_id;
  };
  const isTemp = (s) => dc(s) === 'temperature' || /°|deg/.test(unit(s));
  const isRainAmt = (s) => (dc(s) === 'precipitation' || /rain|precip/.test(text(s))) && /^(in|mm|cm|")$/.test(unit(s).trim());
  const isWindSpd = (s) => dc(s) === 'wind_speed' || (/wind/.test(text(s)) && /mph|km\/h|m\/s|kn|kt/.test(unit(s)));
  const isDir = (s) => dc(s) === 'wind_direction' || (/wind/.test(text(s)) && /dir|bearing/.test(text(s)) && !/cardinal/.test(text(s)));
  const found = {};
  const weather = Object.keys(states).filter((id) => id.startsWith('weather.')).sort((a, b) => (['unavailable', 'unknown'].includes(states[a].state) ? 1 : 0) - (['unavailable', 'unknown'].includes(states[b].state) ? 1 : 0) || a.length - b.length);
  if (weather.length) found.weather_entity = weather[0];

  found.rain_yesterday_entity = take((s) => isRainAmt(s) && /yesterday/.test(text(s)));
  found.rain_today_entity = take((s) => isRainAmt(s) && /today|daily rain|rain daily/.test(text(s)) && !/yesterday|forecast|probab|chance/.test(text(s)));
  found.rain_last_month_entity = take((s) => /rain|precip/.test(text(s)) && /last month|previous month/.test(text(s)));
  found.rain_month_entity = take((s) => isRainAmt(s) && /month/.test(text(s)) && !/last|previous|forecast/.test(text(s)));
  found.rain_last_year_entity = take((s) => /rain|precip/.test(text(s)) && /last year|previous year/.test(text(s)));
  found.year_rain_entity = take((s) => isRainAmt(s) && /year/.test(text(s)) && !/last|previous|days|wettest|forecast/.test(text(s)));
  if (found.year_rain_entity) found.rain_ytd_entity = found.year_rain_entity;
  found.rain_rate_entity = take((s) => (dc(s) === 'precipitation_intensity' || (/\/\s*h/.test(unit(s)) && /rain|precip/.test(text(s)))) && !/probab|chance/.test(text(s)), /precipitation rate/);

  found.year_temp_high_entity = take((s) => isTemp(s) && /year/.test(text(s)) && /high|max/.test(text(s)));
  found.year_temp_low_entity = take((s) => isTemp(s) && /year/.test(text(s)) && /low|min/.test(text(s)));
  found.year_swing_entity = take((s) => /swing/.test(text(s)));
  found.year_rain_days_entity = take((s) => /days with rain|rain days|rainy days|days of rain/.test(text(s)));
  found.year_wettest_day_entity = take((s) => /wettest/.test(text(s)));
  found.year_solar_energy_entity = take((s) => /solar energy/.test(text(s)) || (/year/.test(text(s)) && /kwh/.test(unit(s))));
  found.year_freeze_free_days_entity = take((s) => /freeze free|frost free/.test(text(s)));

  found.feels_like_entity = take((s) => isTemp(s) && /feels|apparent/.test(text(s)));
  found.dew_point_entity = take((s) => isTemp(s) && /dew/.test(text(s)));
  found.heat_index_entity = take((s) => isTemp(s) && /heat index/.test(text(s)));
  found.wind_chill_entity = take((s) => isTemp(s) && /wind chill|chill/.test(text(s)));
  found.temperature_entity = take((s) => isTemp(s) && /temp/.test(text(s)) && !/wet bulb|dew|feels|apparent|heat|chill|high|low|swing|year|indoor|cpu|gpu|disk|battery/.test(text(s)), /weather/);
  found.humidity_entity = take((s) => dc(s) === 'humidity' || (/humid/.test(text(s)) && unit(s) === '%'), /weather/);

  found.wind_gust_entity = take((s) => isWindSpd(s) && /gust/.test(text(s)), /weather/);
  found.wind_lull_entity = take((s) => isWindSpd(s) && /lull/.test(text(s)), /weather/);
  found.wind_speed_average_entity = take((s) => isWindSpd(s) && /average|avg|mean/.test(text(s)), /weather/);
  found.wind_speed_entity = take((s) => isWindSpd(s) && !/gust|lull|average|avg|mean|forecast/.test(text(s)), /weather/);
  found.wind_direction_average_entity = take((s) => isDir(s) && /average|avg|mean/.test(text(s)), /weather/);
  found.wind_direction_entity = take((s) => isDir(s) && !/average|avg|mean/.test(text(s)), /weather/);
  found.wind_cardinal_entity = take((s) => /cardinal/.test(text(s)));

  found.pressure_trend_entity = take((s) => /pressure/.test(text(s)) && /trend/.test(text(s)));
  found.pressure_entity = take((s) => (dc(s) === 'atmospheric_pressure' || /pressure/.test(text(s))) && !/trend|vapor|station pressure/.test(text(s)), /sea level/);
  found.uv_description_entity = take((s) => /uv/.test(text(s)) && /desc|level|category|risk/.test(text(s)));
  found.uv_entity = take((s) => /(^| )uv( |$)|uv index/.test(text(s)) && !/desc/.test(text(s)) && fin(s.state) !== null);
  found.solar_radiation_entity = take((s) => dc(s) === 'irradiance' || /solar rad|irradiance/.test(text(s)));
  found.illuminance_entity = take((s) => dc(s) === 'illuminance' || /illuminance|\blux\b/.test(text(s)), /weather|station/);
  found.visibility_entity = take((s) => /visibility/.test(text(s)));
  found.cloud_base_entity = take((s) => /cloud base|cloud height|ceiling/.test(text(s)));
  found.freezing_altitude_entity = take((s) => /freez(ing)? (altitude|level)|frost level/.test(text(s)));
  found.moon_phase_entity = take((s) => /moon/.test(text(s)) && /phase/.test(text(s)));

  found.updated_entity = take((s) => dc(s) === 'timestamp' && /updated|last update|last report/.test(text(s)) && /weather|station|sensor/.test(text(s)));
  found.battery_voltage_entity = take((s) => (dc(s) === 'voltage' || unit(s) === 'v') && /weather|station/.test(text(s)), /weather/);
  found.battery_entity = take((s) => dc(s) === 'battery' && /weather|station/.test(text(s)), /weather/);
  found.signal_entity = take((s) => dc(s) === 'signal_strength' && /weather|station|hub|hb/.test(text(s)));

  const patch = {};
  Object.entries(found).forEach(([k, v]) => { if (v) patch[k] = v; });
  return patch;
}

const STYLE = `
  svg { pointer-events: none; }
  :host {
    display: block;
    height: 100%;
    min-height: 0;
    container-type: inline-size;
    container-name: fw-card;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Inter", sans-serif;
    color: #f8fafc;
    -webkit-font-smoothing: antialiased;
  }
  * { box-sizing: border-box; }
  .wrap {
    height: 100%;
    min-height: 0;
    display: grid;
    grid-template-rows: 66px minmax(0, 306fr) minmax(0, 494fr) 104px;
    gap: 10px;
    padding: 6px 10px 10px;
    box-sizing: border-box;
    overflow: hidden;
  }
  .wrap.flow { height: auto; grid-template-rows: none; grid-auto-rows: auto; overflow: visible; padding: 6px 10px 12px; }
  .panel {
    background: linear-gradient(180deg, #0f192d 0%, #0b1322 100%);
    border: 1px solid rgba(148, 163, 184, 0.16);
    border-radius: 16px;
    padding: 14px 18px;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    min-height: 0;
    min-width: 0;
  }
  .p-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; flex-shrink: 0; gap: 8px; min-width: 0; }
  .p-title { font-size: 14px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; color: #cbd5e1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
  .p-sub { font-size: 14px; font-weight: 700; color: #38bdf8; letter-spacing: 0.3px; white-space: nowrap; flex-shrink: 0; }
  [data-eid] { cursor: pointer; }

  .hero { flex-direction: row; align-items: center; justify-content: space-between; padding: 0 20px; min-height: 66px; gap: 12px; background: linear-gradient(90deg, #101d35 0%, #0c1527 65%, #0e192e 100%); overflow: visible; }
  .hero-left { display: flex; align-items: center; gap: 18px; min-width: 0; }
  .hero-icon { display: flex; align-items: center; flex-shrink: 0; }
  .hero-temp { font-size: 42px; font-weight: 800; letter-spacing: -1px; color: #ffffff; line-height: 1; white-space: nowrap; font-variant-numeric: tabular-nums; }
  .hero-meta { display: flex; align-items: center; gap: 12px; margin-left: 8px; white-space: nowrap; min-width: 0; }
  .hero-cond { font-size: 20px; font-weight: 700; color: #f1f5f9; }
  .hero-sep { color: #475569; font-size: 18px; }
  .hero-loc { font-size: 16px; font-weight: 600; color: #94a3b8; }
  .hero-right { display: flex; align-items: center; justify-content: flex-end; gap: 10px; flex-wrap: wrap; min-width: 0; }
  .chip {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 7px 14px; border-radius: 10px;
    background: rgba(15, 23, 42, 0.85);
    border: 1px solid rgba(148, 163, 184, 0.22);
    font-size: 14px; font-weight: 700; color: #e2e8f0; white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }
  .chip .chip-k { color: #94a3b8; font-weight: 700; font-size: 12px; letter-spacing: 0.6px; text-transform: uppercase; }
  .chip.home-btn { background: rgba(56, 189, 248, 0.14); border-color: rgba(56, 189, 248, 0.45); color: #7dd3fc; cursor: pointer; user-select: none; text-transform: uppercase; font-weight: 800; letter-spacing: 0.4px; }
  .chip.home-btn:hover { background: rgba(56, 189, 248, 0.24); }
  .chip.home-btn:focus-visible { outline: 2px solid #7dd3fc; outline-offset: 2px; }
  .dot { width: 7px; height: 7px; border-radius: 50%; display: inline-block; flex-shrink: 0; }
  .dot.green { background: #10b981; box-shadow: 0 0 8px #10b981; }

  .row4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; min-height: 0; }
  .m-row { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
  .m-top { display: flex; justify-content: space-between; align-items: baseline; gap: 6px; min-width: 0; }
  .m-lbl { font-size: 15px; font-weight: 600; color: #cbd5e1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .m-bar { height: 6px; border-radius: 999px; background: rgba(148, 163, 184, 0.16); overflow: hidden; }
  .m-fill { height: 100%; border-radius: 999px; }


  .precip-top { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px; }
  .stat-box { background: rgba(15, 23, 42, 0.65); border: 1px solid rgba(148, 163, 184, 0.15); border-radius: 12px; padding: 16px; display: flex; flex-direction: column; gap: 4px; min-width: 0; }
  .stat-box .sb-lbl { font-size: 14px; font-weight: 600; color: #94a3b8; }
  .stat-box .sb-val { font-size: 30px; font-weight: 800; color: #f8fafc; font-variant-numeric: tabular-nums; line-height: 1.1; white-space: nowrap; }
  .stat-box .sb-sub { font-size: 12.5px; color: #64748b; font-weight: 600; }
  .precip-bars { display: flex; flex-direction: column; gap: 18px; margin-top: auto; }
  .cmp-val { font-size: 18px; font-weight: 800; font-variant-numeric: tabular-nums; white-space: nowrap; }
  .cmp-val .hi-blue { color: #38bdf8; }
  .cmp-val .hi-green { color: #34d399; }
  .cmp-val .muted { color: #94a3b8; font-weight: 700; }


  .row2 { display: grid; grid-template-columns: 1.12fr 0.88fr; gap: 12px; min-height: 0; }
  .fc-head-right { display: flex; align-items: center; gap: 14px; flex-shrink: 0; }
  .fc-empty { font-size: 15px; color: #94a3b8; padding: 12px 0; }

  .outlook-cols, .o-row { display: grid; grid-template-columns: minmax(64px, 112px) 44px minmax(96px, 150px) minmax(64px, 104px) minmax(70px, 114px) minmax(64px, 1fr); align-items: center; column-gap: 4px; }
  .outlook-cols { padding: 0 12px 8px; border-bottom: 1px solid rgba(148, 163, 184, 0.16); font-size: 12.5px; font-weight: 800; letter-spacing: 0.7px; text-transform: uppercase; color: #94a3b8; flex-shrink: 0; }
  .outlook-list { display: flex; flex-direction: column; justify-content: space-between; flex: 1; padding-top: 6px; min-height: 0; gap: 4px; }
  .o-row { padding: 7px 12px; border-radius: 10px; background: rgba(15, 23, 42, 0.36); border: 1px solid rgba(148, 163, 184, 0.08); min-height: 0; align-content: center; }
  .o-row.today { background: linear-gradient(90deg, rgba(14, 165, 233, 0.34), rgba(56, 189, 248, 0.18)); border-color: rgba(56, 189, 248, 0.75); box-shadow: inset 3px 0 0 #38bdf8; }
  .o-row.today .o-day-name { color: #7dd3fc; }
  .overview-pill { display: inline-flex; align-items: center; font-size: 15px; font-weight: 800; color: #e0f2fe; background: rgba(14, 165, 233, 0.20); border: 1px solid rgba(56, 189, 248, 0.45); border-radius: 999px; padding: 4px 13px; white-space: nowrap; font-variant-numeric: tabular-nums; }
  .o-day { display: flex; flex-direction: column; line-height: 1.15; min-width: 0; }
  .o-day-name { font-size: 18px; font-weight: 800; color: #f8fafc; white-space: nowrap; }
  .o-day-date { font-size: 12.5px; font-weight: 600; color: #94a3b8; white-space: nowrap; }
  .o-temps { display: flex; align-items: baseline; gap: 8px; font-variant-numeric: tabular-nums; }
  .o-hi { font-size: 21px; font-weight: 800; color: #fb7185; min-width: 38px; text-align: right; }
  .o-slash { font-size: 16px; color: #475569; font-weight: 600; }
  .o-lo { font-size: 19px; font-weight: 700; color: #38bdf8; min-width: 36px; }
  .o-pop { display: inline-flex; align-items: center; gap: 5px; font-size: 17px; font-weight: 800; color: #38bdf8; font-variant-numeric: tabular-nums; }
  .o-pop.low { color: #64748b; }
  .o-rain-in { display: inline-flex; align-items: center; justify-content: center; font-size: 16px; font-weight: 800; color: #e0f2fe; background: rgba(14, 165, 233, 0.18); border: 1px solid rgba(56, 189, 248, 0.32); border-radius: 8px; padding: 3px 10px; width: 82px; max-width: 100%; font-variant-numeric: tabular-nums; }
  .o-rain-in.heavy { background: rgba(14, 165, 233, 0.30); border-color: rgba(56, 189, 248, 0.60); color: #ffffff; }
  .o-rain-in.none { background: transparent; border-color: transparent; color: #475569; }
  .o-wind { display: inline-flex; align-items: center; justify-content: flex-end; gap: 6px; font-size: 16px; font-weight: 700; color: #cbd5e1; font-variant-numeric: tabular-nums; white-space: nowrap; }

  .row4.n3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .row4.n2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .row4.n1 { grid-template-columns: minmax(0, 1fr); }
  .row-rec { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; min-height: 0; }
  .rec-card { background: linear-gradient(180deg, #0f192d 0%, #0b1322 100%); border: 1px solid rgba(148, 163, 184, 0.16); border-radius: 14px; padding: 12px 18px; display: flex; flex-direction: column; justify-content: space-between; gap: 8px; overflow: hidden; min-height: 104px; min-width: 0; }
  .rec-top { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; min-width: 0; }
  .rec-lbl { font-size: 14px; font-weight: 800; letter-spacing: 0.6px; text-transform: uppercase; color: #94a3b8; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .rec-val { font-size: 23px; font-weight: 800; color: #f8fafc; font-variant-numeric: tabular-nums; white-space: nowrap; }
  .rec-bar { height: 7px; border-radius: 999px; background: rgba(148, 163, 184, 0.16); overflow: hidden; }
  .rec-sub { display: flex; justify-content: space-between; font-size: 14px; font-weight: 600; color: #cbd5e1; gap: 8px; white-space: nowrap; min-width: 0; }
  .rec-sub > span { overflow: hidden; text-overflow: ellipsis; }

  @container fw-card (max-width: 1199px) {
    .row4, .row4.n3 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .row4.n1 { grid-template-columns: minmax(0, 1fr); }
    .row-rec { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .wrap:not(.flow) .row4 { grid-template-rows: repeat(2, minmax(0, 1fr)); }
    .hero { flex-wrap: wrap; }
  }
  @container fw-card (max-width: 959px) {
    .row2 { grid-template-columns: minmax(0, 1fr); }
  }
  @container fw-card (max-width: 679px) {
    .row4, .row4.n3, .row4.n2, .row4.n1 { grid-template-columns: minmax(0, 1fr); }
    .row-rec { grid-template-columns: minmax(0, 1fr); }
    .wrap { gap: 8px; }
    .panel { padding: 12px 14px; }
    .hero { padding: 12px 14px; gap: 10px; }
    .hero-left { gap: 12px; flex-wrap: wrap; }
    .hero-temp { font-size: 38px; }
    .hero-meta { margin-left: 0; flex-wrap: wrap; gap: 6px 10px; white-space: normal; }
    .hero-cond { font-size: 18px; }
    .hero-right { justify-content: flex-start; width: 100%; gap: 8px; }
    .chip { padding: 6px 11px; font-size: 13px; }
    .outlook-cols, .o-row { grid-template-columns: minmax(58px, 1fr) 36px minmax(84px, 1.2fr) minmax(52px, 0.8fr) minmax(62px, 0.9fr); }
    .o-wind, .oc-wind { display: none; }
    .o-row { padding: 7px 8px; }
    .outlook-cols { padding: 0 8px 8px; }
    .o-day-name { font-size: 16px; }
    .o-hi { font-size: 18px; min-width: 32px; }
    .o-lo { font-size: 17px; min-width: 30px; }
    .o-rain-in { width: 100%; padding: 3px 6px; font-size: 14px; }
    .fc-head-right { gap: 8px; }
  }
  .panel { container-type: inline-size; container-name: fw-panel; }
  @container fw-panel (max-width: 600px) {
    .outlook-cols, .o-row { grid-template-columns: minmax(58px, 1fr) 36px minmax(84px, 1.2fr) minmax(52px, 0.8fr) minmax(62px, 0.9fr); }
    .o-wind, .oc-wind { display: none; }
    .o-rain-in { width: 100%; }
  }
  @container fw-panel (max-width: 520px) {
    .p-head { flex-wrap: wrap; row-gap: 6px; }
    .p-title { overflow: visible; text-overflow: clip; }
  }

  .pn-thermal { padding: 12px 18px; gap: 8px; }
  .tc-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex: 0 0 auto; min-width: 0; }
  .tc-title { font-size: 16px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; color: #cbd5e1; line-height: 1.25; white-space: nowrap; }
  .tc-badge { display: inline-flex; align-items: center; gap: 7px; padding: 4px 13px; border-radius: 999px; font-size: 14.5px; font-weight: 800; letter-spacing: 0.3px; white-space: nowrap; border: 1px solid; line-height: 1.3; }
  .tc-dot { width: 8px; height: 8px; border-radius: 50%; background: currentColor; box-shadow: 0 0 8px currentColor; flex-shrink: 0; }
  .tc-gauges { display: flex; align-items: center; justify-content: space-around; gap: 10px; flex: 1 1 auto; min-height: 0; overflow: hidden; }
  .tc-gauge { display: flex; align-items: center; justify-content: center; flex: 1; height: 100%; min-width: 0; }
  .tc-gauge svg { height: 100%; width: auto; max-height: 100%; display: block; }
  .tc-metrics { display: flex; flex-direction: column; gap: 5px; flex: 0 0 auto; }
  .tc-metric { display: grid; grid-template-columns: 92px minmax(0, 1fr) 74px; align-items: center; column-gap: 14px; min-width: 0; }
  .tc-lbl { font-size: 16px; font-weight: 600; color: #cbd5e1; white-space: nowrap; }
  .tc-val { font-size: 19px; font-weight: 800; color: #f8fafc; font-variant-numeric: tabular-nums; white-space: nowrap; text-align: right; }
  .tc-bar { height: 8px; border-radius: 999px; background: rgba(148, 163, 184, 0.16); overflow: hidden; }
  .tc-fill { height: 100%; border-radius: 999px; }

  .pn-wind { padding: 12px 14px 14px; }
  .wg-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 8px; min-width: 0; }
  .wg-title { font-size: 16px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; color: #cbd5e1; line-height: 1.3; white-space: nowrap; }
  .wg-pill { display: inline-flex; align-items: center; gap: 7px; padding: 4px 11px; border-radius: 999px; font-size: 14.5px; font-weight: 700; white-space: nowrap; font-variant-numeric: tabular-nums; background: rgba(30, 41, 59, 0.72); border: 1px solid rgba(148, 163, 184, 0.2); color: #e2e8f0; flex: 0 0 auto; }
  .wg-dot { width: 8px; height: 8px; border-radius: 50%; background: currentColor; box-shadow: 0 0 8px currentColor; flex: 0 0 auto; }
  .wg-force { opacity: 0.8; font-weight: 800; }
  .wg-pill.calm { background: rgba(56, 189, 248, 0.15); border-color: rgba(56, 189, 248, 0.5); color: #e0f2fe; }
  .wg-pill.breeze { background: rgba(52, 211, 153, 0.14); border-color: rgba(52, 211, 153, 0.5); color: #d1fae5; }
  .wg-pill.fresh { background: rgba(245, 158, 11, 0.15); border-color: rgba(245, 158, 11, 0.5); color: #fef3c7; }
  .wg-pill.gale { background: rgba(249, 115, 22, 0.16); border-color: rgba(249, 115, 22, 0.55); color: #ffedd5; }
  .wg-pill.storm { background: rgba(244, 63, 94, 0.16); border-color: rgba(244, 63, 94, 0.55); color: #ffe4e6; }
  .wg-body { display: grid; grid-template-columns: minmax(0, 190px) minmax(0, 1fr); gap: 10px 18px; align-items: center; min-width: 0; }
  .wg-compass { display: flex; flex-direction: column; align-items: center; gap: 6px; min-width: 0; }
  .wg-rose { width: 100%; max-width: 190px; height: auto; display: block; }
  .wg-rose text { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif; }
  .wg-rose text[font-size='13'], .wg-rose text[font-size='14'] { font-size: 15px; }
  .wg-needle, .wg-avg { transform-origin: 120px 120px; transform-box: view-box; }
  .wg-legend { display: flex; align-items: center; justify-content: center; gap: 14px; font-size: 14.5px; font-weight: 600; color: #94a3b8; }
  .wg-legend span { display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }
  .wg-legend i { display: inline-block; width: 16px; height: 3px; border-radius: 2px; }
  .wg-legend .wg-lg-live { background: #38bdf8; }
  .wg-legend .wg-lg-avg { background: rgba(167, 139, 250, 0.22); border: 2px solid #a78bfa; height: 8px; }
  .wg-bars { display: flex; flex-direction: column; gap: 9px; min-width: 0; }
  .wg-row { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
  .wg-top { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; min-width: 0; }
  .wg-lbl { font-size: 17px; font-weight: 600; color: #cbd5e1; white-space: nowrap; }
  .wg-val { font-size: 17px; font-weight: 800; color: #f8fafc; font-variant-numeric: tabular-nums; white-space: nowrap; }
  .wg-val small { font-size: 17px; font-weight: 700; color: #94a3b8; margin-left: 3px; }
  .wg-track { height: 6px; border-radius: 999px; background: rgba(148, 163, 184, 0.16); overflow: hidden; }
  .wg-fill { height: 100%; border-radius: 999px; }

  .pn-atmo { padding: 12px 14px 14px; }
  .as-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 10px; min-width: 0; flex: 0 0 auto; }
  .as-title { font-size: 16px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; color: #cbd5e1; line-height: 1.25; white-space: nowrap; }
  .as-trend-pill { display: inline-flex; align-items: center; gap: 6px; padding: 4px 11px; border-radius: 999px; font-size: 14px; font-weight: 800; letter-spacing: 0.3px; white-space: nowrap; flex-shrink: 0; font-variant-numeric: tabular-nums; line-height: 1.15; }
  .as-trend-pill svg { display: block; flex: 0 0 auto; }
  .p-rate-pill { display: inline-flex; align-items: center; gap: 7px; padding: 5px 12px; border-radius: 999px; font-size: 13px; font-weight: 800; white-space: nowrap; flex: 0 0 auto; background: rgba(30, 41, 59, 0.72); border: 1px solid rgba(148, 163, 184, 0.22); color: #cbd5e1; letter-spacing: 0.2px; line-height: 1.15; }
  .p-rate-pill .dot { width: 8px; height: 8px; border-radius: 50%; background: currentColor; box-shadow: 0 0 8px currentColor; flex: 0 0 auto; }
  .p-rate-pill.active { background: rgba(56, 189, 248, 0.15); border-color: rgba(56, 189, 248, 0.5); color: #e0f2fe; }
  .as-main { display: grid; grid-template-columns: 145px minmax(0, 1fr); gap: 14px; align-items: center; flex: 1 1 auto; min-height: 0; }
  .as-gauge { display: flex; align-items: center; justify-content: center; height: 100%; min-width: 0; }
  .as-gauge-svg { height: 100%; width: auto; max-height: 176px; display: block; }
  .as-gauge-svg text { font-weight: 700; }
  .as-stack { display: flex; flex-direction: column; justify-content: center; gap: 10px; min-width: 0; }
  .as-panel { display: flex; align-items: center; justify-content: space-between; gap: 8px; background: rgba(15, 23, 42, 0.66); border: 1px solid rgba(148, 163, 184, 0.14); border-radius: 9px; padding: 9px 12px; min-width: 0; }
  .as-lbl { font-size: 16px; font-weight: 600; color: #cbd5e1; white-space: nowrap; }
  .as-val { font-size: 18px; font-weight: 800; color: #f8fafc; font-variant-numeric: tabular-nums; white-space: nowrap; display: inline-flex; align-items: center; gap: 7px; }
  .as-unit { font-size: 12.5px; font-weight: 700; color: #94a3b8; margin-left: 2px; }
  .as-val .as-unit { margin-left: -3px; }
  .as-uv { font-size: 12px; font-weight: 800; padding: 2px 8px; border-radius: 999px; white-space: nowrap; letter-spacing: 0.2px; }
  .as-tiles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)) auto; gap: 8px; margin-top: 10px; flex: 0 0 auto; }
  .as-tile { background: rgba(15, 23, 42, 0.7); border: 1px solid rgba(148, 163, 184, 0.16); border-radius: 12px; padding: 8px 8px 9px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 5px; text-align: center; min-width: 0; }
  .as-tlbl { line-height: 15px; display: inline-flex; font-size: 13px; font-weight: 600; color: #94a3b8; white-space: nowrap; }
  .as-tval { font-size: 19px; font-weight: 800; color: #f8fafc; font-variant-numeric: tabular-nums; white-space: nowrap; line-height: 1.15; }
  .as-moon { padding: 6px 10px; }
  .as-moon .moon-svg { width: 24px; height: 24px; display: block; }

  #p-fc-24h { padding: 16px 18px 14px; gap: 12px; }
  .hr-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-width: 0; flex: 0 0 auto; }
  .hr-title { font-size: 17px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; color: #cbd5e1; white-space: nowrap; }
  .hr-legend { display: inline-flex; align-items: center; gap: 12px; margin-left: auto; font-size: 14.5px; font-weight: 600; color: #94a3b8; white-space: nowrap; padding: 4px 13px; border-radius: 999px; background: rgba(30, 41, 59, 0.72); border: 1px solid rgba(148, 163, 184, 0.22); line-height: 1.15; box-sizing: border-box; flex: 0 0 auto; min-height: 28px; margin-top: -1px; margin-bottom: -1px; }
  .hr-leg { display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }
  .hr-leg-line { width: 18px; height: 3px; border-radius: 2px; background: #38bdf8; box-shadow: 0 0 6px rgba(56, 189, 248, 0.6); }
  .hr-leg-bar { width: 10px; height: 13px; border-radius: 3px; background: linear-gradient(180deg, rgba(56, 189, 248, 0.75), rgba(3, 105, 161, 0.35)); border: 1px solid rgba(56, 189, 248, 0.4); }
  .hr-summary { display: flex; flex-wrap: wrap; gap: 7px; flex: 0 0 auto; }
  .hr-pill { display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: 999px; background: rgba(30, 41, 59, 0.72); border: 1px solid rgba(148, 163, 184, 0.2); color: #e2e8f0; font-size: 14.5px; font-weight: 700; white-space: nowrap; font-variant-numeric: tabular-nums; line-height: 1.3; }
  .hr-k { color: #94a3b8; font-weight: 700; letter-spacing: 0.3px; }
  .hr-v { font-weight: 800; }
  .hr-pill.rain { background: rgba(56, 189, 248, 0.15); border-color: rgba(56, 189, 248, 0.4); color: #7dd3fc; }
  .hr-pill.rain .hr-k { color: #7dd3fc; }
  .hr-pill.rain .hr-v { color: #e0f2fe; }
  .hr-chart { position: relative; width: 100%; flex: 1 1 auto; min-height: 0; }
  .hr-chart svg { display: block; width: 100%; height: 100%; overflow: visible; }
  .hr-chart svg text { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif; font-variant-numeric: tabular-nums; }

  .as-tiles.no-moon { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .wrap.flow .hr-chart { min-height: 260px; aspect-ratio: 990 / 418; flex: none; }
`;

class FullWeatherDashboardPageCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._uid = 'fw' + (++__uid) + 'x';
    this._hass = null;
    this._config = normalizeConfig({});
    this._forecasts = { hourly: [], daily: [] };
    this._lastFetch = 0;
    this._fetchedFor = '';
    this._fetching = false;
    this._fetchToken = 0;
    this._rendered = false;
    this._lastSig = '';
    this._shellKey = '';
    this._resizeObs = null;
    this._hourlyRows = null;
    this._flow = null;
  }

  static getConfigElement() {
    return document.createElement(FW_EDITOR_TAG);
  }

  static getStubConfig() {
    return {};
  }

  setConfig(config) {
    if (!config || typeof config !== 'object') throw new Error('Invalid configuration');
    const prev = this._config.weather_entity;
    this._config = normalizeConfig(config);
    if (prev !== this._config.weather_entity) {
      this._forecasts = { hourly: [], daily: [] };
      this._lastFetch = 0;
      this._fetchedFor = '';
    }
    this._lastSig = '';
    this._renderShell();
    this._update();
    this._maybeFetch();
  }

  getCardSize() { return 12; }

  getGridOptions() { return { columns: 'full', rows: 'auto', min_columns: 6 }; }

  connectedCallback() {
    if (!this._rendered) this._renderShell();
    if (!this._resizeObs && typeof ResizeObserver !== 'undefined') {
      this._resizeObs = new ResizeObserver(() => { this._applyFlow(); this._drawHourly(); });
      this._onWinResize = () => { this._applyFlow(); this._drawHourly(); };
      window.addEventListener('resize', this._onWinResize);
      this._resizeObs.observe(this);
    }
    this._lastSig = '';
    this._update();
    this._maybeFetch();
  }

  disconnectedCallback() {
    if (this._resizeObs) {
      this._resizeObs.disconnect();
      this._resizeObs = null;
    }
    if (this._onWinResize) {
      window.removeEventListener('resize', this._onWinResize);
      this._onWinResize = null;
    }
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._rendered) this._renderShell();
    const sig = this._signature();
    if (sig !== this._lastSig) {
      this._lastSig = sig;
      this._update();
    }
    this._maybeFetch();
  }

  _isDemo() {
    const configured = ENTITY_KEYS.some((k) => this._config[k]);
    return !configured || isInsidePicker(this);
  }

  _st(id) {
    if (!id || !this._hass || !this._hass.states) return null;
    return this._hass.states[id] || null;
  }

  _num(id) {
    const s = this._st(id);
    if (!s || s.state === 'unavailable' || s.state === 'unknown' || s.state === '') return null;
    return fin(s.state);
  }

  _str(id) {
    const s = this._st(id);
    if (!s || s.state === 'unavailable' || s.state === 'unknown' || s.state === '') return null;
    return String(s.state);
  }

  _unit(id) {
    const s = this._st(id);
    return s && s.attributes && s.attributes.unit_of_measurement ? String(s.attributes.unit_of_measurement) : '';
  }

  _attr(id, key) {
    const s = this._st(id);
    return s && s.attributes && s.attributes[key] !== undefined ? s.attributes[key] : null;
  }

  _wAttr(key) {
    const s = this._st(this._config.weather_entity);
    if (!s || !s.attributes || s.attributes[key] === undefined || s.attributes[key] === null) return null;
    return s.attributes[key];
  }

  _signature() {
    if (this._isDemo()) return 'demo|' + JSON.stringify(this._config) + '|' + (this._forecasts.hourly.length ? 'f' : '');
    const parts = [JSON.stringify(this._config)];
    ENTITY_KEYS.forEach((k) => {
      const s = this._st(this._config[k]);
      if (!s) { parts.push(k + ':none'); return; }
      const a = s.attributes || {};
      parts.push([k, s.state, a.unit_of_measurement, a.date, a.year, a.rain_days, a.temperature, a.humidity].join(':'));
    });
    parts.push('f' + this._forecasts.hourly.length + ':' + this._forecasts.daily.length);
    return parts.join('|');
  }

  _metric() {
    const c = this._config;
    if (c.unit_system === 'metric') return true;
    if (c.unit_system === 'imperial') return false;
    const us = this._hass && this._hass.config && this._hass.config.unit_system;
    if (us && us.temperature) return /c/i.test(us.temperature) && !/f/i.test(us.temperature);
    return false;
  }

  _moreInfo(entityId) {
    if (!entityId || this._isDemo()) return;
    this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId } }));
  }

  _navigate(path) {
    if (!path) return;
    const target = path.startsWith('/') || /^https?:/i.test(path) ? path : '/' + path;
    if (/^https?:/i.test(target)) { window.location.assign(target); return; }
    window.history.pushState(null, '', target);
    window.dispatchEvent(new CustomEvent('location-changed', { detail: { replace: false } }));
  }

  _bindMore(root) {
    if (!root) return;
    root.querySelectorAll('[data-eid]').forEach((el) => {
      const id = el.getAttribute('data-eid');
      if (!id) return;
      el.addEventListener('click', (ev) => { ev.stopPropagation(); this._moreInfo(id); });
    });
  }

  _maybeFetch() {
    if (this._isDemo() || !this._hass || !this._config.weather_entity) return;
    if (this._fetching) return;
    if (this._fetchedFor === this._config.weather_entity && Date.now() - this._lastFetch < 600000) return;
    this._fetchForecasts();
  }

  async _fetchForecasts() {
    const hass = this._hass;
    const eid = this._config.weather_entity;
    if (!hass || !eid) return;
    this._fetching = true;
    this._fetchedFor = eid;
    const token = ++this._fetchToken;
    const readList = (res) => {
      if (!res) return null;
      const bag = res.response || res.service_response || res;
      const entry = bag && bag[eid];
      return entry && Array.isArray(entry.forecast) ? entry.forecast : null;
    };
    const call = async (type) => {
      if (typeof hass.callWS !== 'function') return null;
      try {
        return readList(await hass.callWS({
          type: 'call_service', domain: 'weather', service: 'get_forecasts',
          service_data: { type }, target: { entity_id: eid }, return_response: true,
        }));
      } catch (e) {
        return null;
      }
    };
    try {
      let [h, d] = await Promise.all([call('hourly'), call('daily')]);
      if ((!h || !h.length) && typeof hass.callApi === 'function') {
        try {
          const r = await hass.callApi('POST', 'services/weather/get_forecasts?return_response', { entity_id: eid, type: 'hourly' });
          h = readList(r) || h;
        } catch (e) {}
      }
      if ((!d || !d.length) && typeof hass.callApi === 'function') {
        try {
          const r = await hass.callApi('POST', 'services/weather/get_forecasts?return_response', { entity_id: eid, type: 'daily' });
          d = readList(r) || d;
        } catch (e) {}
      }
      const attrFc = this._wAttr('forecast');
      if ((!h || !h.length) && Array.isArray(attrFc) && attrFc.length && attrFc[0] && attrFc[0].templow === undefined) h = attrFc;
      if ((!d || !d.length) && Array.isArray(attrFc) && attrFc.length && attrFc[0] && attrFc[0].templow !== undefined) d = attrFc;
      if (!this.isConnected || this._fetchToken !== token || this._config.weather_entity !== eid) return;
      if (Array.isArray(h) && h.length) this._forecasts.hourly = h;
      if (Array.isArray(d) && d.length) this._forecasts.daily = d;
      const ok = this._forecasts.hourly.length && this._forecasts.daily.length;
      this._lastFetch = ok ? Date.now() : Date.now() - 540000;
      this._lastSig = this._signature();
      this._fetching = false;
      this._renderForecasts(this._collect());
    } finally {
      if (this._fetchToken === token) this._fetching = false;
      if (this.isConnected && this._rendered && this._fetchToken === token) this._renderForecasts(this._collect());
      if (this.isConnected && this._config.weather_entity && this._config.weather_entity !== eid) this._maybeFetch();
    }
  }

  _sections() {
    const c = this._config;
    const demo = this._isDemo();
    const recordsMapped = RECORD_KEYS.some((k) => c[k]) || Boolean(c.rain_ytd_entity);
    return {
      hero: c.show_hero,
      thermal: c.show_thermal,
      wind: c.show_wind,
      precip: c.show_precipitation,
      atmo: c.show_atmosphere,
      hourly: c.show_hourly,
      outlook: c.show_outlook,
      records: c.show_records && (demo || recordsMapped),
    };
  }

  _renderShell() {
    this._rendered = true;
    const s = this._sections();
    const key = JSON.stringify(s);
    if (key === this._shellKey && this.shadowRoot.querySelector('.wrap')) return;
    this._shellKey = key;
    const panels4 = [
      [s.thermal, 'thermal', 'p-thermal'],
      [s.wind, 'wind', 'p-wind'],
      [s.precip, 'precip', 'p-hydro'],
      [s.atmo, 'atmo', 'p-atmo'],
    ].filter((p) => p[0]);
    const row4 = panels4.map((p) => '<div class="panel pn-' + p[1] + '" id="' + p[2] + '"></div>').join('');
    const row2 = [
      s.hourly ? '<div class="panel" id="p-fc-24h"></div>' : '',
      s.outlook ? '<div class="panel" id="p-fc-out"></div>' : '',
    ].join('');
    const n4 = [s.thermal, s.wind, s.precip, s.atmo].filter(Boolean).length;
    const n2 = [s.hourly, s.outlook].filter(Boolean).length;
    this.shadowRoot.innerHTML =
      '<style>' + STYLE + '</style>' +
      '<div class="wrap" id="wrap">' +
        (s.hero ? '<div class="panel hero" id="p-hero"></div>' : '') +
        (n4 ? '<div class="row4 n' + n4 + '" id="row4">' + row4 + '</div>' : '') +
        (n2 ? '<div class="row2" id="row2"' + (n2 === 1 ? ' style="grid-template-columns:minmax(0, 1fr)"' : '') + '>' + row2 + '</div>' : '') +
        (s.records ? '<div class="row-rec" id="p-records"></div>' : '') +
      '</div>';
    this._flow = null;
    this._applyFlow();
  }

  _inEditPreview() {
    let node = this;
    let guard = 0;
    while (node && guard < 80) {
      guard += 1;
      const name = String(node.localName || '').toLowerCase();
      if (name === 'hui-dialog-edit-card' || name === 'hui-card-preview' || name === 'hui-dialog-create-card' || name === 'hui-card-picker') return true;
      if (node.nodeType === 1 && node.classList && node.classList.contains('element-preview')) return true;
      if (node.parentNode) node = node.parentNode;
      else if (node.host) node = node.host;
      else break;
      if (node && node.nodeType === 11 && node.host) node = node.host;
    }
    return false;
  }

  _fitHeight() {
    const preview = this._inEditPreview();
    if (preview !== this._preview) {
      this._preview = preview;
      this.style.height = preview ? 'auto' : '';
      this._flow = null;
    }
    const w = this.clientWidth || 0;
    if (preview || w < 1200) {
      if (this.style.height !== 'auto') this.style.height = 'auto';
      return;
    }
    const rect = this.getBoundingClientRect();
    let bottom = window.innerHeight;
    let node = this.parentNode;
    let guard = 0;
    while (node && guard < 80) {
      guard += 1;
      if (node.nodeType === 11 && node.host) { node = node.host; continue; }
      if (node.nodeType === 1 && String(node.localName).toLowerCase() === 'hui-card-options' && node.shadowRoot) {
        const box = node.shadowRoot.querySelector('.card');
        if (box) bottom = Math.min(bottom, box.getBoundingClientRect().bottom);
      }
      node = node.parentNode || node.host || null;
    }
    const h = Math.floor(bottom - rect.top);
    if (h > 200 && this.style.height !== h + 'px') this.style.height = h + 'px';
  }

  _applyFlow() {
    const wrap = this.shadowRoot && this.shadowRoot.getElementById('wrap');
    if (!wrap) return;
    this._fitHeight();
    const w = this.clientWidth || 0;
    const h = this.clientHeight || 0;
    const flow = this._preview || w < 1200 || h < 640;
    if (flow === this._flow) return;
    this._flow = flow;
    wrap.classList.toggle('flow', flow);
    if (this._hass || this._isDemo()) this._renderForecasts(this._collect());
  }

  _collect() {
    const c = this._config;
    const metric = this._metric();
    const tu = metric ? '°C' : '°F';
    const wu = metric ? 'km/h' : 'mph';
    const ru = metric ? 'mm' : '"';
    const rlu = metric ? 'mm' : 'in';
    const rru = metric ? 'mm/h' : 'in/h';
    const rainDec = metric ? 1 : 2;
    const rateDec = metric ? 1 : 2;
    const out = { demo: this._isDemo(), metric, tu, wu, ru, rlu, rru, rainDec, rateDec, ids: {} };
    const tOut = (f) => U.tempFromF(f, metric);
    const dOut = (f) => U.deltaFromF(f, metric);
    const wOut = (m) => U.windFromMph(m, metric);
    const rOut = (i) => (i === null ? null : (metric ? i * 25.4 : i));

    if (out.demo) {
      const fc = demoForecasts();
      Object.assign(out, {
        condition: DEMO.condition,
        temp: tOut(DEMO.tempF), feels: tOut(DEMO.feelsF), humidity: DEMO.humidity, dew: tOut(DEMO.dewF), heat: tOut(DEMO.heatF), chill: tOut(DEMO.chillF),
        tempF: DEMO.tempF, dewF: DEMO.dewF, heatF: DEMO.heatF, chillF: DEMO.chillF,
        wind: wOut(DEMO.windMph), windAvg: wOut(DEMO.windAvgMph), gust: wOut(DEMO.gustMph), lull: wOut(DEMO.lullMph),
        windMph: DEMO.windMph, windAvgMph: DEMO.windAvgMph, gustMph: DEMO.gustMph, lullMph: DEMO.lullMph,
        dir: DEMO.dir, avgDir: DEMO.avgDir, card: cardinal(DEMO.dir),
        rainRate: rOut(DEMO.rainRateIn), today: rOut(DEMO.todayIn), yesterday: rOut(DEMO.yesterdayIn),
        month: rOut(DEMO.monthIn), lastMonth: rOut(DEMO.lastMonthIn), ytd: rOut(DEMO.ytdIn), lastYear: rOut(DEMO.lastYearIn),
        pressure: metric ? DEMO.pressureInHg / 0.0295299830714 : DEMO.pressureInHg, pressureInHg: DEMO.pressureInHg, pressureUnit: metric ? 'hPa' : 'inHg',
        trend: DEMO.trend, uv: DEMO.uv, uvDesc: DEMO.uvDesc, solar: DEMO.solar, lux: DEMO.lux,
        vis: metric ? DEMO.visMi * 1.609344 : DEMO.visMi, visUnit: metric ? 'km' : 'mi',
        cloud: metric ? DEMO.cloudFt * 0.3048 : DEMO.cloudFt, freeze: metric ? DEMO.freezeFt * 0.3048 : DEMO.freezeFt, altUnit: metric ? 'm' : 'ft',
        moon: DEMO.moon, updated: new Date(), battery: DEMO.battery, voltage: DEMO.voltage, signal: DEMO.signal,
        yearHigh: tOut(DEMO.yearHighF), yearLow: tOut(DEMO.yearLowF), swing: dOut(DEMO.swingF),
        yearHighDate: '2026-08-14', yearLowDate: '2026-01-22', swingDate: '2026-04-03',
        yearRain: rOut(DEMO.ytdIn), rainDays: DEMO.rainDays, wettest: rOut(DEMO.wettestIn), wettestDate: '2026-11-18',
        solarYear: DEMO.solarYear, freezeFree: DEMO.freezeFree, year: new Date().getFullYear(),
        hourly: fc.hourly, daily: fc.daily, fcTempUnit: '°F', fcRainUnit: 'in', fcWindUnit: 'mph',
      });
      return out;
    }

    const ids = out.ids;
    const tempEnt = this._num(c.temperature_entity) !== null ? c.temperature_entity : '';
    let tempF = null;
    if (tempEnt) { tempF = U.tempToF(this._num(tempEnt), this._unit(tempEnt)); ids.temp = tempEnt; }
    else if (fin(this._wAttr('temperature')) !== null) { tempF = U.tempToF(fin(this._wAttr('temperature')), this._wAttr('temperature_unit') || ''); ids.temp = c.weather_entity; }

    const feelsEnt = this._num(c.feels_like_entity) !== null ? c.feels_like_entity : '';
    let feelsF = null;
    if (feelsEnt) { feelsF = U.tempToF(this._num(feelsEnt), this._unit(feelsEnt)); ids.feels = feelsEnt; }
    else if (fin(this._wAttr('apparent_temperature')) !== null) { feelsF = U.tempToF(fin(this._wAttr('apparent_temperature')), this._wAttr('temperature_unit') || ''); ids.feels = c.weather_entity; }

    let humidity = this._num(c.humidity_entity);
    ids.humidity = c.humidity_entity;
    if (humidity === null && fin(this._wAttr('humidity')) !== null) { humidity = fin(this._wAttr('humidity')); ids.humidity = c.weather_entity; }

    const tempReading = (key) => {
      const id = c[key];
      const v = this._num(id);
      return v === null ? null : U.tempToF(v, this._unit(id));
    };
    let dewF = tempReading('dew_point_entity');
    ids.dew = c.dew_point_entity;
    if (dewF === null && fin(this._wAttr('dew_point')) !== null) { dewF = U.tempToF(fin(this._wAttr('dew_point')), this._wAttr('temperature_unit') || ''); ids.dew = c.weather_entity; }
    const heatF = tempReading('heat_index_entity');
    const chillF = tempReading('wind_chill_entity');

    const windReading = (key) => {
      const v = this._num(c[key]);
      return v === null ? null : U.windToMph(v, this._unit(c[key]));
    };
    let windMph = windReading('wind_speed_entity');
    ids.wind = c.wind_speed_entity;
    if (windMph === null && fin(this._wAttr('wind_speed')) !== null) { windMph = U.windToMph(fin(this._wAttr('wind_speed')), this._wAttr('wind_speed_unit') || ''); ids.wind = c.weather_entity; }
    const windAvgMph = windReading('wind_speed_average_entity');
    let gustMph = windReading('wind_gust_entity');
    ids.gust = c.wind_gust_entity;
    if (gustMph === null && fin(this._wAttr('wind_gust_speed')) !== null) { gustMph = U.windToMph(fin(this._wAttr('wind_gust_speed')), this._wAttr('wind_speed_unit') || ''); ids.gust = c.weather_entity; }
    const lullMph = windReading('wind_lull_entity');
    let dir = this._num(c.wind_direction_entity);
    ids.dir = c.wind_direction_entity;
    if (dir === null && fin(this._wAttr('wind_bearing')) !== null) { dir = fin(this._wAttr('wind_bearing')); ids.dir = c.weather_entity; }
    const avgDir = this._num(c.wind_direction_average_entity);
    const cardRaw = this._str(c.wind_cardinal_entity);
    const card = cardRaw && /^[a-z]{1,3}$/i.test(cardRaw.trim()) ? cardRaw.trim().toUpperCase() : cardinal(dir);

    const rainReading = (key) => {
      const v = this._num(c[key]);
      return v === null ? null : U.rainToIn(v, this._unit(c[key]));
    };
    const rainRateIn = rainReading('rain_rate_entity');
    const todayIn = rainReading('rain_today_entity');
    const yesterdayIn = rainReading('rain_yesterday_entity');
    const monthIn = rainReading('rain_month_entity');
    const lastMonthIn = rainReading('rain_last_month_entity');
    let ytdIn = rainReading('rain_ytd_entity');
    ids.ytd = c.rain_ytd_entity;
    if (ytdIn === null && !c.rain_ytd_entity) { ytdIn = rainReading('year_rain_entity'); ids.ytd = c.year_rain_entity; }
    const lastYearIn = rainReading('rain_last_year_entity');

    let pressureInHg = null;
    let pressureUnitRaw = '';
    ids.pressure = c.pressure_entity;
    if (this._num(c.pressure_entity) !== null) { pressureUnitRaw = this._unit(c.pressure_entity); pressureInHg = U.pressToInHg(this._num(c.pressure_entity), pressureUnitRaw); }
    else if (fin(this._wAttr('pressure')) !== null) { pressureUnitRaw = this._wAttr('pressure_unit') || ''; pressureInHg = U.pressToInHg(fin(this._wAttr('pressure')), pressureUnitRaw); ids.pressure = c.weather_entity; }
    const trend = this._str(c.pressure_trend_entity) || '';

    const distReading = (key) => {
      const v = this._num(c[key]);
      return v === null ? null : U.distToFt(v, this._unit(c[key]));
    };
    let visMi = null;
    const visV = this._num(c.visibility_entity);
    ids.vis = c.visibility_entity;
    if (visV !== null) visMi = U.visToMi(visV, this._unit(c.visibility_entity));
    else if (fin(this._wAttr('visibility')) !== null) { visMi = U.visToMi(fin(this._wAttr('visibility')), this._wAttr('visibility_unit') || ''); ids.vis = c.weather_entity; }

    let moon = this._str(c.moon_phase_entity) || '';
    ids.moon = c.moon_phase_entity;
    if (!moon && c.weather_entity && this._str(c.weather_entity + '') && this._wAttr('moon_phase')) { moon = String(this._wAttr('moon_phase')); ids.moon = c.weather_entity; }

    const updatedRaw = this._str(c.updated_entity);
    let updated = null;
    if (updatedRaw) { const d = new Date(updatedRaw); if (!Number.isNaN(d.getTime())) updated = d; }

    const ws = this._st(c.weather_entity);
    const condition = ws && !['unavailable', 'unknown'].includes(ws.state) ? String(ws.state) : '';

    const yearAttr = fin(this._attr(c.year_temp_high_entity, 'year')) ?? fin(this._attr(c.year_rain_entity, 'year')) ?? fin(this._attr(c.rain_ytd_entity, 'year'));
    let yearRain = rainReading('year_rain_entity');
    ids.yearRain = c.year_rain_entity;
    if (yearRain === null && !c.year_rain_entity) { yearRain = rainReading('rain_ytd_entity'); ids.yearRain = c.rain_ytd_entity; }
    let rainDays = this._num(c.year_rain_days_entity);
    if (rainDays === null) rainDays = fin(this._attr(c.year_rain_entity || c.rain_ytd_entity, 'rain_days'));

    const wTempUnit = this._wAttr('temperature_unit') || '°F';
    const wRainUnit = this._wAttr('precipitation_unit') || 'in';
    const wWindUnit = this._wAttr('wind_speed_unit') || 'mph';

    Object.assign(out, {
      condition,
      tempF, dewF, heatF, chillF,
      temp: tOut(tempF), feels: tOut(feelsF), humidity, dew: tOut(dewF), heat: tOut(heatF), chill: tOut(chillF),
      windMph, windAvgMph, gustMph, lullMph,
      wind: wOut(windMph), windAvg: wOut(windAvgMph), gust: wOut(gustMph), lull: wOut(lullMph),
      dir, avgDir, card,
      rainRate: rOut(rainRateIn), today: rOut(todayIn), yesterday: rOut(yesterdayIn), month: rOut(monthIn), lastMonth: rOut(lastMonthIn), ytd: rOut(ytdIn), lastYear: rOut(lastYearIn),
      pressureInHg,
      pressure: pressureInHg === null ? null : (metric ? pressureInHg / 0.0295299830714 : pressureInHg),
      pressureUnit: metric ? 'hPa' : 'inHg',
      trend,
      uv: this._num(c.uv_entity) ?? fin(this._wAttr('uv_index')),
      uvDesc: this._str(c.uv_description_entity) || '',
      solar: this._num(c.solar_radiation_entity),
      lux: this._num(c.illuminance_entity),
      vis: visMi === null ? null : (metric ? visMi * 1.609344 : visMi), visUnit: metric ? 'km' : 'mi',
      cloud: (() => { const f = distReading('cloud_base_entity'); return f === null ? null : (metric ? f * 0.3048 : f); })(),
      freeze: (() => { const f = distReading('freezing_altitude_entity'); return f === null ? null : (metric ? f * 0.3048 : f); })(),
      altUnit: metric ? 'm' : 'ft',
      moon,
      updated,
      battery: this._num(c.battery_entity),
      voltage: this._num(c.battery_voltage_entity),
      signal: this._num(c.signal_entity),
      yearHigh: tOut(tempReading('year_temp_high_entity')),
      yearLow: tOut(tempReading('year_temp_low_entity')),
      swing: dOut((() => { const v = this._num(c.year_swing_entity); return v === null ? null : U.deltaToF(v, this._unit(c.year_swing_entity)); })()),
      yearHighDate: this._attr(c.year_temp_high_entity, 'date') || '',
      yearLowDate: this._attr(c.year_temp_low_entity, 'date') || '',
      swingDate: this._attr(c.year_swing_entity, 'date') || '',
      yearRain: rOut(yearRain),
      rainDays,
      wettest: rOut(rainReading('year_wettest_day_entity')),
      wettestDate: this._attr(c.year_wettest_day_entity, 'date') || '',
      solarYear: this._num(c.year_solar_energy_entity),
      freezeFree: this._num(c.year_freeze_free_days_entity),
      year: yearAttr || new Date().getFullYear(),
      hourly: this._forecasts.hourly,
      daily: this._forecasts.daily,
      fcTempUnit: wTempUnit,
      fcRainUnit: wRainUnit,
      fcWindUnit: wWindUnit,
      hasWeather: Boolean(c.weather_entity),
    });
    ids.feels = ids.feels || c.feels_like_entity;
    ids.heat = c.heat_index_entity;
    ids.chill = c.wind_chill_entity;
    ids.windAvg = c.wind_speed_average_entity;
    ids.lull = c.wind_lull_entity;
    ids.avgDir = c.wind_direction_average_entity;
    ids.card = c.wind_cardinal_entity || ids.dir;
    ids.rainRate = c.rain_rate_entity;
    ids.today = c.rain_today_entity;
    ids.yesterday = c.rain_yesterday_entity;
    ids.month = c.rain_month_entity;
    ids.lastMonth = c.rain_last_month_entity;
    ids.lastYear = c.rain_last_year_entity;
    ids.trend = c.pressure_trend_entity;
    ids.uv = c.uv_entity || c.weather_entity;
    ids.uvDesc = c.uv_description_entity;
    ids.solar = c.solar_radiation_entity;
    ids.lux = c.illuminance_entity;
    ids.cloud = c.cloud_base_entity;
    ids.freeze = c.freezing_altitude_entity;
    ids.updated = c.updated_entity;
    ids.battery = c.battery_entity;
    ids.voltage = c.battery_voltage_entity;
    ids.signal = c.signal_entity;
    ids.yearHigh = c.year_temp_high_entity;
    ids.yearLow = c.year_temp_low_entity;
    ids.swing = c.year_swing_entity;
    ids.rainDays = c.year_rain_days_entity || ids.yearRain;
    ids.wettest = c.year_wettest_day_entity;
    ids.solarYear = c.year_solar_energy_entity;
    ids.freezeFree = c.year_freeze_free_days_entity;
    ids.weather = c.weather_entity;
    return out;
  }

  _eid(id) {
    return id ? ' data-eid="' + esc(id) + '"' : '';
  }

  _update() {
    if (!this._rendered) return;
    if (!this._hass && !this._isDemo()) return;
    this._renderShell();
    const d = this._collect();
    const $ = (id) => this.shadowRoot.getElementById(id);
    if ($('p-hero')) this._renderHero($('p-hero'), d);
    if ($('p-thermal')) this._renderThermal($('p-thermal'), d);
    if ($('p-wind')) this._renderWind($('p-wind'), d);
    if ($('p-hydro')) this._renderPrecip($('p-hydro'), d);
    if ($('p-atmo')) this._renderAtmo($('p-atmo'), d);
    this._renderForecasts(d);
    if ($('p-records')) this._renderRecords($('p-records'), d);
  }

  _renderHero(el, d) {
    const c = this._config;
    const ids = d.ids;
    const chips = [];
    if (c.show_hero_chips && c.show_hero_summary_chips) {
      if (d.wind !== null && d.wind !== undefined) {
        chips.push('<span class="chip"' + this._eid(ids.wind) + '>' + WIND_SVG + '<span class="chip-k">Wind</span>' + fmtNum(d.wind, 1) + ' ' + d.wu + (d.card ? ' ' + esc(d.card) : '') + '</span>');
      }
      if (d.rainRate !== null && d.rainRate !== undefined) {
        chips.push('<span class="chip"' + this._eid(ids.rainRate) + '>' + DROP_SVG + '<span class="chip-k">Rain</span>' + fmtNum(d.rainRate, d.rateDec) + ' ' + d.rru + '</span>');
      }
      if (d.uv !== null && d.uv !== undefined) {
        chips.push('<span class="chip"' + this._eid(ids.uv) + '><span class="chip-k">UV</span>' + fmtNum(d.uv, 1) + '</span>');
      } else if (d.humidity !== null && d.humidity !== undefined) {
        chips.push('<span class="chip"' + this._eid(ids.humidity) + '><span class="chip-k">Humidity</span>' + Math.round(d.humidity) + '%</span>');
      }
    }
    if (c.show_hero_chips) {
      if (d.updated) {
        chips.push('<span class="chip"' + this._eid(ids.updated) + '><span class="dot green"></span>' + esc(d.updated.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })) + '</span>');
      }
      if (d.battery !== null && d.battery !== undefined) {
        chips.push('<span class="chip"' + this._eid(ids.battery) + '><span class="chip-k">Batt</span>' + Math.round(d.battery) + '%' + (d.voltage !== null && d.voltage !== undefined ? ' · ' + fmtNum(d.voltage, 2) + 'V' : '') + '</span>');
      }
      if (d.signal !== null && d.signal !== undefined) {
        const rssi = d.signal;
        const bars = rssi > -55 ? 4 : (rssi > -68 ? 3 : (rssi > -80 ? 2 : 1));
        const sig = '<svg viewBox="0 0 20 14" width="18" height="13">' + [1, 2, 3, 4].map((b) => '<rect x="' + ((b - 1) * 5) + '" y="' + (14 - b * 3) + '" width="3.5" height="' + (b * 3) + '" rx="1" fill="' + (b <= bars ? '#10b981' : '#334155') + '"/>').join('') + '</svg>';
        chips.push('<span class="chip"' + this._eid(ids.signal) + '>' + sig + Math.round(rssi) + ' dBm</span>');
      }
    }
    const showHome = Boolean(c.show_home_button && c.home_navigation_path);
    if (showHome) {
      chips.push('<span class="chip home-btn" id="home-btn" role="button" tabindex="0" title="' + esc(c.home_button_label) + '">← ' + esc(c.home_button_label) + '</span>');
    }
    const meta = ['<span class="hero-cond"' + this._eid(ids.weather) + '>' + esc(condLabel(d.condition)) + '</span>'];
    if (c.show_hero_summary_chips && d.feels !== null && d.feels !== undefined) {
      meta.push('<span class="hero-sep">·</span><span class="hero-loc"' + this._eid(ids.feels) + '>Feels ' + fmtNum(d.feels, 1) + d.tu + '</span>');
    }
    if (c.location_name) {
      meta.push('<span class="hero-sep">·</span><span class="hero-loc">' + esc(c.location_name) + '</span>');
    }
    el.innerHTML =
      '<div class="hero-left">' +
        '<span class="hero-icon"' + this._eid(ids.weather) + '>' + condIcon(d.condition, 46, this._uid) + '</span>' +
        '<div class="hero-temp"' + this._eid(ids.temp) + '>' + (d.temp !== null && d.temp !== undefined ? fmtNum(d.temp, 1) + d.tu : '—') + '</div>' +
        '<div class="hero-meta">' + meta.join('') + '</div>' +
      '</div>' +
      '<div class="hero-right">' + chips.join('') + '</div>';
    this._bindMore(el);
    const hb = el.querySelector('#home-btn');
    if (hb) {
      hb.addEventListener('click', (ev) => { ev.stopPropagation(); this._navigate(c.home_navigation_path); });
      hb.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); this._navigate(c.home_navigation_path); }
      });
    }
  }

  _renderThermal(el, d) {
    const ids = d.ids;
    const temp = d.tempF;
    const hum = d.humidity;
    const tFrac = temp !== null && temp !== undefined ? clamp((temp - 20) / 90, 0, 1) : 0;
    const tAng = (-120 + tFrac * 240) * Math.PI / 180;
    const tdx = 72 + 48 * Math.sin(tAng), tdy = 62 - 48 * Math.cos(tAng);
    const tLen = 201.1;
    const hCirc = 2 * Math.PI * 48;
    const hOff = hCirc * (1 - clamp((hum ?? 0) / 100, 0, 1));
    const hCol = hum === null || hum === undefined ? '#38bdf8' : hum > 70 ? '#2dd4bf' : hum < 30 ? '#f59e0b' : '#38bdf8';
    const barPct = (v, lo, hi) => (v === null || v === undefined ? 0 : clamp((v - lo) / (hi - lo) * 100, 3, 100));
    const tval = (v) => (v === null || v === undefined ? '—' : fmtNum(v, 1) + d.tu);
    const status = comfortStatus(temp ?? null, d.feels !== null && d.feels !== undefined ? (d.metric ? d.feels * 9 / 5 + 32 : d.feels) : null, d.dewF ?? null, hum ?? null, d.heatF ?? null);
    const st = STATUS_STYLES[status.key];
    const gid = this._uid + 'tc';
    el.innerHTML =
      '<div class="tc-head">' +
        '<div class="tc-title">Thermal &amp; Comfort</div>' +
        '<span class="tc-badge" style="color:' + st.color + ';background:' + st.bg + ';border-color:' + st.border + '"><span class="tc-dot"></span>' + status.label + '</span>' +
      '</div>' +
      '<div class="tc-gauges">' +
        '<div class="tc-gauge"' + this._eid(ids.temp) + '>' +
          '<svg viewBox="0 0 144 118" role="img" aria-label="Air temperature">' +
            '<defs><linearGradient id="' + gid + '" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#38bdf8"/><stop offset="50%" stop-color="#22c55e"/><stop offset="100%" stop-color="#f97316"/></linearGradient></defs>' +
            '<path d="M 30.43 86 A 48 48 0 1 1 113.57 86" fill="none" stroke="rgba(148,163,184,0.18)" stroke-width="10" stroke-linecap="round"/>' +
            (tFrac > 0.01 ? '<path d="M 30.43 86 A 48 48 0 1 1 113.57 86" fill="none" stroke="url(#' + gid + ')" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + tLen + '" stroke-dashoffset="' + (tLen * (1 - tFrac)).toFixed(1) + '"/>' : '') +
            (d.temp !== null && d.temp !== undefined ? '<circle cx="' + tdx.toFixed(1) + '" cy="' + tdy.toFixed(1) + '" r="6" fill="#f8fafc" stroke="#0b1322" stroke-width="2.5"/>' : '') +
            '<text x="72" y="66" text-anchor="middle" fill="#ffffff" font-size="27" font-weight="800">' + (d.temp !== null && d.temp !== undefined ? fmtNum(d.temp, 1) + '°' : '—') + '</text>' +
            '<text x="72" y="86" text-anchor="middle" fill="#94a3b8" font-size="11.5" font-weight="700" letter-spacing="0.8">AIR TEMP</text>' +
          '</svg>' +
        '</div>' +
        '<div class="tc-gauge"' + this._eid(ids.humidity) + '>' +
          '<svg viewBox="0 0 144 118" role="img" aria-label="Humidity">' +
            '<circle cx="72" cy="62" r="48" fill="none" stroke="rgba(148,163,184,0.18)" stroke-width="10"/>' +
            (hum !== null && hum !== undefined && hum > 0 ? '<circle cx="72" cy="62" r="48" fill="none" stroke="' + hCol + '" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + hCirc.toFixed(1) + '" stroke-dashoffset="' + hOff.toFixed(1) + '" transform="rotate(-90 72 62)"/>' : '') +
            '<text x="72" y="66" text-anchor="middle" fill="#ffffff" font-size="27" font-weight="800">' + (hum !== null && hum !== undefined ? Math.round(hum) + '%' : '—') + '</text>' +
            '<text x="72" y="86" text-anchor="middle" fill="#94a3b8" font-size="11.5" font-weight="700" letter-spacing="0.8">HUMIDITY</text>' +
          '</svg>' +
        '</div>' +
      '</div>' +
      '<div class="tc-metrics">' +
        '<div class="tc-metric"' + this._eid(ids.dew) + '><span class="tc-lbl">Dew Point</span><div class="tc-bar"><div class="tc-fill" style="width:' + barPct(d.dewF, 0, 80).toFixed(1) + '%;background:#38bdf8"></div></div><span class="tc-val">' + tval(d.dew) + '</span></div>' +
        '<div class="tc-metric"' + this._eid(ids.heat) + '><span class="tc-lbl">Heat Index</span><div class="tc-bar"><div class="tc-fill" style="width:' + barPct(d.heatF, 20, 110).toFixed(1) + '%;background:#f59e0b"></div></div><span class="tc-val">' + tval(d.heat) + '</span></div>' +
        '<div class="tc-metric"' + this._eid(ids.chill) + '><span class="tc-lbl">Wind Chill</span><div class="tc-bar"><div class="tc-fill" style="width:' + barPct(d.chillF, 0, 100).toFixed(1) + '%;background:#34d399"></div></div><span class="tc-val">' + tval(d.chill) + '</span></div>' +
      '</div>';
    this._bindMore(el);
  }

  _renderWind(el, d) {
    const ids = d.ids;
    const wDir = d.dir ?? null;
    const wAvgDir = d.avgDir ?? null;
    const wSpd = d.windMph ?? null;
    const dirTxt = (d.card || '—') + (wDir !== null ? ' ' + Math.round(wDir) + '°' : '');
    const bf = wSpd !== null ? BEAUFORT.findIndex((b) => wSpd * 0.44704 < b[0]) : -1;
    const bfForce = wSpd === null ? null : (bf < 0 ? 12 : bf);
    const bfLabel = wSpd === null ? 'No Data' : (bf < 0 ? 'Hurricane' : BEAUFORT[bf][1]);
    const bfTone = bfForce === null ? '' : bfForce <= 2 ? ' calm' : bfForce <= 4 ? ' breeze' : bfForce <= 6 ? ' fresh' : bfForce <= 8 ? ' gale' : ' storm';
    const ticks = [];
    for (let a = 0; a < 360; a += 10) {
      const major = a % 90 === 0;
      const mid = a % 30 === 0;
      const r1 = major ? 80 : mid ? 83 : 86;
      const rad = (a - 90) * Math.PI / 180;
      ticks.push('<line x1="' + (120 + r1 * Math.cos(rad)).toFixed(1) + '" y1="' + (120 + r1 * Math.sin(rad)).toFixed(1) + '" x2="' + (120 + 90 * Math.cos(rad)).toFixed(1) + '" y2="' + (120 + 90 * Math.sin(rad)).toFixed(1) + '" stroke="' + (major ? 'rgba(148,163,184,0.55)' : mid ? 'rgba(148,163,184,0.38)' : 'rgba(148,163,184,0.22)') + '" stroke-width="' + (major ? 2 : 1.4) + '" stroke-linecap="round"/>');
    }
    const mphs = [d.windMph, d.windAvgMph, d.gustMph, d.lullMph].filter((v) => v !== null && v !== undefined);
    let wScale = 30;
    const wPeak = mphs.length ? Math.max(...mphs) : 0;
    if (wPeak > wScale) wScale = niceCeil(wPeak * 1.05);
    const windRow = (id, lbl, v, mph, col) =>
      '<div class="wg-row"' + this._eid(id) + '>' +
        '<div class="wg-top"><span class="wg-lbl">' + lbl + '</span><span class="wg-val"><span>' + (v !== null && v !== undefined ? fmtNum(v, 1) : '—') + '</span>' + (v !== null && v !== undefined ? '<small>' + d.wu + '</small>' : '') + '</span></div>' +
        '<div class="wg-track"><div class="wg-fill" style="width:' + (mph !== null && mph !== undefined && mph > 0 ? clamp(mph / wScale * 100, 2, 100).toFixed(1) : 0) + '%;background:' + col + '"></div></div>' +
      '</div>';
    const spdTxt = d.wind !== null && d.wind !== undefined ? fmtNum(d.wind, 1) : '—';
    const uid = this._uid;
    el.innerHTML =
      '<div class="wg-head">' +
        '<span class="wg-title">Wind</span>' +
        '<span class="wg-pill' + bfTone + '"' + this._eid(ids.wind) + '><span class="wg-dot"></span><span class="wg-force">' + (bfForce !== null ? 'F' + bfForce : '') + '</span><span class="wg-cond">' + esc(bfLabel) + '</span></span>' +
      '</div>' +
      '<div class="wg-body">' +
        '<div class="wg-compass">' +
          '<svg class="wg-rose" viewBox="0 0 240 240" role="img" aria-label="Wind direction compass"' + this._eid(ids.dir) + '>' +
            '<defs>' +
              '<radialGradient id="' + uid + 'wf" cx="50%" cy="42%" r="65%"><stop offset="0%" stop-color="rgba(30, 41, 59, 0.75)"/><stop offset="100%" stop-color="rgba(15, 23, 42, 0.55)"/></radialGradient>' +
              '<linearGradient id="' + uid + 'wn" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#7dd3fc"/><stop offset="100%" stop-color="#0ea5e9"/></linearGradient>' +
            '</defs>' +
            '<circle cx="120" cy="120" r="92" fill="none" stroke="rgba(148, 163, 184, 0.10)" stroke-width="1"/>' +
            ticks.join('') +
            '<circle cx="120" cy="120" r="76" fill="url(#' + uid + 'wf)" stroke="rgba(148, 163, 184, 0.24)" stroke-width="2"/>' +
            '<circle cx="120" cy="120" r="40" fill="none" stroke="rgba(148, 163, 184, 0.10)" stroke-width="1" stroke-dasharray="3 5"/>' +
            '<text x="120" y="17" text-anchor="middle" fill="#38bdf8" font-size="16" font-weight="800">N</text>' +
            '<text x="228" y="126" text-anchor="middle" fill="#cbd5e1" font-size="16" font-weight="800">E</text>' +
            '<text x="120" y="235" text-anchor="middle" fill="#cbd5e1" font-size="16" font-weight="800">S</text>' +
            '<text x="12" y="126" text-anchor="middle" fill="#cbd5e1" font-size="16" font-weight="800">W</text>' +
            (wAvgDir !== null ? '<g class="wg-avg" style="transform:rotate(' + wAvgDir + 'deg)"' + this._eid(ids.avgDir) + '><polygon points="120,46 110,28 130,28" fill="rgba(167, 139, 250, 0.22)" stroke="#a78bfa" stroke-width="2.4" stroke-linejoin="round"/></g>' : '') +
            (wDir !== null ? '<g class="wg-needle" style="transform:rotate(' + wDir + 'deg)"><polygon points="120,80 112,68 120,71 128,68" fill="#0b1322" opacity="0.9"/><line x1="120" y1="72" x2="120" y2="60" stroke="#38bdf8" stroke-width="3.2" stroke-linecap="round"/><polygon points="120,44 110,62 120,57 130,62" fill="url(#' + uid + 'wn)" stroke="#0b1322" stroke-width="1.2" stroke-linejoin="round"/></g>' : '') +
            '<text x="120" y="118" text-anchor="middle" fill="#ffffff" font-size="' + (spdTxt.length > 5 ? 26 : spdTxt.length > 4 ? 30 : 34) + '" font-weight="800" style="font-variant-numeric:tabular-nums">' + spdTxt + '</text>' +
            '<text x="120" y="138" text-anchor="middle" fill="#94a3b8" font-size="13" font-weight="700" letter-spacing="0.8">' + d.wu.toUpperCase() + '</text>' +
            '<text x="120" y="158" text-anchor="middle" fill="#38bdf8" font-size="14" font-weight="800">' + esc(dirTxt) + '</text>' +
          '</svg>' +
          '<div class="wg-legend"><span><i class="wg-lg-live"></i>Live</span><span><i class="wg-lg-avg"></i>Average</span></div>' +
        '</div>' +
        '<div class="wg-bars">' +
          windRow(ids.wind, 'Live', d.wind, d.windMph, '#38bdf8') +
          windRow(ids.windAvg, 'Average', d.windAvg, d.windAvgMph, '#60a5fa') +
          windRow(ids.gust, 'Gust', d.gust, d.gustMph, '#f59e0b') +
          windRow(ids.lull, 'Lull', d.lull, d.lullMph, '#34d399') +
        '</div>' +
      '</div>';
    this._bindMore(el);
  }

  _renderPrecip(el, d) {
    const ids = d.ids;
    const amt = (v) => (v === null || v === undefined ? '—' : fmtNum(v, d.rainDec) + d.ru);
    const maxM = Math.max(d.month ?? 0, d.lastMonth ?? 0, 0.01);
    const maxY = Math.max(d.ytd ?? 0, d.lastYear ?? 0, 0.01);
    el.innerHTML =
      '<div class="p-head">' +
        '<span class="p-title">Precipitation</span>' +
        (() => {
          const r = d.rainRate;
          const dry = r !== null && r !== undefined && Number(fmtNum(r, d.rateDec)) === 0;
          if (r === null || r === undefined) return '<span class="p-rate-pill"' + this._eid(ids.rainRate) + '><span class="dot"></span>RATE —</span>';
          if (dry) return '<span class="p-rate-pill"' + this._eid(ids.rainRate) + '><span class="dot"></span>Dry</span>';
          return '<span class="p-rate-pill active"' + this._eid(ids.rainRate) + '><span class="dot"></span>' + fmtNum(r, d.rateDec) + ' ' + d.rru + '</span>';
        })() +
      '</div>' +
      '<div class="precip-top">' +
        '<div class="stat-box"' + this._eid(ids.today) + '><span class="sb-lbl">Today</span><span class="sb-val">' + amt(d.today) + '</span><span class="sb-sub">Since midnight</span></div>' +
        '<div class="stat-box"' + this._eid(ids.yesterday) + '><span class="sb-lbl">Yesterday</span><span class="sb-val">' + amt(d.yesterday) + '</span><span class="sb-sub">24h total</span></div>' +
      '</div>' +
      '<div class="precip-bars">' +
        '<div class="m-row"' + this._eid(ids.month) + '>' +
          '<div class="m-top"><span class="m-lbl">Month vs Last</span><span class="cmp-val"><span class="hi-blue">' + amt(d.month) + '</span> <span class="muted">/ ' + amt(d.lastMonth) + '</span></span></div>' +
          '<div class="m-bar" style="height:8px"><div class="m-fill" style="width:' + (((d.month ?? 0) / maxM) * 100).toFixed(1) + '%;background:linear-gradient(90deg,#0284c7,#38bdf8)"></div></div>' +
        '</div>' +
        '<div class="m-row"' + this._eid(ids.ytd) + '>' +
          '<div class="m-top"><span class="m-lbl">YTD vs Last Year</span><span class="cmp-val"><span class="hi-green">' + amt(d.ytd) + '</span> <span class="muted">/ ' + amt(d.lastYear) + '</span></span></div>' +
          '<div class="m-bar" style="height:8px"><div class="m-fill" style="width:' + (((d.ytd ?? 0) / maxY) * 100).toFixed(1) + '%;background:linear-gradient(90deg,#059669,#34d399)"></div></div>' +
        '</div>' +
      '</div>';
    this._bindMore(el);
  }

  _renderAtmo(el, d) {
    const ids = d.ids;
    const slp = d.pressureInHg ?? null;
    const trendRaw = String(d.trend || '').trim().toLowerCase().replace(/[_-]+/g, ' ');
    let trend = null;
    if (trendRaw && trendRaw !== 'unknown' && trendRaw !== 'unavailable') {
      if (/ris|increas|rising|\bup\b/.test(trendRaw)) trend = { label: 'Rising', color: '#34d399', arrow: 'up' };
      else if (/fall|decreas|drop|\bdown\b/.test(trendRaw)) trend = { label: 'Falling', color: '#fb7185', arrow: 'down' };
      else if (/stead|stable|unchang|constant/.test(trendRaw)) trend = { label: 'Steady', color: '#38bdf8', arrow: 'flat' };
      else trend = { label: trendRaw.replace(/\b\w/g, (m) => m.toUpperCase()), color: '#38bdf8', arrow: 'flat' };
    }
    const pCol = trend ? trend.color : '#38bdf8';
    const pFrac = slp !== null ? clamp((slp * 33.8638866667 - 980) / 70, 0, 1) : 0;
    const polar = (r, deg) => { const rad = (deg - 90) * Math.PI / 180; return [80 + r * Math.cos(rad), 80 + r * Math.sin(rad)]; };
    const arc = (r, a0, a1) => { const [x1, y1] = polar(r, a0), [x2, y2] = polar(r, a1); return 'M ' + x1.toFixed(2) + ' ' + y1.toFixed(2) + ' A ' + r + ' ' + r + ' 0 ' + (Math.abs(a1 - a0) > 180 ? 1 : 0) + ' ' + (a1 >= a0 ? 1 : 0) + ' ' + x2.toFixed(2) + ' ' + y2.toFixed(2); };
    const pTicks = [];
    for (let i = 0; i <= 10; i++) {
      const a = -130 + 260 * (i / 10);
      const major = i % 5 === 0;
      const [x1, y1] = polar(51, a), [x2, y2] = polar(major ? 44 : 47, a);
      pTicks.push('<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="rgba(148,163,184,' + (major ? 0.55 : 0.3) + ')" stroke-width="' + (major ? 2 : 1.3) + '" stroke-linecap="round"/>');
    }
    const [nx, ny] = polar(42, -130 + 260 * pFrac);
    const pDec = d.metric ? 0 : 2;
    const slpTxt = d.pressure !== null && d.pressure !== undefined ? fmtNum(d.pressure, pDec) : '—';
    const scaleLbl = (inHg) => (d.metric ? Math.round(inHg / 0.0295299830714).toString() : inHg.toFixed(1));
    const uv = d.uv ?? null;
    const uvDescRaw = d.uvDesc || '';
    const uvBand = UV_BANDS.find((b) => (uv ?? 0) < b.max);
    const uvDesc = uvDescRaw ? uvDescRaw.replace(/[_-]+/g, ' ').trim().replace(/\b\w/g, (m) => m.toUpperCase()) : uvBand.label;
    const uvCol = uvBand.color;
    const moon = String(d.moon || '');
    const tileNum = (v) => { if (v === null || v === undefined) return '—'; const abs = Math.abs(v); const dec = abs >= 100 ? 0 : abs >= 10 ? 1 : 2; return v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }); };
    const intTxt = (v) => (v === null || v === undefined ? '—' : Math.round(v).toLocaleString('en-US'));
    const unit = (v, u) => (v !== null && v !== undefined ? '<span class="as-unit">' + u + '</span>' : '');
    const uid = this._uid;
    el.innerHTML =
      '<div class="as-head">' +
        '<div class="as-title">Atmosphere, Sky &amp; Solar</div>' +
        (trend ? '<span class="as-trend-pill"' + this._eid(ids.trend) + ' style="color:' + trend.color + ';background:' + trend.color + '24;border:1px solid ' + trend.color + '66">' + (() => { let p = 'M3 8h10M9.5 4.5 13 8l-3.5 3.5'; if (trend.arrow === 'up') p = 'M8 13V3M4.5 6.5 8 3l3.5 3.5'; if (trend.arrow === 'down') p = 'M8 3v10M4.5 9.5 8 13l3.5-3.5'; return '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="' + p + '" fill="none" stroke="' + trend.color + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'; })() + '<span>' + esc(trend.label) + '</span></span>' : '') +
      '</div>' +
      '<div class="as-main">' +
        '<div class="as-gauge"' + this._eid(ids.pressure) + '>' +
          '<svg class="as-gauge-svg" viewBox="0 0 160 150" role="img" aria-label="Barometric pressure ' + slpTxt + ' ' + d.pressureUnit + '">' +
            '<defs><linearGradient id="' + uid + 'pg" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="' + pCol + '" stop-opacity="0.55"/><stop offset="100%" stop-color="' + pCol + '"/></linearGradient></defs>' +
            '<path d="' + arc(62, -130, 130) + '" fill="none" stroke="rgba(148,163,184,0.18)" stroke-width="11" stroke-linecap="round"/>' +
            (slp !== null && pFrac > 0.005 ? '<path d="' + arc(62, -130, -130 + 260 * pFrac) + '" fill="none" stroke="url(#' + uid + 'pg)" stroke-width="11" stroke-linecap="round"/>' : '') +
            pTicks.join('') +
            (slp !== null ? '<circle cx="' + nx.toFixed(1) + '" cy="' + ny.toFixed(1) + '" r="4.2" fill="#0b1322" stroke="' + pCol + '" stroke-width="2.6"/>' : '') +
            '<text x="80" y="80" text-anchor="middle" fill="#ffffff" font-size="' + (slpTxt.length > 5 ? 27 : 32) + '" font-weight="800" style="font-variant-numeric:tabular-nums">' + slpTxt + '</text>' +
            '<text x="80" y="100" text-anchor="middle" fill="#94a3b8" font-size="14.5" font-weight="700">' + d.pressureUnit + '</text>' +
            '<text x="80" y="140" text-anchor="middle" fill="#7dd3fc" font-size="13" font-weight="800" letter-spacing="1.2">PRESSURE</text>' +
            '<text x="24" y="146" text-anchor="middle" fill="#cbd5e1" font-size="13" font-weight="700">' + scaleLbl(28.9) + '</text>' +
            '<text x="136" y="146" text-anchor="middle" fill="#cbd5e1" font-size="13" font-weight="700">' + scaleLbl(31.0) + '</text>' +
          '</svg>' +
        '</div>' +
        '<div class="as-stack">' +
          '<div class="as-panel"' + this._eid(ids.uv) + '><span class="as-lbl">UV Index</span><span class="as-val">' + (uv !== null ? fmtNum(uv, 1) : '—') + (uv !== null ? ' <span class="as-uv"' + this._eid(ids.uvDesc) + ' style="color:' + uvCol + ';background:' + uvCol + '24;border:1px solid ' + uvCol + '66">' + esc(uvDesc) + '</span>' : '') + '</span></div>' +
          '<div class="as-panel"' + this._eid(ids.solar) + '><span class="as-lbl">Solar Rad.</span><span class="as-val">' + intTxt(d.solar) + unit(d.solar, 'W/m²') + '</span></div>' +
          '<div class="as-panel"' + this._eid(ids.lux) + '><span class="as-lbl">Illuminance</span><span class="as-val">' + intTxt(d.lux) + unit(d.lux, 'lx') + '</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="as-tiles' + (moon ? '' : ' no-moon') + '">' +
        '<div class="as-tile"' + this._eid(ids.vis) + '><span class="as-tlbl">Visibility</span><span class="as-tval">' + tileNum(d.vis) + unit(d.vis, d.visUnit) + '</span></div>' +
        '<div class="as-tile"' + this._eid(ids.cloud) + '><span class="as-tlbl">Cloud Base</span><span class="as-tval">' + tileNum(d.cloud) + unit(d.cloud, d.altUnit) + '</span></div>' +
        '<div class="as-tile"' + this._eid(ids.freeze) + '><span class="as-tlbl">Freeze Lvl</span><span class="as-tval">' + tileNum(d.freeze) + unit(d.freeze, d.altUnit) + '</span></div>' +
        (moon ? '<div class="as-tile as-moon"' + this._eid(ids.moon) + ' title="Moon: ' + esc(moonLabel(moon)) + '">' + moonPhaseSvg(moon) + '</div>' : '') +
      '</div>';
    this._bindMore(el);
  }

  _fcTemp(v, d) {
    const n = fin(v);
    if (n === null) return null;
    const srcF = !(/c/i.test(d.fcTempUnit || '') && !/f/i.test(d.fcTempUnit || ''));
    const f = srcF ? n : n * 9 / 5 + 32;
    return d.metric ? (f - 32) * 5 / 9 : f;
  }

  _fcRain(v, d) {
    const n = fin(v);
    if (n === null) return null;
    const inches = U.rainToIn(n, d.fcRainUnit || 'in');
    return d.metric ? inches * 25.4 : inches;
  }

  _fcWind(v, d) {
    const n = fin(v);
    if (n === null) return null;
    return U.windFromMph(U.windToMph(n, d.fcWindUnit || 'mph'), d.metric);
  }

  _renderForecasts(d) {
    if (!this.shadowRoot || !d) return;
    const p24 = this.shadowRoot.getElementById('p-fc-24h');
    const pOut = this.shadowRoot.getElementById('p-fc-out');
    if (p24) this._renderHourly(p24, d);
    if (pOut) this._renderOutlook(pOut, d);
  }

  _drawHourly() {
    const h = this._hourlyRows;
    if (!h || !this.shadowRoot) return;
    const chart = this.shadowRoot.querySelector('#p-fc-24h .hr-chart');
    if (!chart) return;
    const W = Math.round(chart.clientWidth);
    const H = Math.round(chart.clientHeight);
    if (!W || !H) return;
    const svg = chart.querySelector('svg');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.setAttribute('width', String(W));
    svg.setAttribute('height', String(H));
    svg.innerHTML = hourlySvg(W, H, h.rows, h.liveTemp, h.metric, h.rainDec);
  }

  _renderHourly(p24, d) {
    const now = Date.now();
    let hrows = (d.hourly || []).map((h) => {
      const dt = h && h.datetime ? new Date(h.datetime) : null;
      const pop = fin(h && h.precipitation_probability);
      const rain = this._fcRain(h && h.precipitation, d);
      return {
        date: dt && !Number.isNaN(dt.getTime()) ? dt : null,
        temp: this._fcTemp(h && h.temperature, d),
        pop: pop === null ? null : clamp(pop, 0, 100),
        rain: rain === null ? null : Math.max(0, rain),
      };
    });
    const future = hrows.filter((r) => !r.date || r.date.getTime() >= now - 3600000);
    if (future.length) hrows = future;
    hrows = hrows.slice(0, 24);
    if (!hrows.length) {
      const msg = !d.hasWeather && !d.demo ? 'Select a weather entity to load the forecast.' : (d.demo || this._fetching || this._fetchedFor !== this._config.weather_entity ? 'Loading 24-hour forecast…' : 'No hourly forecast available');
      p24.innerHTML = '<div class="hr-head"><span class="hr-title">24-Hour Temperature &amp; Rain</span></div><div class="fc-empty">' + msg + '</div>';
      this._hourlyRows = null;
      return;
    }
    const temps = hrows.map((r) => r.temp).filter((t) => t !== null);
    const hi = temps.length ? Math.max(...temps) : null;
    const lo = temps.length ? Math.min(...temps) : null;
    const pops = hrows.map((r) => r.pop).filter((p) => p !== null);
    const peakPop = pops.length ? Math.max(...pops) : null;
    const hasRain = hrows.some((r) => r.rain !== null);
    const totalRain = hasRain ? hrows.reduce((a, r) => a + (r.rain || 0), 0) : null;
    const showBars = pops.length > 0 || hasRain;
    const rainUnitTxt = d.metric ? ' mm' : '"';
    p24.innerHTML =
      '<div class="hr-head">' +
        '<span class="hr-title">24-Hour Temperature &amp; Rain</span>' +
        '<div class="hr-legend">' +
          '<span class="hr-leg"><span class="hr-leg-line"></span>Temp ' + d.tu + '</span>' +
          (showBars ? '<span class="hr-leg"><span class="hr-leg-bar"></span>' + (pops.length && hasRain ? 'Rain % &amp; ' + d.rlu : pops.length ? 'Rain %' : 'Rain ' + d.rlu) + '</span>' : '') +
        '</div>' +
      '</div>' +
      '<div class="hr-summary">' +
        (peakPop !== null ? '<span class="hr-pill rain">' + HDROP_SVG + '<span class="hr-k">Peak Rain</span><span class="hr-v">' + Math.round(peakPop) + '%</span></span>' : '') +
        (totalRain !== null ? '<span class="hr-pill rain">' + HDROP_SVG + '<span class="hr-k">24h Rain</span><span class="hr-v">' + totalRain.toFixed(d.rainDec) + rainUnitTxt + '</span></span>' : '') +
        '<span class="hr-pill"><span class="hr-k">Range</span><span class="hr-v">' + (lo !== null && hi !== null ? Math.round(lo) + '° – ' + Math.round(hi) + '°' + d.tu.slice(1) : '—') + '</span></span>' +
      '</div>' +
      '<div class="hr-chart"><svg role="img" aria-label="24-hour temperature and rain chart"></svg></div>';
    this._hourlyRows = { rows: hrows, liveTemp: d.temp ?? null, metric: d.metric, rainDec: d.rainDec };
    this._drawHourly();
  }

  _renderOutlook(pOut, d) {
    const days = (d.daily || []).slice(0, this._config.outlook_days);
    if (!days.length) {
      const msg = !d.hasWeather && !d.demo ? 'Select a weather entity to load the forecast.' : (d.demo || this._fetching || this._fetchedFor !== this._config.weather_entity ? 'Loading forecast…' : 'No daily forecast available');
      pOut.innerHTML = '<div class="p-head"><span class="p-title">Extended Outlook</span></div><div class="fc-empty">' + msg + '</div>';
      return;
    }
    const rainUnitTxt = d.metric ? ' mm' : '"';
    const oLows = days.map((x) => this._fcTemp(x && (x.templow ?? x.temperature), d)).filter((v) => v !== null);
    const oHighs = days.map((x) => this._fcTemp(x && x.temperature, d)).filter((v) => v !== null);
    const oParts = [];
    if (oLows.length && oHighs.length) oParts.push(Math.round(Math.min(...oLows)) + '°–' + Math.round(Math.max(...oHighs)) + '°');
    let oWet = null;
    days.forEach((x, i) => {
      const amt = this._fcRain(x && x.precipitation, d);
      if (amt !== null && amt > 0 && (!oWet || amt > oWet.amt)) {
        const dt = new Date(x && x.datetime);
        const wetName = i === 0 ? 'Today' : (!Number.isNaN(dt.getTime()) ? dt.toLocaleDateString(undefined, { weekday: 'short' }) : '—');
        oWet = { amt, name: wetName };
      }
    });
    if (oWet) oParts.push('Wettest ' + oWet.name + ' ' + oWet.amt.toFixed(d.rainDec) + rainUnitTxt);
    const overviewTxt = esc(oParts.join(' · '));
    const rows = days.map((x, i) => {
      const dt = new Date(x && x.datetime);
      const okDate = !Number.isNaN(dt.getTime());
      const isToday = i === 0;
      const name = isToday ? 'Today' : (okDate ? dt.toLocaleDateString(undefined, { weekday: 'short' }) : '—');
      const dateStr = okDate ? dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '';
      const hi = this._fcTemp(x && x.temperature, d);
      const lo = this._fcTemp(x && (x.templow ?? x.temperature), d);
      const popN = fin(x && x.precipitation_probability);
      const pop = popN === null ? null : Math.round(clamp(popN, 0, 100));
      const rain = this._fcRain(x && x.precipitation, d);
      const wind = this._fcWind(x && x.wind_speed, d);
      const heavyAt = d.metric ? 12.7 : 0.5;
      const rainClass = rain !== null && rain >= heavyAt ? 'heavy' : (rain !== null && rain > 0 ? '' : 'none');
      const rainText = rain !== null && rain > 0 ? rain.toFixed(d.rainDec) + rainUnitTxt : '—';
      return '<div class="o-row ' + (isToday ? 'today' : '') + '">' +
        '<div class="o-day"><span class="o-day-name">' + esc(name) + '</span><span class="o-day-date">' + esc(dateStr) + '</span></div>' +
        '<div>' + condIcon(x && x.condition, 32, this._uid) + '</div>' +
        '<div class="o-temps"><span class="o-hi">' + (hi !== null ? Math.round(hi) + '°' : '—') + '</span><span class="o-slash">/</span><span class="o-lo">' + (lo !== null ? Math.round(lo) + '°' : '—') + '</span></div>' +
        '<div class="o-pop ' + (pop !== null && pop <= 25 ? 'low' : '') + '">' + DROP_SVG + ' ' + (pop !== null ? pop + '%' : '—') + '</div>' +
        '<div><span class="o-rain-in ' + rainClass + '">' + rainText + '</span></div>' +
        '<div class="o-wind">' + WIND_SVG + ' ' + (wind !== null ? Math.round(wind) + ' ' + d.wu : '—') + '</div>' +
      '</div>';
    }).join('');
    pOut.innerHTML =
      '<div class="p-head">' +
        '<span class="p-title">Extended Outlook</span>' +
        '<div class="fc-head-right">' +
          (overviewTxt ? '<span class="overview-pill">' + overviewTxt + '</span>' : '') +
        '</div>' +
      '</div>' +
      '<div class="outlook-cols">' +
        '<span>Day</span><span>Sky</span><span>High / Low</span><span>Rain %</span>' +
        '<span style="text-align:center;width:82px;max-width:100%;display:inline-block">Rain ' + (d.metric ? 'mm' : 'In') + '</span>' +
        '<span class="oc-wind" style="text-align:right">Wind</span>' +
      '</div>' +
      '<div class="outlook-list">' + rows + '</div>';
  }

  _renderRecords(el, d) {
    const ids = d.ids;
    const dateTxt = (s) => {
      if (!s) return '—';
      const str = String(s);
      const dt = new Date(str.length === 10 ? str + 'T12:00:00' : str);
      if (Number.isNaN(dt.getTime())) return esc(str);
      return dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    };
    const shortDate = (s) => {
      if (!s) return '';
      const str = String(s);
      const dt = new Date(str.length === 10 ? str + 'T12:00:00' : str);
      if (Number.isNaN(dt.getTime())) return esc(str);
      return dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    };
    const deg = d.metric ? '°C' : '°F';
    const amt = (v) => (v === null || v === undefined ? '—' : fmtNum(v, d.rainDec) + d.ru);
    const tiles = [];
    const has = (v) => v !== null && v !== undefined;
    if (d.demo || has(d.yearHigh) || has(d.yearLow)) {
      tiles.push(
        '<div class="rec-card"' + this._eid(ids.yearHigh || ids.yearLow) + '>' +
          '<div class="rec-top"><span class="rec-lbl">' + esc(String(d.year)) + ' Temp Range</span>' +
          '<span class="rec-val">' + (has(d.yearLow) ? fmtNum(d.yearLow, 1) + '°' : '—') + ' – ' + (has(d.yearHigh) ? fmtNum(d.yearHigh, 1) + deg : '—') + '</span></div>' +
          '<div class="rec-bar"><div class="m-fill" style="width:100%;background:linear-gradient(90deg,#38bdf8,#22c55e,#f59e0b,#ef4444)"></div></div>' +
          '<div class="rec-sub"><span' + this._eid(ids.yearLow) + '>Low: ' + dateTxt(d.yearLowDate) + '</span><span>High: ' + dateTxt(d.yearHighDate) + '</span></div>' +
        '</div>');
    }
    if (d.demo || has(d.swing)) {
      tiles.push(
        '<div class="rec-card"' + this._eid(ids.swing) + '>' +
          '<div class="rec-top"><span class="rec-lbl">Biggest Swing</span><span class="rec-val" style="color:#fbbf24">' + (has(d.swing) ? fmtNum(d.swing, 1) + deg : '—') + '</span></div>' +
          '<div class="rec-bar"><div class="m-fill" style="width:' + clamp((d.swing ?? 0) / (d.metric ? 28 : 50) * 100, 8, 100).toFixed(1) + '%;background:linear-gradient(90deg,#f59e0b,#fbbf24)"></div></div>' +
          '<div class="rec-sub"><span>Single-day spread</span><span>Recorded ' + dateTxt(d.swingDate) + '</span></div>' +
        '</div>');
    }
    if (d.demo || has(d.yearRain) || has(d.rainDays) || has(d.wettest)) {
      tiles.push(
        '<div class="rec-card"' + this._eid(ids.yearRain) + '>' +
          '<div class="rec-top"><span class="rec-lbl">' + esc(String(d.year)) + ' Rain</span><span class="rec-val" style="color:#38bdf8">' + (has(d.yearRain) ? fmtNum(d.yearRain, d.rainDec) + ' ' + d.rlu : '—') + '</span></div>' +
          '<div class="rec-bar"><div class="m-fill" style="width:' + clamp((d.wettest ?? 0) / (d.metric ? 76 : 3) * 100, 8, 100).toFixed(1) + '%;background:linear-gradient(90deg,#0284c7,#38bdf8)"></div></div>' +
          '<div class="rec-sub"><span' + this._eid(ids.rainDays) + '>' + (has(d.rainDays) ? Math.round(d.rainDays) : '—') + ' rain days</span><span' + this._eid(ids.wettest) + '>Peak day: ' + amt(d.wettest) + (d.wettestDate ? ' (' + shortDate(d.wettestDate) + ')' : '') + '</span></div>' +
        '</div>');
    }
    if (d.demo || has(d.freezeFree) || has(d.solarYear)) {
      tiles.push(
        '<div class="rec-card"' + this._eid(ids.freezeFree || ids.solarYear) + '>' +
          '<div class="rec-top"><span class="rec-lbl">Solar &amp; Freeze-Free</span><span class="rec-val" style="color:#34d399">' + (has(d.freezeFree) ? Math.round(d.freezeFree) + ' / 365 d' : (has(d.solarYear) ? fmtInt(d.solarYear) + ' kWh/m²' : '—')) + '</span></div>' +
          '<div class="rec-bar"><div class="m-fill" style="width:' + clamp((d.freezeFree ?? 0) / 365 * 100, 5, 100).toFixed(1) + '%;background:linear-gradient(90deg,#059669,#34d399)"></div></div>' +
          '<div class="rec-sub"><span' + this._eid(ids.solarYear) + '>Solar Energy: <strong style="color:#fbbf24">' + (has(d.solarYear) ? fmtInt(d.solarYear) + ' kWh/m²' : '—') + '</strong></span><span>' + (has(d.freezeFree) ? Math.round(d.freezeFree / 365 * 100) + '% freeze-free' : '') + '</span></div>' +
        '</div>');
    }
    if (!tiles.length) {
      el.style.display = 'none';
      el.innerHTML = '';
      return;
    }
    el.style.display = '';
    el.style.gridTemplateColumns = '';
    el.innerHTML = tiles.join('');
    if (tiles.length < 4) el.style.gridTemplateColumns = 'repeat(' + tiles.length + ', minmax(0, 1fr))';
    this._bindMore(el);
  }
}

const EDITOR_SECTIONS = [
  {
    title: 'Hero &amp; Weather',
    toggle: ['show_hero', 'Show Hero Row'],
    extraToggle: ['show_hero_chips', 'Show Status Chips'],
    extraToggle2: ['show_hero_summary_chips', 'Show Wind / Rain / UV / Feels'],
    fields: [
      ['weather_entity', 'Weather Entity (condition &amp; forecasts)', ['weather']],
      ['temperature_entity', 'Temperature', ['sensor']],
      ['feels_like_entity', 'Feels Like', ['sensor']],
      ['humidity_entity', 'Humidity', ['sensor']],
      ['updated_entity', 'Last Updated (optional)', ['sensor']],
      ['battery_entity', 'Battery (optional)', ['sensor']],
      ['battery_voltage_entity', 'Battery Voltage (optional)', ['sensor']],
      ['signal_entity', 'Signal Strength (optional)', ['sensor']],
    ],
  },
  {
    title: 'Thermal &amp; Comfort',
    toggle: ['show_thermal', 'Show Thermal &amp; Comfort Panel'],
    fields: [
      ['dew_point_entity', 'Dew Point', ['sensor']],
      ['heat_index_entity', 'Heat Index', ['sensor']],
      ['wind_chill_entity', 'Wind Chill', ['sensor']],
    ],
  },
  {
    title: 'Wind',
    toggle: ['show_wind', 'Show Wind Panel'],
    fields: [
      ['wind_speed_entity', 'Wind Speed', ['sensor']],
      ['wind_speed_average_entity', 'Average Wind Speed', ['sensor']],
      ['wind_gust_entity', 'Wind Gust', ['sensor']],
      ['wind_lull_entity', 'Wind Lull', ['sensor']],
      ['wind_direction_entity', 'Wind Direction', ['sensor']],
      ['wind_direction_average_entity', 'Average Wind Direction', ['sensor']],
      ['wind_cardinal_entity', 'Wind Cardinal', ['sensor']],
    ],
  },
  {
    title: 'Precipitation',
    toggle: ['show_precipitation', 'Show Precipitation Panel'],
    fields: [
      ['rain_rate_entity', 'Rain Rate', ['sensor']],
      ['rain_today_entity', 'Rain Today', ['sensor', 'input_number']],
      ['rain_yesterday_entity', 'Rain Yesterday', ['sensor', 'input_number']],
      ['rain_month_entity', 'Rain This Month', ['sensor', 'input_number']],
      ['rain_last_month_entity', 'Rain Last Month', ['sensor', 'input_number']],
      ['rain_ytd_entity', 'Rain Year-to-Date', ['sensor', 'input_number']],
      ['rain_last_year_entity', 'Rain Last Year', ['sensor', 'input_number']],
    ],
  },
  {
    title: 'Atmosphere, Sky &amp; Solar',
    toggle: ['show_atmosphere', 'Show Atmosphere, Sky &amp; Solar Panel'],
    fields: [
      ['pressure_entity', 'Pressure', ['sensor']],
      ['pressure_trend_entity', 'Pressure Trend', ['sensor']],
      ['uv_entity', 'UV Index', ['sensor']],
      ['uv_description_entity', 'UV Description', ['sensor']],
      ['solar_radiation_entity', 'Solar Radiation', ['sensor']],
      ['illuminance_entity', 'Illuminance', ['sensor']],
      ['visibility_entity', 'Visibility', ['sensor']],
      ['cloud_base_entity', 'Cloud Base', ['sensor']],
      ['freezing_altitude_entity', 'Freezing Level', ['sensor']],
      ['moon_phase_entity', 'Moon Phase', ['sensor']],
    ],
  },
  {
    title: 'Forecasts',
    fields: [],
    forecast: true,
  },
  {
    title: 'Records',
    toggle: ['show_records', 'Show Records Ribbon'],
    fields: [
      ['year_temp_high_entity', 'Year Temperature High', ['sensor']],
      ['year_temp_low_entity', 'Year Temperature Low', ['sensor']],
      ['year_swing_entity', 'Biggest Temperature Swing', ['sensor']],
      ['year_rain_entity', 'Year Rain (defaults to Year-to-Date)', ['sensor', 'input_number']],
      ['year_rain_days_entity', 'Days With Rain', ['sensor', 'input_number']],
      ['year_wettest_day_entity', 'Wettest Day', ['sensor', 'input_number']],
      ['year_solar_energy_entity', 'Year Solar Energy', ['sensor']],
      ['year_freeze_free_days_entity', 'Freeze-Free Days', ['sensor']],
    ],
  },
];

class FullWeatherDashboardPageCardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._config = normalizeConfig({});
    this._hass = null;
    this._rendered = false;
    this._forms = [];
    this._views = [];
    this._viewsLoaded = false;
    this._detectStatus = '';
  }

  setConfig(config) {
    this._config = normalizeConfig(config);
    if (!this._rendered) this._render();
    this._syncAll();
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (!this._rendered) return;
    this._syncForms();
    if (first || !this._viewsLoaded) this._loadDashboardViews();
  }

  _emit(next) {
    this._config = normalizeConfig(next);
    this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: this._config }, bubbles: true, composed: true }));
  }

  _update(patch) {
    this._emit(Object.assign({}, this._config, patch));
    this._syncAll();
  }

  _toggleRow(key, label) {
    return '<label class="toggle-row"><span class="toggle-lbl">' + label + '</span>' +
      '<input type="checkbox" class="toggle-chk" data-key="' + key + '" /><span class="switch-ui"></span></label>';
  }

  _render() {
    this._rendered = true;
    const sections = EDITOR_SECTIONS.map((sec, idx) => {
      let body = '';
      if (sec.toggle) body += '<div class="toggle-list">' + this._toggleRow(sec.toggle[0], sec.toggle[1]) + (sec.extraToggle ? this._toggleRow(sec.extraToggle[0], sec.extraToggle[1]) : '') + (sec.extraToggle2 ? this._toggleRow(sec.extraToggle2[0], sec.extraToggle2[1]) : '') + '</div>';
      if (sec.forecast) {
        body += '<div class="toggle-list">' + this._toggleRow('show_hourly', 'Show 24-Hour Temperature &amp; Rain') + this._toggleRow('show_outlook', 'Show Extended Outlook') + '</div>' +
          '<div class="fld"><label for="fw-days">Outlook Days</label><select id="fw-days" data-select="outlook_days">' +
          [3, 4, 5, 6, 7, 8].map((n) => '<option value="' + n + '">' + n + ' days</option>').join('') + '</select></div>' +
          '<div class="hint">Both forecast panels use the hourly and daily forecasts of the weather entity chosen under Hero &amp; Weather.</div>';
      }
      if (sec.fields.length) body += '<div class="entity-form" data-section="' + idx + '"></div>';
      return '<details class="sec"' + (idx === 0 ? ' open' : '') + '><summary>' + sec.title + '</summary><div class="sec-body">' + body + '</div></details>';
    }).join('');

    this.shadowRoot.innerHTML =
      '<style>' +
        '*, *::before, *::after { box-sizing: border-box; }' +
        ':host { display: block; font-family: var(--paper-font-body1_-_font-family, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif); color: var(--primary-text-color, #e2e8f0); }' +
        '.wrap { display: flex; flex-direction: column; gap: 12px; padding: 4px 0 8px; }' +
        'details.sec { border: 1px solid var(--divider-color, rgba(148, 163, 184, 0.24)); border-radius: 12px; background: var(--card-background-color, rgba(15, 23, 42, 0.35)); overflow: hidden; }' +
        'details.sec > summary { list-style: none; cursor: pointer; padding: 12px 14px; font-size: 14px; font-weight: 700; color: var(--primary-text-color, #e2e8f0); display: flex; align-items: center; justify-content: space-between; user-select: none; background: var(--secondary-background-color, rgba(148, 163, 184, 0.08)); }' +
        'details.sec > summary::-webkit-details-marker { display: none; }' +
        'details.sec > summary::after { content: "▾"; font-size: 13px; color: var(--secondary-text-color, #94a3b8); transition: transform 0.15s ease; }' +
        'details.sec:not([open]) > summary::after { transform: rotate(-90deg); }' +
        '.sec-body { padding: 14px; display: flex; flex-direction: column; gap: 12px; border-top: 1px solid var(--divider-color, rgba(148, 163, 184, 0.16)); }' +
        '.grid2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }' +
        '@media (max-width: 520px) { .grid2 { grid-template-columns: 1fr; } }' +
        '.fld { display: flex; flex-direction: column; gap: 5px; min-width: 0; }' +
        '.fld label { font-size: 12.5px; font-weight: 600; color: var(--secondary-text-color, #94a3b8); }' +
        '.fld input[type="text"], .fld select { width: 100%; padding: 8px 10px; border-radius: 9px; border: 1px solid var(--divider-color, rgba(148, 163, 184, 0.3)); background: var(--secondary-background-color, rgba(15, 23, 42, 0.55)); color: var(--primary-text-color, #f1f5f9); font-size: 13.5px; font-family: inherit; outline: none; }' +
        '.fld select option { color: var(--primary-text-color, #f1f5f9); background: var(--card-background-color, #ffffff); }' +
        '.fld input:focus, .fld select:focus { border-color: var(--primary-color, #38bdf8); }' +
        '.inline-row { display: flex; gap: 8px; align-items: center; }' +
        '.inline-row input { flex: 1; min-width: 0; }' +
        '.toggle-list { display: flex; flex-direction: column; gap: 6px; }' +
        '.toggle-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; cursor: pointer; padding: 4px 0; user-select: none; }' +
        '.toggle-lbl { font-size: 13.5px; font-weight: 500; color: var(--primary-text-color, #e2e8f0); }' +
        '.toggle-chk { position: absolute; opacity: 0; width: 0; height: 0; }' +
        '.switch-ui { position: relative; width: 38px; height: 22px; border-radius: 999px; background: var(--switch-unchecked-track-color, rgba(148, 163, 184, 0.45)); transition: background 0.18s ease; flex: 0 0 auto; }' +
        '.switch-ui::after { content: ""; position: absolute; top: 3px; left: 3px; width: 16px; height: 16px; border-radius: 50%; background: #ffffff; box-shadow: 0 1px 2px rgba(0,0,0,0.3); transition: transform 0.18s ease; }' +
        '.toggle-chk:checked + .switch-ui { background: var(--primary-color, #38bdf8); }' +
        '.toggle-chk:checked + .switch-ui::after { transform: translateX(16px); }' +
        '.toggle-chk:focus-visible + .switch-ui { outline: 2px solid var(--primary-color, #38bdf8); outline-offset: 2px; }' +
        '.bar-actions { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }' +
        '.btn { padding: 8px 14px; border-radius: 9px; font-family: inherit; font-size: 13.5px; font-weight: 700; cursor: pointer; }' +
        '.btn-primary { background: var(--primary-color, #0284c7); color: var(--text-primary-color, #ffffff); border: 1px solid var(--primary-color, #0284c7); }' +
        '.btn-primary:hover { filter: brightness(1.08); }' +
        '.btn-secondary { border: 1px solid var(--divider-color, rgba(148, 163, 184, 0.4)); background: var(--secondary-background-color, rgba(30, 41, 59, 0.7)); color: var(--primary-text-color, #e2e8f0); }' +
        '.btn-sm { padding: 7px 12px; border-radius: 9px; font-family: inherit; font-size: 13px; font-weight: 700; cursor: pointer; border: 1px solid var(--divider-color, rgba(148, 163, 184, 0.4)); background: var(--secondary-background-color, rgba(30, 41, 59, 0.7)); color: var(--primary-text-color, #e2e8f0); flex: 0 0 auto; }' +
        '.hint { font-size: 12.5px; line-height: 1.45; color: var(--secondary-text-color, #94a3b8); }' +
        '.status-note { font-size: 12.5px; color: var(--primary-color, #0369a1); font-weight: 600; }' +
        '.status-note:empty { display: none; }' +
        '.sub-hdr { font-size: 12.5px; font-weight: 800; letter-spacing: 0.6px; text-transform: uppercase; color: var(--secondary-text-color, #94a3b8); margin-top: 4px; }' +
        'ha-form { display: block; width: 100%; }' +
        '.fallback-form { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; }' +
        
      '</style>' +
      '<div class="wrap">' +
        '<details class="sec" open>' +
          '<summary>General &amp; Home Button</summary>' +
          '<div class="sec-body">' +
            '<div class="grid2">' +
              '<div class="fld"><label for="fw-loc">Location Label (optional)</label><input id="fw-loc" type="text" data-text="location_name" placeholder="e.g. Backyard Station" /></div>' +
              '<div class="fld"><label for="fw-units">Units</label><select id="fw-units" data-select="unit_system">' +
                '<option value="auto">Auto (from Home Assistant)</option>' +
                '<option value="imperial">Imperial (°F, mph, inHg, in)</option>' +
                '<option value="metric">Metric (°C, km/h, hPa, mm)</option>' +
              '</select></div>' +
            '</div>' +
            '<div class="bar-actions">' +
              '<button type="button" class="btn btn-primary" id="btn-detect">Auto-Detect Entities</button>' +
              '<button type="button" class="btn btn-secondary" id="btn-clear">Clear Entities</button>' +
            '</div>' +
            '<span class="status-note" id="detect-status"></span>' +
            '<div class="hint">Every entity is optional. With only a weather entity the card still shows the hero, available readings, and both forecasts. Until any entity is mapped the card shows demo data.</div>' +
            '<div class="sub-hdr">Home Button</div>' +
            this._toggleRow('show_home_button', 'Show Home Button') +
            '<div class="fld"><label for="fw-home-label">Button Label</label><input id="fw-home-label" type="text" data-text="home_button_label" placeholder="Home" /></div>' +
            '<div class="fld"><label for="view-picker">Destination Dashboard Page</label><select id="view-picker"><option value="">— Select a dashboard page —</option></select></div>' +
            '<div class="fld"><label for="fw-home-path">Custom Path (optional)</label><div class="inline-row"><input id="fw-home-path" type="text" data-text="home_navigation_path" placeholder="/lovelace/home" /><button type="button" class="btn-sm" id="btn-clear-path">Clear</button></div></div>' +
            '<div class="hint">The Home button automatically hides when toggled off or when no destination page is set.</div>' +
          '</div>' +
        '</details>' +
        sections +
      '</div>';

    const root = this.shadowRoot;
    root.querySelectorAll('input[data-text]').forEach((inp) => {
      inp.addEventListener('input', () => {
        this._update({ [inp.dataset.text]: inp.value });
        if (inp.dataset.text === 'home_navigation_path') this._populateViewSelect();
      });
    });
    root.querySelectorAll('select[data-select]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const key = sel.dataset.select;
        this._update({ [key]: key === 'outlook_days' ? Number(sel.value) : sel.value });
      });
    });
    root.querySelectorAll('input.toggle-chk').forEach((chk) => {
      chk.addEventListener('change', () => this._update({ [chk.dataset.key]: chk.checked }));
    });

    const useHaForm = Boolean(customElements.get('ha-form'));
    this._forms = [];
    root.querySelectorAll('.entity-form').forEach((host) => {
      const sec = EDITOR_SECTIONS[Number(host.dataset.section)];
      const keys = sec.fields.map((f) => f[0]);
      if (useHaForm) {
        const form = document.createElement('ha-form');
        form.schema = sec.fields.map((f) => ({ name: f[0], label: f[1].replace(/&amp;/g, '&'), selector: { entity: { domain: f[2] } } }));
        form.computeLabel = (s) => s.label || s.name;
        form.addEventListener('value-changed', (ev) => {
          ev.stopPropagation();
          const value = (ev.detail && ev.detail.value) || {};
          const patch = {};
          keys.forEach((k) => { patch[k] = typeof value[k] === 'string' ? value[k] : ''; });
          const changed = keys.some((k) => patch[k] !== this._config[k]);
          if (!changed) return;
          this._detectStatus = '';
          this._update(patch);
        });
        host.appendChild(form);
        this._forms.push({ kind: 'ha', form, keys });
      } else {
        const wrap = document.createElement('div');
        wrap.className = 'fallback-form';
        sec.fields.forEach((f) => {
          const fld = document.createElement('div');
          fld.className = 'fld';
          const lab = document.createElement('label');
          lab.innerHTML = f[1];
          const sel = document.createElement('select');
          sel.dataset.entity = f[0];
          sel.dataset.domains = f[2].join(',');
          sel.addEventListener('change', () => this._update({ [f[0]]: sel.value }));
          fld.appendChild(lab);
          fld.appendChild(sel);
          wrap.appendChild(fld);
        });
        host.appendChild(wrap);
        this._forms.push({ kind: 'select', host: wrap, keys });
      }
    });

    const viewPicker = root.getElementById('view-picker');
    viewPicker.addEventListener('change', () => {
      if (viewPicker.value) this._update({ home_navigation_path: viewPicker.value });
    });
    root.getElementById('btn-clear-path').addEventListener('click', () => this._update({ home_navigation_path: '' }));
    root.getElementById('btn-detect').addEventListener('click', () => {
      const found = autoDetectEntities(this._hass);
      const count = Object.keys(found).length;
      this._detectStatus = count
        ? 'Auto-detected ' + count + ' ' + (count === 1 ? 'entity' : 'entities') + '.'
        : 'No matching weather entities found. Pick them manually.';
      this._update(found);
    });
    root.getElementById('btn-clear').addEventListener('click', () => {
      const patch = {};
      ENTITY_KEYS.forEach((k) => { patch[k] = ''; });
      this._detectStatus = 'Entities cleared. The card shows demo data until entities are mapped.';
      this._update(patch);
    });
    this._syncAll();
    if (this._hass) this._loadDashboardViews();
  }

  async _loadDashboardViews() {
    if (!this._hass || typeof this._hass.callWS !== 'function' || this._viewsLoaded) return;
    this._viewsLoaded = true;
    const found = [];
    try {
      const dashboards = await this._hass.callWS({ type: 'lovelace/dashboards/list' }).catch(() => []);
      const targets = [{ url_path: null, title: 'Overview', prefix: '/lovelace' }];
      if (Array.isArray(dashboards)) {
        dashboards.forEach((db) => {
          if (db && db.url_path) targets.push({ url_path: db.url_path, title: db.title || db.url_path, prefix: '/' + db.url_path });
        });
      }
      const configs = await Promise.all(targets.map((t) =>
        this._hass.callWS(t.url_path ? { type: 'lovelace/config', url_path: t.url_path, force: false } : { type: 'lovelace/config', force: false })
          .then((cfg) => ({ target: t, cfg }))
          .catch(() => null)
      ));
      configs.forEach((entry) => {
        if (!entry || !entry.cfg || !Array.isArray(entry.cfg.views)) return;
        entry.cfg.views.forEach((v, idx) => {
          const slug = v.path !== undefined && v.path !== '' ? v.path : String(idx);
          const fullPath = entry.target.prefix + '/' + slug;
          found.push({ path: fullPath, label: entry.target.title + ' / ' + (v.title || slug) + ' (' + fullPath + ')' });
        });
      });
    } catch (e) {
      this._viewsLoaded = false;
    }
    this._views = found;
    this._populateViewSelect();
  }

  _populateViewSelect() {
    const sel = this.shadowRoot && this.shadowRoot.getElementById('view-picker');
    if (!sel) return;
    const cur = this._config.home_navigation_path || '';
    let html = '<option value="">— Select a dashboard page —</option>' +
      this._views.map((v) => '<option value="' + esc(v.path) + '">' + esc(v.label) + '</option>').join('');
    if (cur && !this._views.some((v) => v.path === cur)) html += '<option value="' + esc(cur) + '">' + esc(cur) + '</option>';
    sel.innerHTML = html;
    sel.value = cur;
  }

  _syncForms() {
    this._forms.forEach((f) => {
      if (f.kind === 'ha') {
        const data = {};
        f.keys.forEach((k) => { if (this._config[k]) data[k] = this._config[k]; });
        f.form.data = data;
        if (this._hass) f.form.hass = this._hass;
        return;
      }
      const states = (this._hass && this._hass.states) || {};
      f.host.querySelectorAll('select[data-entity]').forEach((sel) => {
        const key = sel.dataset.entity;
        const domains = sel.dataset.domains.split(',');
        const cur = this._config[key] || '';
        const ids = Object.keys(states).filter((id) => domains.includes(id.split('.')[0])).sort();
        if (cur && !ids.includes(cur)) ids.unshift(cur);
        const sig = ids.join('|') + '#' + cur;
        if (sel.dataset.sig === sig) return;
        sel.dataset.sig = sig;
        sel.innerHTML = '<option value="">— None —</option>' + ids.map((id) => {
          const st = states[id];
          const name = st && st.attributes && st.attributes.friendly_name ? st.attributes.friendly_name + ' (' + id + ')' : id;
          return '<option value="' + esc(id) + '">' + esc(name) + '</option>';
        }).join('');
        sel.value = cur;
      });
    });
  }

  _syncAll() {
    if (!this._rendered) return;
    const root = this.shadowRoot;
    const c = this._config;
    root.querySelectorAll('input[data-text]').forEach((inp) => {
      if (root.activeElement === inp) return;
      inp.value = c[inp.dataset.text] || '';
    });
    root.querySelectorAll('select[data-select]').forEach((sel) => { sel.value = String(c[sel.dataset.select]); });
    root.querySelectorAll('input.toggle-chk').forEach((chk) => { chk.checked = Boolean(c[chk.dataset.key]); });
    const note = root.getElementById('detect-status');
    if (note) note.textContent = this._detectStatus;
    this._populateViewSelect();
    this._syncForms();
  }
}

if (!customElements.get(FW_TAG)) customElements.define(FW_TAG, FullWeatherDashboardPageCard);
if (!customElements.get(FW_EDITOR_TAG)) customElements.define(FW_EDITOR_TAG, FullWeatherDashboardPageCardEditor);

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === FW_TAG)) {
  window.customCards.push({
    type: FW_TAG,
    name: 'Full Weather Dashboard Page Card',
    description: 'A full-page dark-glass weather dashboard with a hero row, thermal, wind, precipitation and atmosphere panels, a 24-hour temperature and rain chart, an extended outlook, an optional records ribbon, and an optional Home button.',
    preview: true,
    documentationURL: 'https://github.com/iBgeek/full-weather-dashboard-page-card',
  });
}
})();
