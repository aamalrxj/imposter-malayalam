import React, { useState } from "react";
import { ChevronDown, ChevronUp, Tag } from "lucide-react";
import { WORD_CATEGORIES } from "../data/words";

export default function CategorySelector({ selectedCategories, setSelectedCategories }) {
  const [isOpen, setIsOpen] = useState(true);

  const toggleCategory = (id) => {
    if (selectedCategories.includes(id)) {
      if (selectedCategories.length > 1) {
        setSelectedCategories(selectedCategories.filter((catId) => catId !== id));
      }
    } else {
      setSelectedCategories([...selectedCategories, id]);
    }
  };

  const selectAll = () => {
    setSelectedCategories(WORD_CATEGORIES.map((c) => c.id));
  };

  const clearAll = () => {
    setSelectedCategories([WORD_CATEGORIES[0].id]); // keep at least one active
  };

  return (
    <div className="bg-[#14141d] rounded-2xl border border-gray-800/60 overflow-hidden transition-all">
      {/* Category Accordion Header */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-4 flex items-center justify-between text-left focus:outline-none"
      >
        <div className="flex items-center gap-3">
          <Tag className="w-5 h-5 text-amber-500" />
          <div>
            <h3 className="font-bold text-white text-base">Categories</h3>
            <p className="text-xs text-gray-400">
              {selectedCategories.length} of {WORD_CATEGORIES.length} selected
            </p>
          </div>
        </div>
        {isOpen ? (
          <ChevronUp className="w-5 h-5 text-gray-400" />
        ) : (
          <ChevronDown className="w-5 h-5 text-gray-400" />
        )}
      </button>

      {/* Expanded Selection Grid */}
      {isOpen && (
        <div className="px-4 pb-4 border-t border-gray-800/40 pt-3">
          <div className="flex gap-4 text-xs font-semibold mb-3">
            <button onClick={selectAll} className="text-amber-500 hover:underline">
              Select all
            </button>
            <button onClick={clearAll} className="text-gray-400 hover:underline">
              Clear all
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5 max-h-80 overflow-y-auto pr-1">
            {WORD_CATEGORIES.map((cat) => {
              const isSelected = selectedCategories.includes(cat.id);
              return (
                <button
                  key={cat.id}
                  onClick={() => toggleCategory(cat.id)}
                  className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                    isSelected
                      ? "bg-[#1d1d2b] border-amber-500/80 shadow-[0_0_12px_rgba(245,158,11,0.15)]"
                      : "bg-[#181824] border-gray-800/80 hover:border-gray-700"
                  }`}
                >
                  <span className="text-xl">{cat.icon}</span>
                  <div className="flex flex-col min-w-0">
                    <span
                      className={`text-sm font-semibold truncate ${
                        isSelected ? "text-white" : "text-gray-400"
                      }`}
                    >
                      {cat.name}
                    </span>
                    <span className="text-[11px] text-gray-500">{cat.words.length} words</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}