// Página principal de solicitação de apoio
// Wizard em 2 passos: Seleção de categoria -> Formulário de detalhes

import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { toast } from 'sonner';
import { CheckCircle2, PhoneCall, ArrowRight, LayoutDashboard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import CategoryGrid from '../components/support/CategoryGrid';
import DetailsForm from '../components/support/DetailsForm';

export default function RequestSupportPage() {
  const [step, setStep] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const queryClient = useQueryClient();

  const createRequestMutation = useMutation({
    mutationFn: (data) => base44.entities.SupportRequest.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['support-requests'] });
      setShowSuccess(true);
      toast.success('Solicitação enviada!');
    },
    onError: () => toast.error('Erro ao enviar')
  });

  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
    setTimeout(() => setStep(2), 300);
  };

  if (showSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <Card className="max-w-lg text-center p-8">
            <CheckCircle2 className="w-20 h-20 text-green-500 mx-auto mb-6" />
            <h2 className="text-2xl font-bold mb-4">Solicitação Enviada!</h2>
            <p className="text-gray-600 mb-6">Nossa equipe entrará em contato em breve.</p>
            <Button onClick={() => { setShowSuccess(false); setStep(1); }}>
              Nova Solicitação
            </Button>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-8">Solicitar Apoio</h1>
        
        {/* Indicador de passos */}
        <div className="flex justify-center gap-4 mb-8">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>1</div>
          <ArrowRight className="w-6 h-6 text-gray-400 self-center" />
          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>2</div>
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div key="step1" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <CategoryGrid selectedCategory={selectedCategory} onSelect={handleCategorySelect} />
            </motion.div>
          )}
          {step === 2 && (
            <motion.div key="step2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <DetailsForm
                category={selectedCategory}
                onBack={() => setStep(1)}
                onSubmit={(data) => createRequestMutation.mutate(data)}
                isSubmitting={createRequestMutation.isPending}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}