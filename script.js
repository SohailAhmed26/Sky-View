const API_KEY = '20de9b5fbd0f4549b97145301262206';
let currentData = null;
let unit = 'C';

const EMOJI_MAP = {
  1000: '☀️', 1003: '⛅', 1006: '☁️', 1009: '☁️', 1030: '🌫️', 1063: '🌦️', 1066: '🌨️',
  1069: '🌧️', 1072: '🌧️', 1087: '⛈️', 1114: '❄️', 1117: '❄️', 1135: '🌫️', 1147: '🌫️',
  1150: '🌦️', 1153: '🌦️', 1168: '🌧️', 1171: '🌧️', 1180: '🌦️', 1183: '🌧️', 1186: '🌧️',
  1189: '🌧️', 1192: '🌧️', 1195: '🌧️', 1198: '🌧️', 1201: '🌧️', 1204: '🌨️', 1207: '🌨️',
  1210: '❄️', 1213: '❄️', 1216: '❄️', 1219: '❄️', 1222: '❄️', 1225: '❄️', 1237: '🌨️',
  1240: '🌦️', 1243: '🌧️', 1246: '🌧️', 1249: '🌨️', 1252: '🌨️', 1255: '❄️', 1258: '❄️',
  1261: '🌨️', 1264: '🌨️', 1273: '⛈️', 1276: '⛈️', 1279: '⛈️', 1282: '⛈️'
};
function emoji(code) { return EMOJI_MAP[code] || '🌡️'; }

function toF(c) { return Math.round(c * 9 / 5 + 32); }
function fmtTemp(c) { return unit === 'C' ? Math.round(c) + '°C' : toF(c) + '°F'; }

function windWithUnit(kph, mph) {
  return unit === 'C' ? Math.round(kph) + ' km/h' : Math.round(mph) + ' mph';
}

function degToCompass(deg) {
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  return dirs[Math.round(deg / 22.5) % 16];
}

function updateClock() {
  const now = new Date();
  document.getElementById('headerTime').innerHTML =
    now.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' }) +
    '<br>' + now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}
updateClock(); setInterval(updateClock, 1000);

function switchUnit(u) {
  unit = u;
  document.getElementById('btnC').classList.toggle('active', u === 'C');
  document.getElementById('btnF').classList.toggle('active', u === 'F');
  if (currentData) renderData(currentData);
}

