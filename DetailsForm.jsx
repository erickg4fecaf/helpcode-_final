// Formulário de detalhes da solicitação
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Send, MapPin, User, Phone, Navigation, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { triagePriority } from './priorityTriage';

export default function DetailsForm({ category, onBack, onSubmit, isSubmitting }) {
  const [formData, setFormData] = useState({
    requester_name: '',
    requester_phone: '',
    requester_email: '',
    location_text: '',
    location_gps: '',
    urgency_level: 'medium',
    description: ''
  });
  const [autoTriageInfo, setAutoTriageInfo] = useState(null);

  const captureLocation = () => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = `${position.coords.latitude}, ${position.coords.longitude}`;
        setFormData(prev => ({ ...prev, location_gps: coords }));
        toast.success('Localização capturada!');
      },
      () => toast.error('Erro ao capturar localização')
    );
  };

  const handleDescriptionChange = (value) => {
    setFormData(prev => ({ ...prev, description: value }));
    // Triagem automática baseada em palavras-chave
    const triage = triagePriority(value);
    if (triage.urgency !== formData.urgency_level) {
      setAutoTriageInfo(triage);
      setFormData(prev => ({ ...prev, urgency_level: triage.urgency }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.requester_name || !formData.requester_phone) {
      toast.error('Preencha nome e telefone');
      return;
    }
    onSubmit({ ...formData, support_type: category.name.toLowerCase().includes('médico') ? 'medical' : 'other' });
  };

  return (
    <Card className="max-w-2xl mx-auto">
      <CardContent className="p-8">
        <Button variant="ghost" onClick={onBack} className="mb-6"><ArrowLeft className="w-4 h-4 mr-2" />Voltar</Button>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><Label>Nome Completo *</Label><Input value={formData.requester_name} onChange={(e) => setFormData({ ...formData, requester_name: e.target.value })} /></div>
            <div><Label>Telefone *</Label><Input value={formData.requester_phone} onChange={(e) => setFormData({ ...formData, requester_phone: e.target.value })} /></div>
          </div>

          <div>
            <Label>Localização</Label>
            <div className="flex gap-2">
              <Input value={formData.location_text} onChange={(e) => setFormData({ ...formData, location_text: e.target.value })} placeholder="Descreva onde você está" className="flex-1" />
              <Button type="button" variant="outline" onClick={captureLocation}><Navigation className="w-4 h-4" /></Button>
            </div>
          </div>

          <div>
            <Label>Nível de Urgência</Label>
            <Select value={formData.urgency_level} onValueChange={(v) => setFormData({ ...formData, urgency_level: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Baixa</SelectItem>
                <SelectItem value="medium">Média</SelectItem>
                <SelectItem value="high">Alta</SelectItem>
                <SelectItem value="critical">Crítica</SelectItem>
              </SelectContent>
            </Select>
            {autoTriageInfo && <p className="text-sm text-orange-600 mt-1">⚠️ Prioridade ajustada: {autoTriageInfo.reason}</p>}
          </div>

          <div>
            <Label>Descreva a situação</Label>
            <Textarea value={formData.description} onChange={(e) => handleDescriptionChange(e.target.value)} rows={5} placeholder="Conte o que está acontecendo..." />
          </div>

          <Button type="submit" disabled={isSubmitting} className="w-full" size="lg">
            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Send className="w-4 h-4 mr-2" />}
            Enviar Solicitação
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}