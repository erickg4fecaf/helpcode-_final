// Página de Analytics com gráficos e KPIs
import React, { useMemo, useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, Clock, CheckCircle, Users, Activity } from 'lucide-react';
import { subDays, format, differenceInMinutes } from 'date-fns';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function AnalyticsPage() {
  const [isAdmin, setIsAdmin] = useState(null);

  const { data: requests = [] } = useQuery({
    queryKey: ['support-requests'],
    queryFn: () => base44.entities.SupportRequest.list('-created_date'),
  });

  const { data: attendants = [] } = useQuery({
    queryKey: ['attendants'],
    queryFn: () => base44.entities.Attendant.list(),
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

  // Calcular analytics
  const analytics = useMemo(() => {
    const total = requests.length;
    const resolved = requests.filter(r => r.status === 'resolved').length;
    const resolutionRate = total > 0 ? ((resolved / total) * 100).toFixed(1) : 0;

    // Por tipo
    const byType = requests.reduce((acc, r) => {
      acc[r.support_type] = (acc[r.support_type] || 0) + 1;
      return acc;
    }, {});
    const typeData = Object.entries(byType).map(([name, value]) => ({ name, value }));

    // Timeline últimos 7 dias
    const timelineData = [];
    for (let i = 6; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const dayRequests = requests.filter(r => format(new Date(r.created_date), 'dd/MM') === format(date, 'dd/MM'));
      timelineData.push({ date: format(date, 'dd/MM'), total: dayRequests.length });
    }

    return { total, resolved, resolutionRate, typeData, timelineData };
  }, [requests]);

  if (isAdmin === null) return <div>Carregando...</div>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-purple-50 p-8">
      <h1 className="text-3xl font-bold mb-8">Analytics & Relatórios</h1>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card><CardContent className="p-6"><Activity className="w-8 h-8 text-blue-600" /><p className="text-2xl font-bold">{analytics.total}</p><p>Total</p></CardContent></Card>
        <Card><CardContent className="p-6"><CheckCircle className="w-8 h-8 text-green-600" /><p className="text-2xl font-bold">{analytics.resolutionRate}%</p><p>Taxa Resolução</p></CardContent></Card>
        <Card><CardContent className="p-6"><Users className="w-8 h-8 text-purple-600" /><p className="text-2xl font-bold">{attendants.length}</p><p>Atendentes</p></CardContent></Card>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Últimos 7 Dias</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analytics.timelineData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="total" stroke="#3b82f6" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Por Tipo</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={analytics.typeData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                  {analytics.typeData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}