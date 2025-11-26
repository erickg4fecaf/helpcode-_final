// Modal para encaminhar solicitação para outro atendente
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Forward, Circle, Loader2 } from 'lucide-react';

const specialtyLabels = { medical: 'Médico', psychological: 'Psicológico', security: 'Segurança', social: 'Social', general: 'Geral' };

export default function ForwardRequestModal({ isOpen, onClose, request, attendants, onForward, isForwarding }) {
  const [selectedAttendant, setSelectedAttendant] = useState('');
  const [notes, setNotes] = useState('');

  const handleForward = () => {
    if (!selectedAttendant) return;
    const attendant = attendants.find(a => a.id === selectedAttendant);
    onForward({ attendantId: selectedAttendant, attendantEmail: attendant?.email, attendantName: attendant?.full_name, notes });
  };

  const availableAttendants = attendants.filter(a => a.is_available);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle className="flex items-center gap-2"><Forward className="w-5 h-5" />Encaminhar Solicitação</DialogTitle></DialogHeader>
        
        <div className="space-y-4">
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="font-medium">{request?.requester_name}</p>
            <p className="text-sm text-gray-600 line-clamp-2">{request?.description}</p>
          </div>

          <div>
            <Label>Selecione o Atendente</Label>
            <RadioGroup value={selectedAttendant} onValueChange={setSelectedAttendant} className="mt-2 space-y-2">
              {availableAttendants.map(att => (
                <div key={att.id} className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer ${selectedAttendant === att.id ? 'border-purple-500 bg-purple-50' : ''}`} onClick={() => setSelectedAttendant(att.id)}>
                  <RadioGroupItem value={att.id} />
                  <Avatar><AvatarFallback>{att.full_name?.charAt(0)}</AvatarFallback></Avatar>
                  <div className="flex-1">
                    <p className="font-medium">{att.full_name}</p>
                    <p className="text-xs text-gray-500">{att.current_cases || 0}/{att.max_cases || 10} casos</p>
                  </div>
                  <div className="flex gap-1">
                    {att.specialties?.slice(0, 2).map(spec => <Badge key={spec} variant="secondary" className="text-xs">{specialtyLabels[spec]}</Badge>)}
                  </div>
                </div>
              ))}
            </RadioGroup>
          </div>

          <div><Label>Observações</Label><Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Informações relevantes..." /></div>

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={onClose}>Cancelar</Button>
            <Button onClick={handleForward} disabled={!selectedAttendant || isForwarding}>
              {isForwarding ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Forward className="w-4 h-4 mr-2" />}Encaminhar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}