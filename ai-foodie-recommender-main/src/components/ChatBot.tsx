
import React, { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, ChevronDown, ChevronUp, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer';

interface Message {
  id: string;
  content: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

const INITIAL_MESSAGE: Message = {
  id: '0',
  content: 'Hi there! I\'m FoodPal AI. Ask me about food, recipes, or nutrition, and I\'ll search the web for answers!',
  sender: 'bot',
  timestamp: new Date()
};

// This would be in an environment variable in a real application
const SERP_API_KEY = 'your_serp_api_key_here';

// Fallback responses for when the API request fails
const FALLBACK_RESPONSES = [
  "I recommend trying our pasta recipes - they're quick, easy, and delicious!",
  "Have you tried our vegetarian options? They're packed with flavor and nutrition.",
  "For a healthy dinner tonight, consider our Mediterranean-inspired dishes.",
  "If you're looking for something sweet, check out our dessert section for inspiration.",
  "Our quick breakfast recipes are perfect for busy mornings.",
  "I'd suggest exploring our soup recipes, they're perfect for any season!",
  "Check out our collection of international cuisines for something new and exciting.",
  "Our seafood recipes are a great source of protein and essential nutrients.",
  "If you're meal prepping, our batch cooking section has great time-saving ideas.",
  "For special dietary needs, browse our gluten-free and dairy-free options."
];

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  
  // Check if device is mobile
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Scroll to bottom of messages
  useEffect(() => {
    if (isOpen && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const toggleChat = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      setIsMinimized(false);
    }
  };

  const toggleMinimize = () => {
    setIsMinimized(!isMinimized);
  };

  const getFallbackResponse = (query: string): string => {
    // Extract keywords from user query
    const keywords = query.toLowerCase().split(/\s+/);
    
    // Check for common food-related keywords and provide targeted responses
    if (keywords.some(word => ['healthy', 'nutrition', 'diet'].includes(word))) {
      return "For healthy eating, try our Mediterranean or plant-based recipes. They're nutritious and delicious!";
    }
    
    if (keywords.some(word => ['quick', 'fast', 'easy'].includes(word))) {
      return "Our 30-minute recipes are perfect for busy days. Check out our quick meals section!";
    }
    
    if (keywords.some(word => ['dessert', 'sweet', 'cake', 'cookie'].includes(word))) {
      return "We have amazing dessert recipes! From chocolate chip cookies to cheesecakes, you'll find something to satisfy your sweet tooth.";
    }
    
    // Return a random fallback response if no specific keywords are matched
    return FALLBACK_RESPONSES[Math.floor(Math.random() * FALLBACK_RESPONSES.length)];
  };

  const searchWithSerpApi = async (query: string): Promise<string> => {
    try {
      setIsLoading(true);
      const response = await fetch(`https://serpapi.com/search.json?q=${encodeURIComponent(query)}&api_key=${SERP_API_KEY}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch search results');
      }
      
      const data = await response.json();
      
      // Extract and format the relevant information from the search results
      let resultContent = '';
      
      if (data.organic_results && data.organic_results.length > 0) {
        const topResults = data.organic_results.slice(0, 3);
        resultContent = topResults.map((result: any) => 
          `${result.title}\n${result.snippet}\nSource: ${result.link}`
        ).join('\n\n');
      } else if (data.answer_box) {
        resultContent = `${data.answer_box.title || ''}\n${data.answer_box.answer || data.answer_box.snippet || ''}\nSource: ${data.answer_box.link || ''}`;
      } else {
        resultContent = "I couldn't find specific information about that. Could you rephrase your question?";
      }
      
      return resultContent;
    } catch (error) {
      console.error('Error searching with SERP API:', error);
      
      // Use our food-specific fallback responses
      return getFallbackResponse(query);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!inputValue.trim()) return;
    
    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputValue,
      sender: 'user',
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);
    
    try {
      // Search the web with SERP API
      const searchResult = await searchWithSerpApi(inputValue);
      
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: searchResult,
        sender: 'bot',
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      // Handle any errors that weren't caught in searchWithSerpApi
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: "I'm having trouble connecting to my knowledge base right now. Here's a recommendation instead: " + getFallbackResponse(inputValue),
        sender: 'bot',
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, errorMessage]);
      
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to get a response. Using fallback recommendations instead.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Render mobile chat using Drawer component
  if (isMobile) {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <Drawer>
          <DrawerTrigger asChild>
            <Button
              size="icon"
              className="h-14 w-14 rounded-full shadow-lg bg-primary hover:bg-primary/90"
            >
              <Bot size={24} />
            </Button>
          </DrawerTrigger>
          <DrawerContent className="max-h-[80vh]">
            <DrawerHeader>
              <DrawerTitle className="flex items-center gap-2">
                <Bot size={20} />
                FoodPal AI Assistant
              </DrawerTitle>
            </DrawerHeader>
            <div className="p-4 h-[calc(100%-110px)] overflow-y-auto max-h-[calc(60vh-110px)]">
              {messages.map((message) => (
                <div 
                  key={message.id} 
                  className={cn(
                    "mb-3 max-w-[80%] p-3 rounded-lg",
                    message.sender === 'user' 
                      ? "ml-auto bg-primary text-primary-foreground" 
                      : "mr-auto bg-muted"
                  )}
                >
                  <p className="whitespace-pre-line">{message.content}</p>
                  <span className="text-xs opacity-70 block mt-1">
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}
              {isLoading && (
                <div className="mr-auto mb-3 max-w-[80%] p-3 rounded-lg bg-muted">
                  <div className="flex gap-1 items-center">
                    <div className="w-2 h-2 bg-primary/50 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 bg-primary/50 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 bg-primary/50 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
            <form onSubmit={handleSubmit} className="p-4 border-t border-border">
              <div className="flex gap-2">
                <Input
                  placeholder="Ask me about food..."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  disabled={isLoading}
                  className="flex-1"
                />
                <Button 
                  type="submit" 
                  size="icon" 
                  disabled={isLoading || !inputValue.trim()}
                >
                  <Send size={18} />
                </Button>
              </div>
            </form>
          </DrawerContent>
        </Drawer>
      </div>
    );
  }

  // Desktop version
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* Chat Window */}
      {isOpen && (
        <div 
          className={cn(
            "bg-white rounded-lg shadow-lg mb-4 w-80 sm:w-96 transition-all duration-300 ease-in-out overflow-hidden border border-primary/10",
            isMinimized ? "h-14" : "h-96"
          )}
        >
          {/* Chat Header */}
          <div className="p-3 bg-primary text-primary-foreground flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Bot size={20} />
              <h3 className="font-medium">FoodPal AI Assistant</h3>
            </div>
            <div className="flex items-center gap-1">
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8 text-primary-foreground hover:text-primary-foreground/80"
                onClick={toggleMinimize}
              >
                {isMinimized ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8 text-primary-foreground hover:text-primary-foreground/80"
                onClick={toggleChat}
              >
                <X size={18} />
              </Button>
            </div>
          </div>
          
          {/* Chat Messages */}
          {!isMinimized && (
            <>
              <div className="p-3 h-[calc(100%-110px)] overflow-y-auto">
                {messages.map((message) => (
                  <div 
                    key={message.id} 
                    className={cn(
                      "mb-3 max-w-[80%] p-3 rounded-lg",
                      message.sender === 'user' 
                        ? "ml-auto bg-primary text-primary-foreground" 
                        : "mr-auto bg-muted"
                    )}
                  >
                    <p className="whitespace-pre-line">{message.content}</p>
                    <span className="text-xs opacity-70 block mt-1">
                      {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))}
                {isLoading && (
                  <div className="mr-auto mb-3 max-w-[80%] p-3 rounded-lg bg-muted">
                    <div className="flex gap-1 items-center">
                      <div className="w-2 h-2 bg-primary/50 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                      <div className="w-2 h-2 bg-primary/50 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                      <div className="w-2 h-2 bg-primary/50 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
              
              {/* Chat Input */}
              <form onSubmit={handleSubmit} className="p-3 border-t border-border">
                <div className="flex gap-2">
                  <Input
                    placeholder="Ask me about food..."
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    disabled={isLoading}
                    className="flex-1"
                  />
                  <Button 
                    type="submit" 
                    size="icon" 
                    disabled={isLoading || !inputValue.trim()}
                  >
                    <Send size={18} />
                  </Button>
                </div>
              </form>
            </>
          )}
        </div>
      )}
      
      {/* Toggle Button */}
      <Button
        onClick={toggleChat}
        size="icon"
        className="h-14 w-14 rounded-full shadow-lg bg-primary hover:bg-primary/90"
      >
        <Bot size={24} />
      </Button>
    </div>
  );
};

export default ChatBot;
