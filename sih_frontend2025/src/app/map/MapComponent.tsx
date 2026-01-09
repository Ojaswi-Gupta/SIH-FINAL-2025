"use client";

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { LatLngExpression, Icon } from 'leaflet';
import 'leaflet/dist/leaflet.css'; // Make sure styles are imported

// Define the structure of our pest report data
interface PestReport {
  id: number;
  created_at: string;
  pest_name: string;
  latitude: number;
  longitude: number;
}

// Fix for default icon issue with React Leaflet
const createIcon = (color: string) => new Icon({
    iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${color}.png`,
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

// Create a color mapping for different pests
const pestColors: { [key: string]: string } = {
  armyworm: 'red', aphids: 'blue', bollworm: 'green', beetle: 'orange',
  grasshopper: 'yellow', mites: 'violet', mosquito: 'black',
  sawfly: 'gold', stem_borer: 'pink', default: 'grey'
};

// The component receives the reports as a prop
interface MapComponentProps {
    reports: PestReport[];
}

export default function MapComponent({ reports }: MapComponentProps) {
    // Center the map on Andhra Pradesh
    const mapCenter: LatLngExpression = [16.5, 80.5];

    return (
        <MapContainer center={mapCenter} zoom={7} style={{ height: '100%', width: '100%' }}>
            <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
            {reports.map(report => (
                <Marker 
                    key={report.id} 
                    position={[report.latitude, report.longitude]}
                    icon={createIcon(pestColors[report.pest_name] || pestColors.default)}
                >
                    <Popup>
                        <strong>Pest:</strong> {report.pest_name.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}<br/>
                        <strong>Reported:</strong> {new Date(report.created_at).toLocaleString()}
                    </Popup>
                </Marker>
            ))}
        </MapContainer>
    );
}
