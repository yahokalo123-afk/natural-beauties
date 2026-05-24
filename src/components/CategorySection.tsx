import { ChevronRight } from 'lucide-react';
import { DEFAULT_PLACEHOLDER_IMAGE, Category } from '../types';

interface CategorySectionProps {
  onSelectCategory: (categoryId: string | null) => void;
  selectedCategory: string | null;
  categories: Category[];
}

export function CategorySection({ onSelectCategory, selectedCategory, categories }: CategorySectionProps) {
  return (
    <section className="py-12 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-xl font-bold text-slate-900 border-l-4 border-pink-700 pl-3">Explore Categories</h2>
          <button 
            onClick={() => onSelectCategory(null)}
            className="flex items-center text-sm font-semibold text-pink-700 hover:underline transition-colors group"
          >
            See more 
            <ChevronRight size={16} className="ml-1 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
        
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8 gap-4 sm:gap-6">
          {categories.map((category) => (
            <div 
              key={category.id} 
              onClick={() => onSelectCategory(category.id)}
              className="flex flex-col items-center group cursor-pointer"
            >
              <div className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden mb-3 border-2 transition-all p-1 
                ${selectedCategory === category.id 
                  ? 'border-pink-600 bg-white' 
                  : 'border-pink-100 group-hover:border-pink-500 bg-pink-50 group-hover:bg-white'}`}
              >
                <div className="w-full h-full rounded-full overflow-hidden bg-pink-50">
                  <img 
                    src={category.imageUrl} 
                    alt={category.name} 
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = DEFAULT_PLACEHOLDER_IMAGE;
                    }}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
              </div>
              <span className={`text-[10px] font-bold uppercase text-center transition-colors
                ${selectedCategory === category.id ? 'text-pink-700' : 'text-slate-600 group-hover:text-pink-700'}`}
              >
                {category.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
