import { useEffect, useState } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
const GIBS = 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best';
const LAYER = 'GHRSST_L4_MUR_Sea_Surface_Temperature';
const MATRIX = 'GoogleMapsCompatible_Level7';
const DOMAIN = `${GIBS}/1.0.0/${LAYER}/default/${MATRIX}/all/all.xml`;
const PALETTE = 'https://gibs.earthdata.nasa.gov/colormaps/v1.0/GHRSST_Sea_Surface_Temperature.xml';
const RAMP = [[10, [80, 25, 155]], [12, [36, 53, 200]], [14, [0, 119, 240]], [16, [0, 206, 236]], [18, [0, 203, 94]], [20, [115, 218, 30]], [22, [255, 230, 0]], [24, [255, 131, 0]], [26, [224, 25, 25]]];
const GRADIENT = 'linear-gradient(to right, rgb(80,25,155), rgb(36,53,200), rgb(0,119,240), rgb(0,206,236), rgb(0,203,94), rgb(115,218,30), rgb(255,230,0), rgb(255,131,0), rgb(224,25,25))';
function ramp(value) {
  const v = Math.max(10, Math.min(26, value));
  const i = Math.min(RAMP.length - 2, Math.floor((v - 10) / 2));
  const t = (v - RAMP[i][0]) / 2;
  return RAMP[i][1].map((c, n) => Math.round(c + t * (RAMP[i + 1][1][n] - c)));
}
function parsePalette(xml) {
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  const colors = [];
  const exact = new Map();
  for (const node of doc.getElementsByTagName('ColorMapEntry')) {
    const match = (node.getAttribute('value') || '').match(/^\[(-?\d+(?:\.\d+)?),/);
    const rgb = (node.getAttribute('rgb') || '').split(',').map(Number);
    if (!match || rgb.length !== 3 || rgb.some(Number.isNaN) || node.getAttribute('transparent') === 'true') continue;
    const item = {
      rgb,
      color: ramp(Number(match[1]) + 0.075)
    };
    colors.push(item);
    exact.set(rgb.join(','), item);
  }
  if (!colors.length) throw new Error('Colour scale unavailable');
  return {
    colors,
    exact,
    cache: new Map()
  };
}
function recolor(image, palette) {
  const d = image.data;
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const key = `${d[i]},${d[i + 1]},${d[i + 2]}`;
    let color = palette.cache.get(key);
    if (color === undefined) {
      let item = palette.exact.get(key);
      if (!item) {
        let best = Infinity;
        for (const candidate of palette.colors) {
          const dist = candidate.rgb.reduce((sum, c, n) => sum + (c - d[i + n]) ** 2, 0);
          if (dist < best) {
            best = dist;
            item = candidate;
          }
        }
        if (best > 1024) item = null;
      }
      color = item ? item.color : null;
      palette.cache.set(key, color);
    }
    if (color) {
      d[i] = color[0];
      d[i + 1] = color[1];
      d[i + 2] = color[2];
    } else d[i + 3] = 0;
  }
}
export function useSeaTemperatureShading(refresh) {
  const [enabled, setEnabled] = useState(true);
  const [date, setDate] = useState('');
  const [palette, setPalette] = useState(null);
  const [error, setError] = useState('');
  const [tileError, setTileError] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    setError('');
    setTileError(false);
    Promise.all([fetch(`${DOMAIN}?v=${refresh}`, {
      signal: controller.signal
    }), fetch(PALETTE, {
      signal: controller.signal
    })]).then(async responses => {
      if (responses.some(r => !r.ok)) throw new Error('Metadata unavailable');
      const [domainXml, paletteXml] = await Promise.all(responses.map(r => r.text()));
      const doc = new DOMParser().parseFromString(domainXml, 'application/xml');
      const domain = doc.getElementsByTagNameNS('*', 'Domain')[0]?.textContent || '';
      const dates = domain.split(',').map(period => period.split('/')[1]).filter(Boolean).sort();
      if (!dates.length) throw new Error('No date available');
      setPalette(parsePalette(paletteXml));
      setDate(dates[dates.length - 1]);
    }).catch(() => {
      if (!controller.signal.aborted) {
        setDate('');
        setPalette(null);
        setError('Temperature shading is unavailable');
      }
    });
    return () => controller.abort();
  }, [refresh]);
  return {
    enabled,
    setEnabled,
    date,
    palette,
    error,
    tileError,
    setTileError
  };
}
export function SeaTemperatureLayer({
  shading
}) {
  const map = useMap();
  useEffect(() => {
    if (!shading.enabled || !shading.date || !shading.palette) return;
    const Raster = L.GridLayer.extend({
      createTile(coords, done) {
        const canvas = L.DomUtil.create('canvas', 'leaflet-tile');
        canvas.width = 256;
        canvas.height = 256;
        const image = new Image();
        image.crossOrigin = 'anonymous';
        const load = z => {
          const factor = 2 ** (coords.z - z);
          image.onload = () => {
            try {
              const src = document.createElement('canvas');
              src.width = src.height = 256;
              const ctx = src.getContext('2d', {
                willReadFrequently: true
              });
              ctx.drawImage(image, 0, 0);
              const pixels = ctx.getImageData(0, 0, 256, 256);
              recolor(pixels, shading.palette);
              ctx.putImageData(pixels, 0, 0);
              const size = 256 / factor;
              canvas.getContext('2d').drawImage(src, coords.x % factor * size, coords.y % factor * size, size, size, 0, 0, 256, 256);
              done(null, canvas);
            } catch (err) {
              done(err, canvas);
            }
          };
          image.onerror = () => {
            if (z > 5) load(z - 1);else done(new Error('Tile unavailable'), canvas);
          };
          image.src = `${GIBS}/${LAYER}/default/${shading.date}/${MATRIX}/${z}/${Math.floor(coords.y / factor)}/${Math.floor(coords.x / factor)}.png`;
        };
        load(coords.z);
        return canvas;
      }
    });
    const layer = new Raster({
      tileSize: 256,
      maxNativeZoom: 7,
      maxZoom: 18,
      attribution: 'NASA GIBS / GHRSST MUR'
    });
    layer.on('tileerror', () => shading.setTileError(true));
    layer.addTo(map);
    return () => {
      layer.off();
      map.removeLayer(layer);
    };
  }, [map, shading.enabled, shading.date, shading.palette, shading.setTileError]);
  return null;
}
export function SeaTemperatureKey({
  shading
}) {
  const status = shading.error || (shading.date ? `Daily MUR analysis: ${shading.date} (UTC)` : 'Checking latest shading date...');
  return <div className="bg-white p-4 text-sm text-slate-700"><label className="flex items-center gap-2 font-semibold"><input type="checkbox" checked={shading.enabled} onChange={event => {
        shading.setEnabled(event.target.checked);
        shading.setTileError(false);
      }} /> Show temperature shading</label>{shading.enabled && <div className="mt-2"><p>{status}</p>{shading.date && <div className="mt-2 max-w-lg" aria-label="Temperature colour scale, 10 to 26 degrees Celsius"><div className="h-4 rounded" style={{
          background: GRADIENT
        }} /><div className="flex justify-between text-xs">{[10, 12, 14, 16, 18, 20, 22, 24, 26].map(n => <span key={n}>{n}°</span>)}</div></div>}{shading.tileError && <p className="mt-2 text-amber-800">Some shading tiles could not load. Toggle shading to retry.</p>}<p className="mt-2 text-xs text-slate-600">NASA GIBS / GHRSST MUR is a daily analysis and may lag. Colours show estimated temperatures, capped at 10–26°C. Missing tiles may use lower-resolution analysis. The point estimate uses a different model and time, so values may differ.</p></div>}</div>;
}
