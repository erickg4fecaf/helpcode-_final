// Dashboard de gerenciamento de solicitações
// Inclui: Estatísticas, Filtros, Lista de requests, Modal de detalhes

import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Filter, RefreshCw, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import StatsCards from '../components/dashboard/StatsCards';
import RequestsList from '../components/dashboard/RequestsList';
import RequestDetailsModal from '../components/dashboard/RequestDetailsModal';

export default function DashboardPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [isAdmin, setIsAdmin] = useState(null);
  const queryClient = useQueryClient();

  // Verificar permissão admin/attendant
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

  // Buscar solicitações com auto-refresh
  const { data: requests = [], isLoading, refetch } = useQuery({
    queryKey: ['support-requests'],
    queryFn: () => base44.entities.SupportRequest.list('-created_date'),
    refetchInterval: 30000,
  });

  // Mutation para atualizar
  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.SupportRequest.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['support-requests'] });
      toast.success('Atualizado!');
      setSelectedRequest(null);
    }
  });

  // Calcular estatísticas
  const stats = {
    total: requests.length,
    pending: requests.filter(r => r.status === 'pending').length,
    in_progress: requests.filter(r => r.status === 'in_progress').length,
    resolved: requests.filter(r => r.status === 'resolved').length,
  };

  // Filtrar requests
  const filteredRequests = requests.filter(r => {
    const matchesSearch = r.requester_name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
    const matchesType = typeFilter === 'all' || r.support_type === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  if (isAdmin === null) return <div className="flex justify-center items-center h-screen">Carregando...</div>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Dashboard de Atendimento</h1>
          <Button onClick={() => refetch()}><RefreshCw className="w-4 h-4 mr-2" />Atualizar</Button>
        </div>

        <StatsCards stats={stats} />

        {/* Filtros */}
        <div className="bg-white rounded-lg p-4 my-6 flex gap-4 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input placeholder="Buscar..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="pending">Pendente</SelectItem>
              <SelectItem value="in_progress">Em Andamento</SelectItem>
              <SelectItem value="resolved">Resolvida</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <RequestsList requests={filteredRequests} onSelectRequest={setSelectedRequest} />
        <RequestDetailsModal request={selectedRequest} isOpen={!!selectedRequest} onClose={() => setSelectedRequest(null)} onUpdate={(id, data) => updateMutation.mutate({ id, data })} />
      </div>
    </div>
  );
}