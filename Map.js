// Mapa de solicitações com geolocalização
import React, { useMemo, useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Phone, MapPin, Clock } from 'lucide-react';
import { format } from 'date-fns';
import 'leaflet/dist/leaflet.css';

export default function MapPage() {
  const [isAdmin, setIsAdmin] = useState(null);

  const { data: requests = [] } = useQuery({
    queryKey: ['support-requests'],
    queryFn: () => base44.entities.SupportRequest.list('-created_date'),
  });

  useEffect(() => {
    const checkAdmin = async () => {
      const user = await base44.auth.me();
      if (user.role !== 'admin' && user.role !== 'attendant') {
        window.location.href = window.location.origin;
      } else {
        setIsAdmin(true);
      }
    };
    checkAdmin();
  }, []);

  // Filtrar apenas requests com GPS e não resolvidas
  const markers = useMemo(() => {
    return requests
      .filter(r => r.location_gps && r.status !== 'resolved')
      .map(r => {
        const [lat, lng] = r.location_gps.split(',').map(s => parseFloat(s.trim()));
        return { ...r, lat, lng };
      })
      .filter(m => !isNaN(m.lat) && !isNaN(m.lng));
  }, [requests]);

  const center = markers.length > 0 ? [markers[0].lat, markers[0].lng] : [-23.5505, -46.6333];

  if (isAdmin === null) return <div>Carregando...</div>;

  return (
    <div className="h-screen flex flex-col">
      <div className="bg-white p-4 border-b">
        <h1 className="text-2xl font-bold">Mapa de Solicitações</h1>
        <p className="text-sm text-gray-600">{markers.length} solicitações ativas</p>
      </div>
      <div className="flex-1">
        <MapContainer center={center} zoom={12} style={{ height: '100%', width: '100%' }}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {markers.map(r => (
            <Marker key={r.id} position={[r.lat, r.lng]}>
              <Popup>
                <h3 className="font-bold">{r.requester_name}</h3>
                <p>{r.requester_phone}</p>
                <p>{r.location_text}</p>
                <Button size="sm" onClick={() => window.open(`https://www.google.com/maps?q=${r.lat},${r.lng}`, '_blank')}>
                  Abrir no Maps
                </Button>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}