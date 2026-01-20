'use client';

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useWhatsAppChats, useWhatsAppMessages, useSendMessage } from "@/lib/supabase/queries";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Send, Paperclip, MoreVertical, Phone, Video } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { WhatsAppChat } from "@/types";

export default function WhatsAppPage() {
    const { data: chats, isLoading: isLoadingChats } = useWhatsAppChats();
    const [selectedChatId, setSelectedChatId] = useState<number | undefined>();
    const { data: messages, isLoading: isLoadingMessages } = useWhatsAppMessages(selectedChatId);
    const sendMessage = useSendMessage();

    const [newMessage, setNewMessage] = useState("");
    const scrollRef = useRef<HTMLDivElement>(null);

    const selectedChat = chats?.find(c => c.id === selectedChatId);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages]);

    const handleSend = () => {
        if (!newMessage.trim() || !selectedChatId) return;

        sendMessage.mutate({
            chatId: selectedChatId,
            content: newMessage
        });
        setNewMessage("");
    };

    return (
        <DashboardLayout>
            <div className="h-[calc(100vh-120px)] flex gap-4 overflow-hidden">
                {/* Chat List Sidebar */}
                <div className="w-80 glass-panel rounded-3xl flex flex-col overflow-hidden shrinking-0">
                    <div className="p-4 border-b border-border/40 space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="font-bold text-lg">Chats</h2>
                            <Button size="icon" variant="ghost" className="h-8 w-8 rounded-full">
                                <MoreVertical className="h-4 w-4" />
                            </Button>
                        </div>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input placeholder="Buscar chat..." className="pl-9 bg-background/50 border-none h-9" />
                        </div>
                    </div>

                    <ScrollArea className="flex-1">
                        <div className="flex flex-col p-2 gap-1">
                            {isLoadingChats && <p className="p-4 text-xs text-center text-muted-foreground">Cargando chats...</p>}
                            {chats?.map(chat => (
                                <button
                                    key={chat.id}
                                    onClick={() => setSelectedChatId(chat.id)}
                                    className={cn(
                                        "flex items-center gap-3 p-3 rounded-xl text-left transition-colors hover:bg-accent/50",
                                        selectedChatId === chat.id && "bg-accent/80"
                                    )}
                                >
                                    <Avatar className="h-10 w-10">
                                        <AvatarFallback className="bg-primary/10 text-primary font-bold">
                                            {(chat.contact_name || chat.contact_phone).substring(0, 2).toUpperCase()}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 overflow-hidden">
                                        <div className="flex items-center justify-between">
                                            <span className="font-semibold text-sm truncate">{chat.contact_name || chat.contact_phone}</span>
                                            {chat.last_message_at && (
                                                <span className="text-[10px] text-muted-foreground">
                                                    {format(new Date(chat.last_message_at), "HH:mm")}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs text-muted-foreground truncate opacity-80">
                                            {chat.status}
                                        </p>
                                    </div>
                                    {chat.unread_count > 0 && (
                                        <div className="h-5 w-5 rounded-full bg-green-500 flex items-center justify-center text-[10px] font-bold text-white shadow-sm">
                                            {chat.unread_count}
                                        </div>
                                    )}
                                </button>
                            ))}
                            {chats?.length === 0 && ( /* Mock empty state if no chats */
                                <p className="p-8 text-xs text-center text-muted-foreground">No hay chats activos.</p>
                            )}
                        </div>
                    </ScrollArea>
                </div>

                {/* Chat Window */}
                <div className="flex-1 glass-panel rounded-3xl flex flex-col overflow-hidden relative">
                    {!selectedChatId ? (
                        <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground p-8">
                            <div className="h-20 w-20 bg-accent/30 rounded-full flex items-center justify-center mb-4">
                                <Send className="h-8 w-8 opacity-50" />
                            </div>
                            <p>Selecciona un chat para comenzar</p>
                        </div>
                    ) : (
                        <>
                            {/* Chat Header */}
                            <div className="h-16 border-b border-border/40 flex items-center justify-between px-6 bg-card/30 backdrop-blur-md">
                                <div className="flex items-center gap-3">
                                    <Avatar className="h-9 w-9">
                                        <AvatarFallback className="bg-primary/20 text-primary font-bold">
                                            {(selectedChat?.contact_name || selectedChat?.contact_phone || "?").substring(0, 2).toUpperCase()}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <h3 className="font-bold text-sm leading-none">{selectedChat?.contact_name || selectedChat?.contact_phone}</h3>
                                        <span className="text-[10px] text-muted-foreground">En línea</span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                                        <Phone className="h-4 w-4" />
                                    </Button>
                                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                                        <Video className="h-4 w-4" />
                                    </Button>
                                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                                        <MoreVertical className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>

                            {/* Messages Area */}
                            <ScrollArea className="flex-1 p-6 bg-gradient-to-b from-transparent to-accent/5">
                                <div className="flex flex-col gap-4">
                                    {isLoadingMessages && <p className="text-center text-xs text-muted-foreground">Cargando mensajes...</p>}
                                    {messages?.map(msg => (
                                        <div
                                            key={msg.id}
                                            className={cn(
                                                "max-w-[70%] p-3 rounded-2xl text-sm shadow-sm",
                                                msg.sender === 'agent'
                                                    ? "self-end bg-primary text-primary-foreground rounded-tr-sm"
                                                    : "self-start bg-card border border-border/50 rounded-tl-sm"
                                            )}
                                        >
                                            <p>{msg.content}</p>
                                            <span className={cn(
                                                "text-[9px] block text-right mt-1 opacity-70",
                                                msg.sender === 'agent' ? "text-primary-foreground" : "text-muted-foreground"
                                            )}>
                                                {format(new Date(msg.created_at), "HH:mm")}
                                            </span>
                                        </div>
                                    ))}
                                    <div ref={scrollRef} />
                                </div>
                            </ScrollArea>

                            {/* Input Area */}
                            <div className="p-4 bg-card/50 backdrop-blur-md border-t border-border/40 mt-auto">
                                <div className="flex items-center gap-2 bg-background/50 p-1.5 rounded-full border border-input focus-within:ring-1 focus-within:ring-primary transition-all shadow-sm">
                                    <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full text-muted-foreground hover:bg-accent">
                                        <Paperclip className="h-4 w-4" />
                                    </Button>
                                    <Input
                                        placeholder="Escribe un mensaje..."
                                        className="flex-1 border-none bg-transparent focus-visible:ring-0 h-9"
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                    />
                                    <Button
                                        size="icon"
                                        className="h-9 w-9 rounded-full shadow-md"
                                        onClick={handleSend}
                                        disabled={!newMessage.trim()}
                                    >
                                        <Send className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}
