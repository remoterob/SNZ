import { useSeaTemperatureShading, readSeaTemperature, SeaTemperatureLayer, SeaTemperatureKey } from './SeaTemperatureShading';
import SeaTemperatureLand from './SeaTemperatureLand';
import { useEffect, useState } from 'react';
import { MapContainer, CircleMarker, Tooltip, useMap, useMapEvents } from 'react-leaflet';
import { wrapLongitude } from '../lib/seaTemperature';
import 'leaflet/dist/leaflet.css';
const REGIONS = [{
  name: 'Northland',
  lat: -35.1,
  lng: 174.4
}, {
  name: 'Auckland / Hauraki Gulf',
  lat: -36.4,
  lng: 175.1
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
const formatDate = date => new Date(`${date}T00:00:00Z`).toLocaleDateString('en-NZ', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export default function SeaTemperaturePage() {
  const [point, setPoint] = useState(null);
  const [reading, setReading] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(0);
  const shading = useSeaTemperatureShading(refresh);
  const { date, palette } = shading;

  // NASA publishes once a day, so an hourly check is plenty.
  useEffect(() => {
    const timer = setInterval(() => setRefresh(n => n + 1), 3600000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!point || !date || !palette) return undefined;
    let current = true;
    setLoading(true);
    setError('');
    setReading(null);
    readSeaTemperature(point, date, palette).then(result => {
      if (!current) return;
      if (result) setReading(result);
      else setError('No sea temperature here. Try a point further offshore.');
    }).catch(err => {
      if (current) setError(err.message);
    }).finally(() => {
      if (current) setLoading(false);
    });
    return () => { current = false; };
  }, [point, date, palette, refresh]);

  const unavailable = !date && shading.error;
  const message = unavailable ? 'Temperature data is unavailable right now. Please try again.' : error;
  const temperature = reading && `${reading.value.toFixed(1)}°C`;
  const label = temperature || (message ? 'No reading' : 'Loading…');

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <a href="/" className="text-sm font-medium text-sky-700 hover:underline">← Spearfishing New Zealand Hub</a>
        <header className="mb-6 mt-5">
          <p className="text-sm font-semibold uppercase tracking-widest text-sky-700">New Zealand waters</p>
          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Sea-surface temperature</h1>
          <p className="mt-3 max-w-3xl text-slate-600">Tap the sea on the map, or choose a region, to see the estimated surface temperature. Free for everyone, and updated daily from NASA data.</p>
        </header>
        <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(260px,1fr)]">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <MapContainer center={[-41, 173.5]} zoom={5} minZoom={4} scrollWheelZoom className="sea-temperature-map h-[520px] w-full rounded-2xl" aria-label="New Zealand sea temperature map">
              <SeaTemperatureLayer shading={shading} />
              <SeaTemperatureLand />
              <PickOnMap onPick={setPoint} />
              <FlyToRegion point={point} />
              {point && (
                <CircleMarker center={[point.lat, point.lng]} radius={8} pathOptions={{ color: '#0f172a', fillColor: '#ffffff', fillOpacity: 1, weight: 3 }}>
                  <Tooltip key={`${point.lat},${point.lng}`} permanent direction="top" offset={[0, -10]} className="sea-temperature-reading">{label}</Tooltip>
                </CircleMarker>
              )}
            </MapContainer>
            <SeaTemperatureKey shading={shading} />
          </div>
          <div>
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" aria-live="polite">
              {!point ? <p className="text-slate-600">Tap the sea on the map, or choose a region.</p> : <>
                <h2 className="text-lg font-semibold text-slate-900">{point.name}</h2>
                <p className="mt-1 text-sm text-slate-500">{point.lat.toFixed(3)}, {wrapLongitude(point.lng).toFixed(3)}</p>
                {temperature ? <>
                  <p className="mt-5 text-4xl font-bold text-sky-800">{temperature}</p>
                  <p className="mt-3 text-sm text-slate-600">Estimate for {formatDate(date)}</p>
                  {reading.km > 2 && <p className="mt-1 text-sm text-slate-600">Nearest sea reading, about {Math.round(reading.km)} km away.</p>}
                </> : message && !loading ? <p className="mt-6 text-red-700">{message}</p> : <p className="mt-6 text-slate-600">Loading temperature…</p>}
                <button type="button" onClick={() => setRefresh(n => n + 1)} className="mt-5 rounded-lg border border-sky-700 px-4 py-2 text-sm font-medium text-sky-800 hover:bg-sky-50">Refresh</button>
              </>}
            </section>
            <p className="mt-4 text-sm leading-6 text-slate-600">These are estimates for the sea surface, not the temperature at dive depth. They are less reliable close to shore and inside harbours.</p>
          </div>
        </div>
        <section className="mt-6">
          <h2 className="mb-3 text-lg font-semibold">Explore by region</h2>
          <p className="mb-3 text-sm text-slate-600">Each shortcut selects one representative offshore point, not an average for the region.</p>
          <div className="flex flex-wrap gap-2">
            {REGIONS.map(region => <button key={region.name} type="button" onClick={() => setPoint({ ...region, region: true })} className="rounded-full border border-sky-200 bg-white px-3 py-2 text-sm text-sky-900 hover:bg-sky-50 focus:outline-2 focus:outline-sky-600">{region.name}</button>)}
          </div>
        </section>
        <footer className="mt-8 border-t border-slate-200 pt-4 text-sm text-slate-600">
          We acknowledge the use of imagery provided by services from NASA's <a className="text-sky-700 underline" href="https://www.earthdata.nasa.gov/gibs">Global Imagery Browse Services (GIBS)</a>, part of NASA's Earth Science Data and Information System (ESDIS). Temperatures: GHRSST Level 4 MUR analysis, NASA/JPL. Coastline: GSHHG (Wessel &amp; Smith).
        </footer>
      </div>
    </main>
  );
}
