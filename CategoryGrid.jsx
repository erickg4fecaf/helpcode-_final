// Grid de categorias de apoio
import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import CategoryCard from './CategoryCard';

export default function CategoryGrid({ selectedCategory, onSelect }) {
  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['support-categories'],
    queryFn: () => base44.entities.SupportCategory.filter({ is_active: true }, 'order'),
  });

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="w-10 h-10 animate-spin" /></div>;

  return (
    <div className="text-center mb-8">
      <h2 className="text-2xl font-bold mb-2">Que tipo de apoio você precisa?</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 mt-8">
        {categories.map((category, index) => (
          <CategoryCard
            key={category.id}
            category={category}
            isSelected={selectedCategory?.id === category.id}
            onClick={() => onSelect(category)}
            index={index}
          />
        ))}
      </div>
    </div>
  );
}