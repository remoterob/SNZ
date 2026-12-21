import { useEffect, useState } from 'react';
import { TileLayer } from 'react-leaflet';

const GIBS = 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best';
const LAYER = 'GHRSST_L4_MUR_Sea_Surface_Temperature';
const MATRIX = 'GoogleMapsCompatible_Level7';
const DOMAIN = `${GIBS}/1.0.0/${LAYER}/default/${MATRIX}/all/all.xml`;
const LEGEND = 'https://gibs.earthdata.nasa.gov/legends/GHRSST_Sea_Surface_Temperature_H.png';

export function useSeaTemperatureShading(refresh) {
    const [enabled, setEnabled] = useState(true);
    const [date, setDate] = useState('');
    const [error, setError] = useState('');
    const [tileError, setTileError] = useState(false);
    useEffect(() => {
        const controller = new AbortController();
        setError('');
        fetch(`${DOMAIN}?v=${refresh}`, { signal: controller.signal })
        .then(response => { if (!response.ok) throw new Error('Metadata unavailable'); return response.text(); })
            .then(xml => {
                const document = new DOMParser().parseFromString(xml, 'application/xml');
                const domain = document.getElementsByTagNameNS('*', 'Domain')[0]?.textContent || '';
                const dates = domain.split(',').map(period => period.split('/')[1]).filter(value => /^\d{4}-\d{2}-\d{2}$/.test(value)).sort();
                if (!dates.length) throw new Error('No date available');
                setDate(dates[dates.length - 1]);
            })
            .catch(() => { if (!controller.signal.aborted) { setDate(''); setError('Shading date unavailable. Refresh to retry.'); } });
            return () => controller.abort();
    }, [refresh]);
    return { enabled, setEnabled, date, error, tileError, setTileError };
}

export function SeaTemperatureLayer({ shading }) {
    if (!shading.enabled || !shading.date) return null;
    return <TileLayer key={shading.date} url={`${GIBS}/${LAYER}/default/${shading.date}/${MATRIX}/{z}/{y}/{x}.png`} opacity={0.8} maxNativeZoom={7} maxZoom={18} attribution="NASA GIBS / GHRSST MUR" eventHandlers={{ tileerror: () => shading.setTileError(true) }} />;
}

export function SeaTemperatureKey({ shading }) {
    const status = shading.error || (shading.date ? `Daily MUR analysis: ${shading.date} (UTC)` : 'Checking latest shading date...');
    const toggle = <label className="flex items-center gap-2 font-semibold"><input type="checkbox" checked={shading.enabled} onChange={event => { shading.setEnabled(event.target.checked); shading.setTileError(false); }} /> Show temperature shading</label>;
    const legend = shading.date && <img src={LEGEND} alt="NASA sea-surface temperature colour scale in degrees Celsius" className="mt-2 max-w-full" />;
    const warning = shading.tileError && <p className="mt-2 text-amber-800">Some shading tiles could not load. Toggle shading to retry.</p>;
    const note = <p className="mt-2 text-slate-600">NASA GIBS / GHRSST MUR is a daily analysis and may lag. Shading is blended with the map. The point estimate uses a different model and time, so values may differ.</p>;
    const detail = <div className="mt-2"><p>{status}</p>{legend}{warning}{note}</div>;
    return <div className="bg-white p-4 text-sm text-slate-700">{toggle}{shading.enabled && detail}</div>;
}