function renderData(data) {
  const c = data.current;
  const loc = data.location;
  const fdays = data.forecast.forecastday;
  const today = fdays[0];

  document.getElementById('cityDisplay').textContent = loc.name;
  document.getElementById('cityCountryText').textContent = loc.region ? loc.region + ', ' + loc.country : loc.country;
  document.getElementById('localTime').textContent = 'Local time · ' + loc.localtime;

  document.getElementById('bigEmoji').textContent = emoji(c.condition.code);
  document.getElementById('tempBig').textContent = fmtTemp(c.temp_c);
  document.getElementById('conditionText').textContent = c.condition.text;
  document.getElementById('feelsLike').textContent = 'Feels like ' + fmtTemp(c.feelslike_c);

  document.getElementById('humidity').innerHTML = c.humidity + '<span class="stat-unit">%</span>';
  document.getElementById('humBar').style.width = c.humidity + '%';

  const ws = windWithUnit(c.wind_kph, c.wind_mph);
  document.getElementById('windStat').textContent = ws;
  document.getElementById('windBar').style.width = Math.min(c.wind_kph / 120 * 100, 100) + '%';

  document.getElementById('visibility').innerHTML = c.vis_km + '<span class="stat-unit"> km</span>';
  document.getElementById('visBar').style.width = Math.min(c.vis_km / 20 * 100, 100) + '%';

  document.getElementById('pressure').innerHTML = c.pressure_mb + '<span class="stat-unit"> hPa</span>';
  const pressNorm = Math.max(0, Math.min((c.pressure_mb - 960) / 80 * 100, 100));
  document.getElementById('pressBar').style.width = pressNorm + '%';

  document.getElementById('uvIndex').textContent = c.uv;
  document.getElementById('uvBar').style.width = Math.min(c.uv / 12 * 100, 100) + '%';

  document.getElementById('cloudCover').innerHTML = c.cloud + '<span class="stat-unit">%</span>';
  document.getElementById('cloudBar').style.width = c.cloud + '%';

  document.getElementById('windBig').textContent = windWithUnit(c.wind_kph, c.wind_mph);
  document.getElementById('windDir').textContent = c.wind_dir + ' · ' + Math.round(c.wind_degree) + '°';
  document.getElementById('compassNeedle').style.transform = 'rotate(' + c.wind_degree + 'deg)';

  const ast = today.astro;
  document.getElementById('sunrise').textContent = ast.sunrise;
  document.getElementById('sunset').textContent = ast.sunset;
  document.getElementById('moonrise').textContent = ast.moonrise;
  document.getElementById('moonset').textContent = ast.moonset;

  const nowH = new Date(loc.localtime).getHours();
  const allHours = [];
  fdays.forEach(d => d.hour.forEach(h => allHours.push(h)));
  const locIdx = allHours.findIndex(h => new Date(h.time).getHours() === nowH && h.time.startsWith(loc.localtime.split(' ')[0]));
  const slice = allHours.slice(locIdx >= 0 ? locIdx : 0, (locIdx >= 0 ? locIdx : 0) + 24);
  const hourlyHTML = slice.map((h, i) => {
    const label = i === 0 ? 'Now' : new Date(h.time).getHours().toString().padStart(2, '0') + ':00';
    return `<div class="hour-chip${i === 0 ? ' now' : ''}">
      <div class="hour-time">${label}</div>
      <div class="hour-emoji">${emoji(h.condition.code)}</div>
      <div class="hour-temp">${fmtTemp(h.temp_c)}</div>
    </div>`;
  }).join('');
  document.getElementById('hourlyScroll').innerHTML = hourlyHTML;

  const precipHTML = slice.slice(0, 12).map((h, i) => {
    const label = i === 0 ? 'Now' : new Date(h.time).getHours().toString().padStart(2, '0') + 'h';
    const pct = h.chance_of_rain || 0;
    return `<div class="precip-col">
      <div class="precip-bar-wrap"><div class="precip-bar" style="height:${Math.max(pct, 4)}%;"></div></div>
      <div class="precip-label">${label}</div>
    </div>`;
  }).join('');
  document.getElementById('precipBars').innerHTML = precipHTML;

  const globalLo = Math.min(...fdays.map(d => d.day.mintemp_c));
  const globalHi = Math.max(...fdays.map(d => d.day.maxtemp_c));
  const span = globalHi - globalLo || 1;

  const forecastHTML = fdays.map((d, i) => {
    const dt = new Date(d.date);
    const label = i === 0 ? 'Today' : dt.toLocaleDateString('en-US', { weekday: 'long' });
    const sdate = i === 0 ? '' : dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const lo = fmtTemp(d.day.mintemp_c);
    const hi = fmtTemp(d.day.maxtemp_c);
    const pop = d.day.daily_chance_of_rain || 0;
    const offset = (d.day.mintemp_c - globalLo) / span * 100;
    const width = (d.day.maxtemp_c - d.day.mintemp_c) / span * 100;
    return `<div class="forecast-row">
      <div>
        <div class="fday${i === 0 ? ' today' : ''}">${label}</div>
        ${sdate ? `<div style="font-size:11px;color:var(--sky-muted)">${sdate}</div>` : ''}
      </div>
      <div class="ficon">${emoji(d.day.condition.code)}</div>
      <div class="fbar-wrap">
        <div class="flo">${lo}</div>
        <div class="fbar-track">
          <div class="fbar-fill" style="left:${offset}%;width:${width}%;background:linear-gradient(to right,var(--sky-cool),var(--sky-warm));"></div>
        </div>
        <div class="fhi">${hi}</div>
      </div>
      <div class="fpop">💧 ${pop}%</div>
    </div>`;
  }).join('');
  document.getElementById('forecastList').innerHTML = forecastHTML;

  document.getElementById('results').style.display = 'block';
}

async function fetchWeather(city) {
  document.getElementById('statusBar').textContent = '';
  document.getElementById('loadingWrap').style.display = 'flex';
  document.getElementById('results').style.display = 'none';
  try {
    const url = `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${encodeURIComponent(city)}&days=5&aqi=no&alerts=no`;
    const res = await fetch(url);
    const data = await res.json();
    if (data.error) { document.getElementById('statusBar').textContent = data.error.message; return; }
    currentData = data;
    renderData(data);
  } catch (e) {
    document.getElementById('statusBar').textContent = 'Connection error — please try again.';
  } finally {
    document.getElementById('loadingWrap').style.display = 'none';
  }
}

function searchWeather() {
  const city = document.getElementById('cityInput').value.trim();
  if (!city) { document.getElementById('statusBar').textContent = 'Please enter a city name.'; return; }
  fetchWeather(city);
}
function searchCity(city) {
  document.getElementById('cityInput').value = city;
  fetchWeather(city);
}
document.getElementById('cityInput').addEventListener('keydown', e => { if (e.key === 'Enter') searchWeather(); });

searchCity('Karachi');