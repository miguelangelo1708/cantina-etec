import { motion } from 'motion/react';

interface Meal {
  id: string;
  name: string;
  description: string;
  category: string;
}

interface MealCardProps {
  meal: Meal;
  index: number;
  mealType: 'breakfast' | 'lunch' | 'snack';
}

export function MealCard({ meal, index }: MealCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className="bg-white rounded-2xl shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden p-6"
    >
      {/* Meal Name */}
      <h4 className="text-lg font-semibold text-gray-800 mb-2">{meal.name}</h4>

      {/* Description */}
      <p className="text-gray-600 text-sm">{meal.description}</p>
    </motion.div>
  );
}
