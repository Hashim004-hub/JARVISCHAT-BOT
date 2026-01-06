"use client";
import React from 'react';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Bot, User } from 'lucide-react';

interface ChatMessageProps {
  message: {
    id: string;
    text?: string;
    imageUrl?: string; // Added imageUrl
    sender: 'user' | 'bot';
  };
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.sender === 'user';

  return (
    <div className={cn("flex items-start gap-3 p-2", isUser ? "justify-end" : "justify-start")}>
      {!isUser && (
        <Avatar className="h-8 w-8">
          <AvatarFallback className="bg-black text-white">
            <Bot className="h-5 w-5" />
          </AvatarFallback>
        </Avatar>
      )}
      <div className={cn(
        "max-w-[70%] rounded-lg p-3 text-sm",
        isUser ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
      )}>
        {message.text && <p className="mb-2">{message.text}</p>}
        {message.imageUrl && ( // Conditionally render image
          <img src={message.imageUrl} alt="Generated Image" className="mt-2 rounded-md max-w-full h-auto" />
        )}
      </div>
      {isUser && (
        <Avatar className="h-8 w-8">
          <AvatarFallback className="bg-black text-white">
            <User className="h-5 w-5" />
          </AvatarFallback>
        </Avatar>
      )}
    </div>
  );
};

export default ChatMessage;