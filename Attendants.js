// Gestão de atendentes
import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Search, Plus, RefreshCw, Info } from 'lucide-react';
import { toast } from 'sonner';
import AttendantCard from '../components/attendants/AttendantCard';
import AttendantFormModal from '../components/attendants/AttendantFormModal';

export default function AttendantsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingAttendant, setEditingAttendant] = useState(null);
  const [isAdmin, setIsAdmin] = useState(null);
  const queryClient = useQueryClient();

  const { data: attendants = [], isLoading, refetch } = useQuery({
    queryKey: ['attendants'],
    queryFn: () => base44.entities.Attendant.list('-created_date'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Attendant.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendants'] });
      toast.success('Atendente criado!');
      setShowForm(false);
    }
  });

  useEffect(() => {
    const checkAdmin = async () => {
      const user = await base44.auth.me();
      if (user.role !== 'admin') window.location.href = window.location.origin;
      else setIsAdmin(true);
    };
    checkAdmin();
  }, []);

  const stats = {
    total: attendants.length,
    available: attendants.filter(a => a.is_available).length,
  };

  if (isAdmin === null) return <div>Verificando...</div>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-purple-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Gestão de Atendentes</h1>
          <Button onClick={() => setShowForm(true)}><Plus className="w-4 h-4 mr-2" />Novo Atendente</Button>
        </div>

        <Alert className="mb-6 border-purple-200 bg-purple-50">
          <Info className="h-4 w-4 text-purple-600" />
          <AlertDescription>Ao adicionar um atendente, ele receberá email com convite de acesso.</AlertDescription>
        </Alert>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg p-4"><p className="text-2xl font-bold">{stats.total}</p><p>Total</p></div>
          <div className="bg-white rounded-lg p-4"><p className="text-2xl font-bold text-green-600">{stats.available}</p><p>Disponíveis</p></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {attendants.filter(a => a.full_name?.toLowerCase().includes(searchTerm.toLowerCase())).map(att => (
            <AttendantCard key={att.id} attendant={att} onEdit={() => { setEditingAttendant(att); setShowForm(true); }} />
          ))}
        </div>

        <AttendantFormModal isOpen={showForm} onClose={() => { setShowForm(false); setEditingAttendant(null); }} onSubmit={(data) => createMutation.mutate(data)} attendant={editingAttendant} />
      </div>
    </div>
  );
}