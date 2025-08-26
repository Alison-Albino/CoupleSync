import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Header from "@/components/header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MessageCircle, Send } from "lucide-react";
import type { Message } from "@shared/schema";

export default function Chat() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: messages = [], isLoading: messagesLoading } = useQuery<Message[]>({
    queryKey: ["/api/messages"],
    retry: false,
    refetchInterval: 5000, // Refresh messages every 5 seconds
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (messageData: any) => {
      const response = await apiRequest("POST", "/api/messages", messageData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/messages"] });
      setNewMessage("");
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const senderName = user?.firstName || user?.email || "You";
    sendMessageMutation.mutate({
      content: newMessage.trim(),
      senderName,
    });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const getCurrentUserName = () => {
    return user?.firstName || user?.email || "You";
  };

  const isCurrentUserMessage = (message: Message) => {
    const currentUserName = getCurrentUserName();
    return message.senderName === currentUserName;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-neuma-bg flex items-center justify-center">
        <div className="neuma-card rounded-xl p-8">
          <p className="text-neuma-text" data-testid="text-loading">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-neuma-bg">
      <Header />
      
      <div className="p-6">
        <div className="max-w-4xl mx-auto">
          <div className="neuma-card rounded-2xl h-[600px] flex flex-col">
            {/* Chat Header */}
            <div className="border-b border-neuma-surface p-4 rounded-t-2xl">
              <div className="flex items-center space-x-3">
                <div className="neuma-card shadow-neuma-small rounded-xl w-12 h-12 flex items-center justify-center">
                  <MessageCircle className="text-neuma-accent" size={24} />
                </div>
                <div>
                  <h3 className="font-semibold text-neuma-text" data-testid="text-chat-title">Our Private Chat</h3>
                  <p className="text-sm text-neuma-text opacity-70" data-testid="text-chat-subtitle">Just the two of us ❤️</p>
                </div>
              </div>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 p-4 space-y-4 overflow-y-auto">
              {messagesLoading ? (
                <p className="text-neuma-text opacity-70 text-center" data-testid="text-loading-messages">Loading messages...</p>
              ) : messages.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-neuma-text opacity-70" data-testid="text-no-messages">
                    No messages yet. Start the conversation!
                  </p>
                </div>
              ) : (
                messages
                  .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
                  .map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${isCurrentUserMessage(message) ? 'justify-end' : 'justify-start'}`}
                      data-testid={`message-${message.id}`}
                    >
                      <div className={`max-w-xs p-3 rounded-2xl shadow-neuma-small ${
                        isCurrentUserMessage(message)
                          ? 'gradient-accent text-white rounded-tr-md'
                          : 'neuma-card rounded-tl-md'
                      }`}>
                        <p className={`text-sm ${isCurrentUserMessage(message) ? 'text-white' : 'text-neuma-text'}`} data-testid={`message-content-${message.id}`}>
                          {message.content}
                        </p>
                        <span className={`text-xs ${isCurrentUserMessage(message) ? 'text-white opacity-75' : 'text-neuma-text opacity-50'}`} data-testid={`message-time-${message.id}`}>
                          {formatTime(message.createdAt)}
                        </span>
                      </div>
                    </div>
                  ))
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Chat Input */}
            <div className="border-t border-neuma-surface p-4 rounded-b-2xl">
              <form onSubmit={handleSendMessage} className="flex items-center space-x-3">
                <Input
                  type="text"
                  placeholder="Type your message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  className="flex-1 neuma-input border-0"
                  disabled={sendMessageMutation.isPending}
                  data-testid="input-message"
                />
                <Button
                  type="submit"
                  disabled={!newMessage.trim() || sendMessageMutation.isPending}
                  className="gradient-accent text-white p-3 rounded-xl shadow-neuma-small hover:shadow-neuma transition-all duration-200"
                  data-testid="button-send-message"
                >
                  <Send size={16} />
                </Button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
