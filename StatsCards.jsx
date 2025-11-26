// Cards de estatísticas do dashboard
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { motion } from 'framer-motion';
import { Activity, Clock, CheckCircle, AlertCircle } from 'lucide-react';

export default function StatsCards({ stats }) {
  const cards = [
    { label: 'Total', value: stats.total, icon: Activity, color: 'from-blue-500 to-cyan-600' },
    { label: 'Pendentes', value: stats.pending, icon: Clock, color: 'from-yellow-500 to-orange-600' },
    { label: 'Em Andamento', value: stats.in_progress, icon: AlertCircle, color: 'from-purple-500 to-violet-600' },
    { label: 'Resolvidas', value: stats.resolved, icon: CheckCircle, color: 'from-green-500 to-emerald-600' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {cards.map((card, index) => (
        <motion.div key={card.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}>
          <Card className="overflow-hidden">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">{card.label}</p>
                  <p className="text-3xl font-bold">{card.value}</p>
                </div>
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center bg-gradient-to-r ${card.color}`}>
                  <card.icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}