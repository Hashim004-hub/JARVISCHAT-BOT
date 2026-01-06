"use client";
import React from 'react';
import { Button } from '@/components/ui/button';
import { Code, BookOpen, GraduationCap, Palette } from 'lucide-react'; // Removed PencilRuler

interface FunctionalityChipsProps {
  onFunctionSelect: (functionName: string) => void;
}

const FunctionalityChips: React.FC<FunctionalityChipsProps> = ({ onFunctionSelect }) => {
  const functionalities = [
    // { icon: <PencilRuler className="h-4 w-4" />, label: "Image Edit", id: "image-edit" }, // Removed
    { icon: <Code className="h-4 w-4" />, label: "Web Dev", id: "web-dev" },
    { icon: <BookOpen className="h-4 w-4" />, label: "Learn", id: "learn" },
    { icon: <GraduationCap className="h-4 w-4" />, label: "Deep Research", id: "deep-research" },
    { icon: <Palette className="h-4 w-4" />, label: "Image Generation", id: "image-generation" },
  ];

  return (
    <div className="w-full max-w-2xl mx-auto mt-6 flex flex-wrap justify-center gap-3">
      {functionalities.map((func, index) => (
        <Button 
          key={index} 
          variant="outline" 
          className="rounded-full px-4 py-2 flex items-center gap-2 text-sm"
          onClick={() => onFunctionSelect(func.id)}
        >
          {func.icon}
          {func.label}
        </Button>
      ))}
    </div>
  );
};

export default FunctionalityChips;