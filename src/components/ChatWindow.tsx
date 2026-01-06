"use client";
import React, { useRef, useEffect } from 'react';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

interface Message {
  id: string;
  text?: string;
  imageUrl?: string; // Added imageUrl
  sender: 'user' | 'bot';
}

interface ChatWindowProps {
  messages: Message[];
  onSendMessage: (message: string) => void;
  isLoading: boolean;
  onBackToDashboard: () => void; // New prop for back button
}

const ChatWindow: React.FC<ChatWindowProps> = ({ messages, onSendMessage, isLoading, onBackToDashboard }) => {
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages]);

  return (
    <div className="flex flex-col h-screen bg-background w-full max-w-3xl mx-auto">
      <Card className="flex flex-col flex-1 w-full my-4 shadow-lg">
        <CardHeader className="border-b flex flex-row items-center justify-between p-4">
          <Button variant="ghost" size="icon" onClick={onBackToDashboard} className="mr-2">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <CardTitle className="text-2xl font-bold text-center flex-1">Jarvis Chatbot</CardTitle>
          <div className="w-10"></div> {/* Placeholder to balance the header with the back button */}
        </CardHeader>
        <CardContent className="flex-1 p-0 flex flex-col">
          <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-center p-4">
                <p className="text-lg mb-2">Start chatting with Jarvis your AI assistant!</p>
              </div>
            ) : (
              messages.map((msg) => <ChatMessage key={msg.id} message={msg} />)
            )}
            {isLoading && (
              <div className="flex justify-start p-2">
                <div className="bg-muted text-muted-foreground rounded-lg p-3 text-sm animate-pulse">
                  Typing...
                </div>
              </div>
            )}
          </ScrollArea>
          <ChatInput onSendMessage={onSendMessage} isLoading={isLoading} />
        </CardContent>
      </Card>
    </div>
  );
};

export default ChatWindow;