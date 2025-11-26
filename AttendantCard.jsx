// Card de atendente
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Mail, Phone, Star, Edit, Trash2, Circle } from 'lucide-react';
import { motion } from 'framer-motion';

const specialtyLabels = {
  medical: { label: 'Médico', color: 'bg-red-100 text-red-700' },
  psychological: { label: 'Psicológico', color: 'bg-purple-100 text-purple-700' },
  security: { label: 'Segurança', color: 'bg-blue-100 text-blue-700' },
  social: { label: 'Social', color: 'bg-green-100 text-green-700' },
  general: { label: 'Geral', color: 'bg-gray-100 text-gray-700' }
};

export default function AttendantCard({ attendant, onEdit, onDelete }) {
  const utilization = attendant.max_cases > 0 ? ((attendant.current_cases || 0) / attendant.max_cases) * 100 : 0;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                  <span className="text-lg font-bold text-purple-700">{attendant.full_name?.charAt(0)}</span>
                </div>
                <Circle className={`absolute -bottom-0.5 -right-0.5 w-4 h-4 ${attendant.is_available ? 'text-green-500 fill-green-500' : 'text-gray-400 fill-gray-400'}`} />
              </div>
              <div>
                <CardTitle className="text-lg">{attendant.full_name}</CardTitle>
                <Badge variant={attendant.is_available ? 'default' : 'secondary'}>{attendant.is_available ? 'Disponível' : 'Ocupado'}</Badge>
              </div>
            </div>
            <div className="flex gap-1">
              <Button variant="ghost" size="icon" onClick={() => onEdit(attendant)}><Edit className="w-4 h-4" /></Button>
              <Button variant="ghost" size="icon" className="text-red-600" onClick={() => onDelete(attendant.id)}><Trash2 className="w-4 h-4" /></Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-gray-400" />{attendant.email}</div>
            {attendant.phone && <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-gray-400" />{attendant.phone}</div>}
          </div>
          
          <div className="flex flex-wrap gap-1">
            {attendant.specialties?.map(spec => (
              <Badge key={spec} className={specialtyLabels[spec]?.color}>{specialtyLabels[spec]?.label}</Badge>
            ))}
          </div>

          <div>
            <div className="flex justify-between text-sm mb-1">
              <span>Casos: {attendant.current_cases || 0}/{attendant.max_cases || 10}</span>
              <span>{Math.round(utilization)}%</span>
            </div>
            <Progress value={utilization} className="h-2" />
          </div>

          {attendant.average_rating && (
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span className="font-medium">{attendant.average_rating.toFixed(1)}</span>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}