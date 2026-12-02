const $ = id => document.getElementById(id);
const sceneField = $('geo-scene');
const placeField = $('geo-place');
const providerField = $('geo-provider');
const viewport = $('geo-tiles');
const basemap = $('geo-basemap');
const markers = $('geo-markers');
const layer = $('geo-layer');
const status = $('geo-status');
const credit = $('geo-credit');
const markerList = $('geo-marker-list');
const scenes = JSON.parse($('geo-map-scenes').textContent);
const svgNS = 'http://www.w3.org/2000/svg';
const world = 65536;
const minimumZoom = 4;
const maximumZoom = 12;
const localCredit = credit.innerHTML;
const osm = '<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>';

function arcgis(service, box, size) {
  const radius = 20037508.342789244;
  const x = value => (value / world * 2 - 1) * radius;
  const y = value => (1 - value / world * 2) * radius;
  const [left, top, width, height] = box;
  const bbox = [x(left), y(top + height), x(left + width), y(top)];
  const parameters = new URLSearchParams({
    bbox: bbox.join(','), bboxSR: '3857', imageSR: '3857', size: size.join(','),
    format: 'jpg', f: 'image',
  });
  return `https://server.arcgisonline.com/ArcGIS/rest/services/${service}/MapServer/export?${parameters}`;
}

const providers = {
  street: {
    name: 'Esri 街道地形',
    image: (box, size) => arcgis('World_Street_Map', box, size),
    credit: '<a href="https://www.arcgis.com/home/item.html?id=3b93337983e9436f8db950e38a8629af">© Esri World Street Map</a>'
  },
  carto: {
    name: 'CARTO 浅色地图',
    tile: (z, x, y) => `https://basemaps.cartocdn.com/light_all/${z}/${x}/${y}.png`,
    credit: osm + ' · <a href="https://carto.com/attribution/">© CARTO</a>'
  },
  osm: {
    name: 'OpenStreetMap 街道',
    tile: (z, x, y) => `https://tile.openstreetmap.org/${z}/${x}/${y}.png`,
    credit: osm
  },
  esri: {
    name: 'Esri 卫星影像',
    image: (box, size) => arcgis('World_Imagery', box, size),
    credit: '<a href="https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9">© Esri World Imagery</a>'
  },
};

let zoom = 6;
let center;
let browsingOnline = false;
let generation = 0;
let cancelRequest = () => {};
let requestTimer;
let frame;
let pointer;

const scene = () => scenes.find(item => item.id === sceneField.value);
const place = () => scene().places[Number(placeField.value)];

