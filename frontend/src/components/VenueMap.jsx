import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import { useEffect } from 'react';

// Fix for default marker icons in React-Leaflet
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x,
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
});

// Internal component to handle automatic bounds fitting
const MapBounds = ({ venues }) => {
    const map = useMap();

    useEffect(() => {
        if (venues.length > 0) {
            const bounds = L.latLngBounds(venues.map(v => [
                v.location.coordinates[1],
                v.location.coordinates[0]
            ]));
            map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
        }
    }, [venues, map]);

    return null;
};

const VenueMap = ({ venues, events = [] }) => {
    // Default center (will be overridden by MapBounds if venues exist)
    const defaultCenter = [20.5937, 78.9629];
    const center = defaultCenter;

    return (
        <div className="h-[400px] w-full rounded-3xl overflow-hidden border border-neutral-800 shadow-2xl z-0">
            <MapContainer
                center={center}
                zoom={13}
                scrollWheelZoom={false}
                className="h-full w-full"
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                    url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                />

                <MapBounds venues={venues} />

                <MarkerClusterGroup
                    chunkedLoading
                    maxClusterRadius={60}
                    spiderfyOnMaxZoom={true}
                >
                    {venues.map((venue) => {
                        // Filter events for this specific venue
                        const venueEvents = events.filter(event =>
                            (event.venue?._id || event.venue) === venue._id
                        );

                        return (
                            <Marker
                                key={venue._id}
                                position={[venue.location.coordinates[1], venue.location.coordinates[0]]}
                            >
                                <Popup>
                                    <div className="text-black min-w-[200px] max-h-[250px] overflow-y-auto">
                                        <h3 className="font-bold text-lg border-b border-neutral-200 pb-1 mb-2">{venue.name}</h3>
                                        <p className="text-sm font-medium text-neutral-600">{venue.address}</p>

                                        <div className="mt-3">
                                            <h4 className="text-xs font-black uppercase tracking-widest text-neutral-400 mb-2">Upcoming Events ({venueEvents.length})</h4>
                                            {venueEvents.length === 0 ? (
                                                <p className="text-xs italic text-neutral-500">No events scheduled</p>
                                            ) : (
                                                <ul className="space-y-2">
                                                    {venueEvents.map(event => (
                                                        <li key={event._id} className="bg-neutral-50 p-2 rounded-lg border border-neutral-100">
                                                            <p className="text-xs font-bold text-blue-600 truncate">{event.name}</p>
                                                            <p className="text-[10px] text-neutral-500">
                                                                {new Date(event.date).toLocaleDateString()} at {new Date(event.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                            </p>
                                                        </li>
                                                    ))}
                                                </ul>
                                            )}
                                        </div>

                                        <p className="text-[10px] text-neutral-400 mt-4 pt-2 border-t border-neutral-100">Capacity: {venue.capacity}</p>
                                    </div>
                                </Popup>
                            </Marker>
                        );
                    })}
                </MarkerClusterGroup>
            </MapContainer>
        </div>
    );
};

export default VenueMap;
