// Card de categoria de apoio com ícone e cores dinâmicas
import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { HeartPulse, Brain, Shield, Users, HelpCircle } from 'lucide-react';

const iconMap = { HeartPulse, Brain, Shield, Users, HelpCircle };

export default function CategoryCard({ category, isSelected, onClick, index }) {
  const IconComponent = iconMap[category.icon_name] || HelpCircle;
  const baseColor = category.color_hex || '#6366f1';

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ scale: 1.03, y: -5 }}
    >
      <Card 
        onClick={onClick}
        className={`cursor-pointer transition-all ${isSelected ? 'ring-4 ring-offset-2' : ''}`}
        style={{ background: `linear-gradient(135deg, ${baseColor}15, ${baseColor}30)` }}
      >
        <CardContent className="p-8 flex flex-col items-center text-center">
          <div className="w-20 h-20 rounded-2xl flex items-center justify-center mb-5" style={{ background: baseColor }}>
            <IconComponent className="w-10 h-10 text-white" />
          </div>
          <h3 className="text-xl font-bold mb-3">{category.name}</h3>
          <p className="text-sm text-gray-600">{category.description}</p>
        </CardContent>
      </Card>
    </motion.div>
  );
}