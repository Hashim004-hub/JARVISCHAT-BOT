"use client";
import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { SendHorizonal } from 'lucide-react';

interface DashboardInputAreaProps {
  onSendMessage: (message: string) => void;
  isLoading: boolean;
}

const DashboardInputArea: React.FC<DashboardInputAreaProps> = ({ 
  onSendMessage, 
  isLoading
}) => {
  const [input, setInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input);
      setInput('');
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-4">
      <form onSubmit={handleSubmit} className="relative flex flex-col gap-2">
        <Input 
          placeholder="How can I help you today?" 
          value={input} 
          onChange={(e) => setInput(e.target.value)} 
          disabled={isLoading}
          className="w-full h-14 pl-4 pr-16 rounded-xl shadow-md text-lg" 
        />
        <Button 
          type="submit" 
          size="icon" 
          className="absolute right-2 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
          disabled={isLoading}
        >
          <SendHorizonal className="h-5 w-5" />
        </Button>
      </form>
      {/* The 'Search' button has been removed */}
    </div>
  );
};

export default DashboardInputArea;