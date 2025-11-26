// Lista de solicitações no dashboard
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { HeartPulse, Brain, Shield, Users, HelpCircle, MapPin, Clock, Phone, ExternalLink, Trash2, Volume2 } from 'lucide-react';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';

const supportTypeConfig = {
  medical: { label: 'Médico', icon: HeartPulse, color: 'bg-red-100 text-red-700' },
  psychological: { label: 'Psicológico', icon: Brain, color: 'bg-purple-100 text-purple-700' },
  security: { label: 'Segurança', icon: Shield, color: 'bg-blue-100 text-blue-700' },
  social: { label: 'Social', icon: Users, color: 'bg-green-100 text-green-700' },
  other: { label: 'Outro', icon: HelpCircle, color: 'bg-gray-100 text-gray-700' }
};

const statusConfig = {
  pending: { label: 'Pendente', color: 'bg-yellow-100 text-yellow-700' },
  in_progress: { label: 'Em Andamento', color: 'bg-blue-100 text-blue-700' },
  resolved: { label: 'Resolvida', color: 'bg-green-100 text-green-700' },
  cancelled: { label: 'Cancelada', color: 'bg-gray-100 text-gray-700' }
};

const urgencyColors = { low: 'bg-blue-500', medium: 'bg-yellow-500', high: 'bg-orange-500', critical: 'bg-red-500' };

export default function RequestsList({ requests, onSelectRequest, onDeleteRequest }) {
  if (requests.length === 0) {
    return <div className="text-center py-12 text-gray-500">Nenhuma solicitação encontrada</div>;
  }

  return (
    <div className="space-y-4">
      <AnimatePresence>
        {requests.map((request, index) => {
          const typeConfig = supportTypeConfig[request.support_type] || supportTypeConfig.other;
          const TypeIcon = typeConfig.icon;
          const status = statusConfig[request.status];
          const urgencyColor = urgencyColors[request.urgency_level];

          return (
            <motion.div key={request.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: index * 0.05 }}>
              <Card className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className={`w-14 h-14 rounded-lg flex items-center justify-center ${typeConfig.color}`}>
                      <TypeIcon className="w-7 h-7" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-bold text-lg">{request.requester_name}</h3>
                        <div className={`w-3 h-3 rounded-full ${urgencyColor}`} title={request.urgency_level} />
                        {request.audio_url && <Volume2 className="w-4 h-4 text-purple-500" />}
                      </div>
                      <div className="flex flex-wrap gap-2 mb-2">
                        <Badge className={typeConfig.color}>{typeConfig.label}</Badge>
                        <Badge className={status.color}>{status.label}</Badge>
                      </div>
                      <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                        <span className="flex items-center gap-1"><Phone className="w-4 h-4" />{request.requester_phone}</span>
                        {request.location_text && <span className="flex items-center gap-1"><MapPin className="w-4 h-4" />{request.location_text}</span>}
                        <span className="flex items-center gap-1"><Clock className="w-4 h-4" />{format(new Date(request.created_date), 'dd/MM HH:mm')}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" onClick={() => onSelectRequest(request)}><ExternalLink className="w-4 h-4 mr-1" />Ver</Button>
                      {onDeleteRequest && <Button variant="ghost" className="text-red-600" onClick={() => onDeleteRequest(request)}><Trash2 className="w-4 h-4" /></Button>}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}