import { useEffect, useState } from 'react'
import { useMap } from 'react-leaflet'
import L from 'leaflet'
// Coastline: GSHHG full-resolution shoreline (Wessel & Smith), clipped to New
// Zealand and simplified to roughly 100 m. Lakes under 4 sq km are left out.
import coastline from '../data/nzCoastline.json'

const LAND = { fillColor: '#f3f1ea', fillOpacity: 1, color: '#1e293b', opacity: 0.85 }
const LAKE = { fillColor: '#c9d6de', fillOpacity: 1, color: '#64748b', opacity: 0.8 }

// [name, lat, lng, first zoom level the label appears at]
const PLACES = [
  ['Auckland', -36.85, 174.76, 5],
  ['Wellington', -41.29, 174.78, 5],
  ['Christchurch', -43.53, 172.63, 5],
  ['Dunedin', -45.87, 170.5, 5],
  ['Kaitaia', -35.11, 173.26, 6],
  ['Whangārei', -35.73, 174.32, 6],
  ['Whitianga', -36.83, 175.7, 7],
  ['Raglan', -37.8, 174.88, 7],
  ['Tauranga', -37.69, 176.17, 6],
  ['Whakatāne', -37.96, 176.99, 7],
  ['Gisborne', -38.66, 178.02, 6],
  ['Napier', -39.49, 176.91, 6],
  ['New Plymouth', -39.06, 174.08, 6],
  ['Whanganui', -39.93, 175.05, 7],
  ['Nelson', -41.27, 173.28, 6],
  ['Kaikōura', -42.4, 173.68, 6],
  ['Westport', -41.75, 171.6, 7],
  ['Greymouth', -42.45, 171.21, 6],
  ['Haast', -43.88, 169.04, 7],
  ['Timaru', -44.4, 171.25, 7],
  ['Milford Sound', -44.67, 167.93, 7],
  ['Bluff', -46.6, 168.33, 6],
  ['Oban', -46.9, 168.13, 7],
  ['Waitangi', -43.95, 183.44, 6],
]

export default function SeaTemperatureLand() {
  const map = useMap()
  const [zoom, setZoom] = useState(() => map.getZoom())

  useEffect(() => {
    const update = () => setZoom(map.getZoom())
    map.on('zoomend', update)
    return () => map.off('zoomend', update)
  }, [map])

  const zoomedOut = zoom < 7

  // The land sits in its own pane above the temperature tiles, so the smooth
  // coastline covers the blocky 1 km edge of the satellite data.
  useEffect(() => {
    const pane = map.getPane('nz-land') || map.createPane('nz-land')
    pane.style.zIndex = 350
    pane.style.pointerEvents = 'none'
    const layer = L.geoJSON(coastline, {
      pane: 'nz-land',
      renderer: L.canvas({ pane: 'nz-land', padding: 0.5 }),
      interactive: false,
      smoothFactor: 0.4,
      style: feature => (feature.properties.kind === 'lake' ? { ...LAKE, weight: 0.5 } : { ...LAND, weight: zoomedOut ? 0.6 : 1.1 }),
      attribution: 'Coastline: GSHHG',
    }).addTo(map)
    return () => { map.removeLayer(layer) }
  }, [map, zoomedOut])

  useEffect(() => {
    const labels = L.layerGroup(PLACES.filter(place => zoom >= place[3]).map(([name, lat, lng]) => L.marker([lat, lng], {
      pane: 'nz-land',
      interactive: false,
      keyboard: false,
      icon: L.divIcon({ className: 'sea-temperature-place', html: `<i></i><span>${name}</span>`, iconSize: [0, 0] }),
    }))).addTo(map)
    return () => { map.removeLayer(labels) }
  }, [map, zoom])

  return null
}
