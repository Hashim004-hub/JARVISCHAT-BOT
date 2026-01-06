"use client";
import React, { useState } from 'react';
import DashboardInputArea from "@/components/DashboardInputArea";
import FunctionalityChips from "@/components/FunctionalityChips";
import ChatWindow from "@/components/ChatWindow";
import { showError } from '@/utils/toast';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner'; // Import sonner toast

interface Message {
  id: string;
  text?: string;
  imageUrl?: string; // Added imageUrl
  sender: 'user' | 'bot';
}

const Index = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isChatActive, setIsChatActive] = useState(false);
  const [inputPrefix, setInputPrefix] = useState("");

  const cleanBotResponse = (responseText: string) => {
    // Remove specific tags like [OUT], [/OUT], and <s>
    return responseText.replace(/\[OUT\]|\[\/OUT\]|<s>/g, '').trim();
  };

  const handleSendMessage = async (text: string) => {
    setIsChatActive(true);
    const fullMessage = inputPrefix ? `${inputPrefix}: ${text}` : text;
    setInputPrefix(""); // Clear the prefix after sending
    
    const newUserMessage: Message = {
      id: Date.now().toString(),
      text: fullMessage,
      sender: 'user'
    };
    
    setMessages((prev) => [...prev, newUserMessage]);
    setIsLoading(true);
    
    try {
      // Call the Supabase function without specifying modelProvider, as it's now handled internally
      const { data, error } = await supabase.functions.invoke('chat', {
        body: { message: fullMessage }
      });
      
      if (error) {
        console.error("Supabase function error:", error);
        throw new Error(`Function error: ${error.message}`);
      }
      
      console.log("Received response from Edge Function:", data);
      let botResponse: Message;
      
      if (data.response || data.imageUrl) { // Check for either text or image
        botResponse = {
          id: (Date.now() + 1).toString(),
          text: data.response ? cleanBotResponse(data.response) : undefined,
          imageUrl: data.imageUrl || undefined, // Assign imageUrl if present
          sender: 'bot',
        };
      } else if (data.error) {
        // Handle error from Edge Function
        console.error("Error from Edge Function:", data.error);
        botResponse = {
          id: (Date.now() + 1).toString(),
          text: `Error: ${data.error}${data.details ? ` - ${data.details}` : ''}`,
          sender: 'bot'
        };
      } else {
        // Handle unexpected response
        console.error("Unexpected response from Edge Function:", data);
        botResponse = {
          id: (Date.now() + 1).toString(),
          text: "Unexpected response from the AI service. Please try again.",
          sender: 'bot'
        };
      }
      
      setMessages((prev) => [...prev, botResponse]);
    } catch (error) {
      console.error("Error sending message:", error);
      showError("Failed to get a response from the bot. Please try again.");
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          text: `Error: ${error.message || "Something went wrong. Please try again."}`,
          sender: 'bot'
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFunctionSelect = (functionId: string) => {
    setIsChatActive(true);
    
    // Set the input prefix based on the selected function
    switch (functionId) {
      case "web-dev":
        setInputPrefix("I need help with web development");
        break;
      case "learn":
        setInputPrefix("I want to learn about");
        break;
      case "deep-research":
        setInputPrefix("Please do deep research on");
        break;
      case "image-generation":
        setInputPrefix("Please generate an image of");
        break;
      default:
        setInputPrefix("");
    }
    
    // Add a message to inform the user about the selected function
    const functionMessages: Record<string, string> = {
      "web-dev": "Web development mode activated. Please describe the coding help you need.",
      "learn": "Learning mode activated. Please tell me what you'd like to learn about.",
      "deep-research": "Deep research mode activated. Please specify the topic you want me to research thoroughly.",
      "image-generation": "Image generation mode activated. Please describe the image you'd like me to generate in detail.",
    };
    
    const messageText = functionMessages[functionId] || "Mode activated. Please describe what you need help with.";
    
    const functionMessage: Message = {
      id: Date.now().toString(),
      text: messageText,
      sender: 'bot'
    };
    
    setMessages([functionMessage]);
  };

  const handleBackToDashboard = () => {
    setIsChatActive(false);
    setMessages([]); // Clear messages when going back to dashboard
    setInputPrefix(""); // Clear any pending prefix
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground p-4">
      {!isChatActive ? (
        <>
          <h1 className="text-4xl font-bold mb-8 text-center">Ask Jarvis, Know More.</h1>
          <DashboardInputArea 
            onSendMessage={handleSendMessage} 
            isLoading={isLoading} 
          />
          <FunctionalityChips onFunctionSelect={handleFunctionSelect} />
        </>
      ) : (
        <ChatWindow 
          messages={messages} 
          onSendMessage={handleSendMessage} 
          isLoading={isLoading} 
          onBackToDashboard={handleBackToDashboard} // Pass the new handler
        />
      )}
    </div>
  );
};

export default Index;