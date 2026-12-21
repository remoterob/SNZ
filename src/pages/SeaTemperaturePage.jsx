import { useSeaTemperatureShading, SeaTemperatureLayer, SeaTemperatureKey } from './SeaTemperatureShading';
import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, useMap, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
const REGIONS = [{
  name: 'Northland',
  lat: -35.1,
  lng: 174.4
}, {
  name: 'Auckland / Hauraki Gulf',
  lat: -36.2,
  lng: 175.6
}, {
  name: 'Waikato',
  lat: -37.8,
  lng: 174.5
}, {
  name: 'Bay of Plenty',
  lat: -37.45,
  lng: 176.6
}, {
  name: 'Gisborne',
  lat: -38.6,
  lng: 178.5
}, {
  name: "Hawke's Bay",
  lat: -39.3,
  lng: 177.4
}, {
  name: 'Taranaki',
  lat: -39.0,
  lng: 173.4
}, {
  name: 'Manawatū-Whanganui',
  lat: -40.2,
  lng: 174.6
}, {
  name: 'Wellington',
  lat: -41.5,
  lng: 174.9
}, {
  name: 'Tasman / Nelson',
  lat: -40.7,
  lng: 173.2
}, {
  name: 'Marlborough',
  lat: -41.0,
  lng: 174.5
}, {
  name: 'West Coast',
  lat: -42.5,
  lng: 170.4
}, {
  name: 'Canterbury',
  lat: -43.8,
  lng: 173.3
}, {
  name: 'Otago',
  lat: -45.8,
  lng: 171.0
}, {
  name: 'Southland',
  lat: -47.2,
  lng: 168.9
}, {
  name: 'Chatham Islands',
  lat: -43.8,
  lng: 184.0
}];
const wrapLongitude = lng => ((lng + 180) % 360 + 360) % 360 - 180;
function PickOnMap({
  onPick
}) {
  useMapEvents({
    click: event => onPick({
      name: 'Selected point',
      lat: event.latlng.lat,
      lng: event.latlng.lng
    })
  });
  return null;
}
function FlyToRegion({
  point
}) {
  const map = useMap();
  useEffect(() => {
    if (point?.region) map.flyTo([point.lat, point.lng], 7);
  }, [map, point]);
  return null;
}
export default function SeaTemperaturePage() {
  const [point, setPoint] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(0);
  const shading = useSeaTemperatureShading(refresh);
  useEffect(() => {
    const timer = setInterval(() => setRefresh(n => n + 1), 3600000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!point) return undefined;
    const controller = new AbortController();
    const params = new URLSearchParams({
      latitude: String(point.lat),
      longitude: String(wrapLongitude(point.lng)),
      current: 'sea_surface_temperature',
      timezone: 'Pacific/Auckland'
    });
    setLoading(true);
    setError('');
    setData(null);
    fetch(`https://marine-api.open-meteo.com/v1/marine?${params}`, {
      signal: controller.signal
    }).then(response => {
      if (!response.ok) throw new Error('Temperature data is unavailable. Try another offshore point.');
      return response.json();
    }).then(value => {
      if (value.current?.sea_surface_temperature == null) throw new Error('No sea-temperature data for this point. Try further offshore.');
      setData(value);
    }).catch(err => {
      if (!controller.signal.aborted) setError(err.message || 'Unable to load temperature data.');
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [point, refresh]);
  const gridDistance = data && point ? Math.hypot((data.latitude - point.lat) * 111, wrapLongitude(data.longitude - point.lng) * 111 * Math.cos(point.lat * Math.PI / 180)) : 0;
  const regionButtons = <div className="flex flex-wrap gap-2">{REGIONS.map(region => <button key={region.name} type="button" onClick={() => setPoint({
      ...region,
      region: true
    })} className="rounded-full border border-sky-200 bg-white px-3 py-2 text-sm text-sky-900 hover:bg-sky-50 focus:outline-2 focus:outline-sky-600">{region.name}</button>)}</div>;
  const mapView = <MapContainer center={[-41, 173.5]} zoom={5} scrollWheelZoom className="h-[520px] w-full rounded-2xl" aria-label="New Zealand sea temperature map"><TileLayer className="sea-temperature-base" url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' referrerPolicy="strict-origin-when-cross-origin" /><SeaTemperatureLayer shading={shading} /><PickOnMap onPick={setPoint} /><FlyToRegion point={point} />{point && <CircleMarker center={[point.lat, point.lng]} radius={9} pathOptions={{
      color: '#0369a1',
      fillColor: '#0ea5e9',
      fillOpacity: 0.8,
      weight: 3
    }} />}</MapContainer>;
  const readout = <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" aria-live="polite">{!point ? <p className="text-slate-600">Choose a region or click an offshore point on the map.</p> : <><h2 className="text-lg font-semibold text-slate-900">{point.name}</h2><p className="mt-1 text-sm text-slate-500">Selected: {point.lat.toFixed(3)}, {wrapLongitude(point.lng).toFixed(3)}</p>{loading ? <p className="mt-6 text-slate-600">Loading temperature…</p> : error ? <p className="mt-6 text-red-700">{error}</p> : data ? <><p className="mt-5 text-4xl font-bold text-sky-800">{data.current.sea_surface_temperature}°C</p><p className="mt-3 text-sm text-slate-600">Model time: {data.current.time.replace('T', ' ')} NZ local</p><p className="mt-1 text-sm text-slate-600">Model grid: {data.latitude.toFixed(3)}, {data.longitude.toFixed(3)}</p></> : null}<button type="button" onClick={() => setRefresh(n => n + 1)} className="mt-5 rounded-lg border border-sky-700 px-4 py-2 text-sm font-medium text-sky-800 hover:bg-sky-50">Refresh</button></>}</section>;
  return <main className="min-h-screen bg-slate-50 text-slate-900"><div className="mx-auto max-w-7xl px-4 py-8 sm:px-6"><a href="/" className="text-sm font-medium text-sky-700 hover:underline">← Spearfishing New Zealand Hub</a><header className="mb-6 mt-5"><p className="text-sm font-semibold uppercase tracking-widest text-sky-700">New Zealand waters</p><h1 className="mt-2 text-3xl font-bold sm:text-4xl">Sea-surface temperature</h1><p className="mt-3 max-w-3xl text-slate-600">Choose a region or click the sea on the map to see a temperature estimate. The selected point refreshes hourly while this page is open.</p></header><div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(260px,1fr)]"><div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">{mapView}<SeaTemperatureKey shading={shading} /></div><div>{readout}{data && gridDistance > 10 && <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">The model grid is about {Math.round(gridDistance)} km from the selected point. Try a nearby offshore point.</p>}<p className="mt-4 text-sm leading-6 text-slate-600">These are modelled surface estimates, not temperatures at dive depth. Coastal grid points may be offset; if a point is unavailable, try further offshore.</p></div></div><section className="mt-6"><h2 className="mb-3 text-lg font-semibold">Explore by region</h2><p className="mb-3 text-sm text-slate-600">Each shortcut selects one representative offshore point, not an average for the region.</p>{regionButtons}</section><footer className="mt-8 border-t border-slate-200 pt-4 text-sm text-slate-600">Sea-temperature data: <a className="text-sky-700 underline" href="https://open-meteo.com/en/docs/marine-weather-api">Open-Meteo Marine API</a>, using Météo-France and EU Copernicus Marine Service information. Map: OpenStreetMap contributors.</footer></div></main>;
}