function project(lat, lon) {
  const radians = lat * Math.PI / 180;
  return [(lon + 180) / 360 * world, (1 - Math.asinh(Math.tan(radians)) / Math.PI) / 2 * world];
}
function svg(tag, attributes) {
  const node = document.createElementNS(svgNS, tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  return node;
}
function resetRoute() {
  const points = scene().places.map(([, lat, lon]) => project(lat,lon));
  const axes = [0,1].map(i => [Math.min(...points.map(p => p[i])), Math.max(...points.map(p => p[i]))]);
  center = axes.map(([min,max]) => (min + max) / 2);
  const sizes = [viewport.clientWidth || 320, viewport.clientHeight || 260];
  const needed = Math.max(...axes.map(([min,max],i) => (max-min) / (sizes[i] * .73)));
  zoom = Math.max(minimumZoom, Math.min(7, Math.floor(Math.log2(world / 256 / (needed || 1)))));
  render();
}
function updatePlace() {
  const [name, lat, lon] = place();
  $('geo-location').textContent = `${name} · ${lat.toFixed(2)}°N, ${lon.toFixed(2)}°E`;
  $('geo-local').href = '#' + sceneField.value;
  $('geo-osm').href = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=9/${lat}/${lon}`;
  $('geo-google').href = `https://www.google.com/maps/search/?api=1&query=${lat}%2C${lon}`;
  $('geo-esri').href = `https://www.arcgis.com/home/webmap/viewer.html?webmap=10df2279f9684e4a9f6a7f08febac2a9&center=${lon},${lat}&level=9`;
  for (const [i, button] of [...markerList.querySelectorAll('button')].entries()) {
    button.setAttribute('aria-pressed', String(i === Number(placeField.value)));
  }
}
function setPlace(sceneId, index) {
  const item = scenes.find(entry => entry.id === sceneId);
  if (!item) return;
  sceneField.value = item.id;
  $('geo-era').textContent = item.era;
  $('geo-references').textContent = item.refs;
  placeField.replaceChildren(...item.places.map(([name], i) => new Option(name, i)));
  markerList.replaceChildren(...item.places.map(([name], i) => {
    const li = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.index = i;
    button.textContent = `${i + 1} ${name}`;
    li.append(button);
    return li;
  }));
  placeField.value = item.places[index] ? String(index) : '0';
  if (item.places[index]) focusPlace();
  else { updatePlace(); resetRoute(); }
}
function focusPlace() {
  updatePlace();
  const [, lat, lon] = place();
  center = project(lat, lon);
  render();
}
function render({dragging = false} = {}) {
  generation++;
  cancelRequest();
  clearTimeout(requestTimer);
  layer.replaceChildren();
  credit.innerHTML = localCredit;
  $('geo-zoom').value = zoom;
  $('geo-minus').disabled = zoom <= minimumZoom;
  $('geo-plus').disabled = zoom >= maximumZoom;

  const w = viewport.clientWidth;
  const h = viewport.clientHeight;
  if (!center || !w || !h) return;
  const scale = world / (256 * 2 ** zoom);
  const view = [center[0] - w * scale / 2, center[1] - h * scale / 2, w * scale, h * scale];
  basemap.setAttribute('viewBox', view.join(' '));

  const pixels = scene().places.map(([, lat, lon]) => {
    const [x,y] = project(lat, lon);
    return [(x - view[0]) / scale, (y - view[1]) / scale];
  });
  const route = svg('polyline', {
    points: pixels.map(point => point.join(',')).join(' '),
    stroke: scene().color, class: 'geo-live-route'
  });
  markers.setAttribute('viewBox', `0 0 ${w} ${h}`);
  markers.replaceChildren(route, ...pixels.map(([x,y],i) => {
    const pin = svg('g', {transform:`translate(${x} ${y})`});
    const selected = i === Number(placeField.value);
    pin.append(svg('circle', {r:selected ? 11 : 9, fill:scene().color, class:'geo-live-dot'}));
    const label = svg('text', {y:4, class:'geo-live-number'});
    label.textContent = i + 1;
    pin.append(label);
    return pin;
  }));

  if (!browsingOnline) {
    status.textContent = '站内区域底图可用。';
    return;
  }
  if (!dragging) {
    const token = generation;
    status.textContent = '站内底图已显示，正在连接联网图源…';
    requestTimer = setTimeout(() => loadOnline(token, view, [w,h], zoom), 160);
  }
}

function imageRequest(url, left, top, single = false) {
  const image = new Image();
  image.alt = '';
  image.decoding = 'async';
  if (single) image.className = 'geo-live-sheet';
  else { image.style.left = left + 'px'; image.style.top = top + 'px'; }
  const result = new Promise((resolve, reject) => {
    image.onload = () => image.naturalWidth ? resolve() : reject(new Error('Empty map image'));
    image.onerror = () => reject(new Error('Map image unavailable'));
  });
  image.src = url;
  return {image, result};
}

function requests(provider, view, [width,height], level) {
  if (provider.image) return [imageRequest(provider.image(view, [width,height]), 0, 0, true)];
  const scale = world / (256 * 2 ** level);
  const [left,top] = view.map(value => value / scale);
  const images = [];
  for (let y = Math.floor(top / 256); y < Math.ceil((top + height) / 256); y++) {
    for (let x = Math.floor(left / 256); x < Math.ceil((left + width) / 256); x++) {
      images.push(imageRequest(provider.tile(level, x, y), x * 256 - left, y * 256 - top));
    }
  }
  return images;
}

async function loadOnline(token, view, size, level) {
  const requested = providerField.value;
  const keys = Object.keys(providers);
  const order = requested === 'auto' ? keys : [requested, ...keys.filter(key => key !== requested)];
  for (const key of order) {
    if (token !== generation) return;
    const provider = providers[key];
    const images = requests(provider, view, size, level);
    let timer;
    const deadline = new Promise(resolve => {
      const cancel = () => resolve(false);
      timer = setTimeout(cancel, 1800);
      cancelRequest = cancel;
    });
    const ready = await Promise.race([Promise.all(images.map(item => item.result)).then(() => true, () => false), deadline]);
    clearTimeout(timer);
    if (!ready || token !== generation) {
      for (const {image} of images) {
        image.onload = null;
        image.onerror = null;
        image.removeAttribute('src');
      }
      continue;
    }
    cancelRequest = () => {};
    layer.replaceChildren(...images.map(item => item.image));
    credit.innerHTML = provider.credit + ' · 经文路线为选点示意。';
    status.textContent = `已加载联网底图 · ${provider.name}`;
    return;
  }
  if (token === generation) {
    status.textContent = '联网底图暂未连接。可继续平移、缩放站内地图。';
    $('geo-load').textContent = '重试联网底图';
  }
}

$('geo-load').addEventListener('click', () => {
  browsingOnline = true;
  $('geo-close').hidden = false;
  $('geo-load').textContent = '重新连接底图';
  render();
});
$('geo-close').addEventListener('click', () => {
  browsingOnline = false;
  $('geo-close').hidden = true;
  $('geo-load').textContent = '联网加载底图';
  render();
  $('geo-load').focus();
});
sceneField.addEventListener('change', () => setPlace(sceneField.value));
placeField.addEventListener('change', focusPlace);
providerField.addEventListener('change', () => { if (browsingOnline) render(); });
markerList.addEventListener('click', event => {
  const button = event.target.closest('button[data-index]');
  if (!button) return;
  placeField.value = button.dataset.index;
  focusPlace();
});
$('geo-minus').addEventListener('click', () => { if (zoom > minimumZoom) { zoom--; render(); } });
$('geo-plus').addEventListener('click', () => { if (zoom < maximumZoom) { zoom++; render(); } });
$('geo-fit').addEventListener('click', resetRoute);

function move(dx, dy) {
  const scale = world / (256 * 2 ** zoom);
  const [left, bottom] = project(17, 7);
  const [right, top] = project(49, 55);
  center = [
    Math.max(left, Math.min(right, center[0] + dx * scale)),
    Math.max(top, Math.min(bottom, center[1] + dy * scale)),
  ];
}
viewport.addEventListener('keydown', event => {
  const shift = {ArrowLeft:[-54,0], ArrowRight:[54,0], ArrowUp:[0,-54], ArrowDown:[0,54]}[event.key];
  if (!shift) return;
  event.preventDefault();
  move(...shift);
  render();
});
viewport.addEventListener('pointerdown', event => {
  if (event.button !== 0) return;
  pointer = [event.pointerId,event.clientX,event.clientY];
  viewport.setPointerCapture(event.pointerId);
  viewport.classList.add('is-panning');
});
viewport.addEventListener('pointermove', event => {
  if (pointer?.[0] !== event.pointerId) return;
  move(pointer[1] - event.clientX, pointer[2] - event.clientY);
  pointer = [event.pointerId,event.clientX,event.clientY];
  if (!frame) frame = requestAnimationFrame(() => { frame = 0; render({dragging:true}); });
});
for (const type of ['pointerup','pointercancel','lostpointercapture']) {
  viewport.addEventListener(type, event => {
    if (pointer?.[0] !== event.pointerId) return;
    pointer = null;
    viewport.classList.remove('is-panning');
    cancelAnimationFrame(frame);
    frame = 0;
    render();
  });
}
new ResizeObserver(() => render()).observe(viewport);
for (const link of document.querySelectorAll('[data-geo-stop]')) {
  link.addEventListener('click', () => {
    const [sceneId, index] = link.dataset.geoStop.split(':');
    setPlace(sceneId, index === undefined ? undefined : Number(index));
  });
}

const query = new URLSearchParams(location.search);
const initial = scenes.find(item => item.id === query.get('scene')) || scenes[0];
setPlace(initial.id);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const chapterObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    chapterObserver.unobserve(entry.target);
    if (reduced.matches || document.documentElement.dataset.motion === 'off') continue;
    entry.target.querySelector('.geo-path')?.animate(
      [{opacity: .15, strokeDashoffset: .15}, {opacity: 1, strokeDashoffset: 0}],
      {duration: 650, easing: 'ease-out'}
    );
  }
}, {threshold: .15});
document.querySelectorAll('.geo-chapter').forEach(chapter => chapterObserver.observe(chapter));

const video = document.querySelector('.geo-video');
if (video) {
  let cue;
  video.addEventListener('loadedmetadata', () => {
    if (cue !== undefined) video.currentTime = cue;
    cue = undefined;
  });
  document.querySelector('.geo-video-chapters')?.addEventListener('click', event => {
    const button = event.target.closest('[data-video-start]');
    if (!button) return;
    cue = Number(button.dataset.videoStart);
    if (video.readyState > 0) { video.currentTime = cue; cue = undefined; }
    video.play().catch(() => {});
  });
}
