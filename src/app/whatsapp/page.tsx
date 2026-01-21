'use client';

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
    useWhatsAppConversations,
    useWhatsAppMessagesExtended,
    useWhatsAppSessionState,
    useCreateWhatsAppMessage
} from "@/lib/supabase/queries";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Search, Send, Paperclip, MoreVertical,
    Phone, Video, Wifi, WifiOff, RefreshCw,
    MessageSquare, User
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { WhatsAppConversation } from "@/types";
import { toast } from "sonner";

export default function WhatsAppPage() {
    const { data: session, isLoading: isLoadingSession, refetch: refetchSession } = useWhatsAppSessionState();
    const { data: conversations, isLoading: isLoadingConversations } = useWhatsAppConversations();

    const [selectedConvId, setSelectedConvId] = useState<number | undefined>();
    const { data: messages, isLoading: isLoadingMessages } = useWhatsAppMessagesExtended(selectedConvId);

    const createMessage = useCreateWhatsAppMessage();
    const [newMessage, setNewMessage] = useState("");
    const [isSending, setIsSending] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    const isConnected = session?.status === 'CONNECTED';
    const selectedConv = conversations?.find(c => c.id === selectedConvId);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages]);

    const handleSend = async () => {
        if (!newMessage.trim() || !selectedConvId || !selectedConv || isSending) return;

        setIsSending(true);
        try {
            const response = await fetch('/api/whatsapp/send', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    chatId: selectedConv.phone_number,
                    content: newMessage,
                    conversationId: selectedConv.id
                })
            });

            if (!response.ok) throw new Error('Error al enviar mensaje');

            setNewMessage("");
            toast.success("Mensaje enviado");
        } catch (error) {
            toast.error("No se pudo enviar el mensaje");
        } finally {
            setIsSending(false);
        }
    };

    const handleStartSession = async () => {
        try {
            await fetch('/api/whatsapp/session', { method: 'POST' });
            refetchSession();
            toast.info("Iniciando sesión...");
        } catch (error) {
            toast.error("Error al iniciar sesión");
        }
    };

    if (isLoadingSession) {
        return (
            <DashboardLayout>
                <div className="h-full flex items-center justify-center">
                    <RefreshCw className="h-8 w-8 animate-spin text-primary" />
                </div>
            </DashboardLayout>
        );
    }

    if (!isConnected) {
        return (
            <DashboardLayout>
                <div className="h-[calc(100vh-120px)] flex items-center justify-center p-6">
                    <div className="max-w-md w-full glass-panel rounded-[32px] p-8 text-center space-y-6 border-primary/20 shadow-2xl">
                        <div className="h-20 w-20 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-6">
                            <WifiOff className="h-10 w-10 text-primary" />
                        </div>
                        <h2 className="text-2xl font-black tracking-tight">WhatsApp no conectado</h2>
                        <p className="text-muted-foreground text-sm font-medium">
                            Escanea el código QR desde tu aplicación de WhatsApp para sincronizar el CRM.
                        </p>

                        {session?.qr ? (
                            <div className="bg-white p-4 rounded-3xl inline-block shadow-inner border-8 border-accent/20">
                                <img
                                    src={`https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(session.qr)}`}
                                    alt="QR Code"
                                    className="w-60 h-60"
                                />
                            </div>
                        ) : (
                            <div className="py-8">
                                <Button
                                    onClick={handleStartSession}
                                    className="rounded-2xl h-12 px-8 font-bold uppercase tracking-widest text-xs"
                                >
                                    Generar Código QR
                                </Button>
                            </div>
                        )}

                        <div className="flex items-center justify-center gap-4 pt-4 text-[10px] uppercase font-bold tracking-widest text-muted-foreground/60">
                            <span className="flex items-center gap-1.5"><RefreshCw className="h-3 w-3 animate-spin" /> Esperando escaneo</span>
                        </div>
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="h-[calc(100vh-120px)] flex gap-4 overflow-hidden">
                {/* Conversations Sidebar */}
                <div className="w-80 glass-panel rounded-3xl flex flex-col overflow-hidden shrink-0 border-border/40">
                    <div className="p-5 border-b border-border/40 space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                                <h2 className="font-black text-xl tracking-tight">Chats</h2>
                            </div>
                            <Button size="icon" variant="ghost" className="h-9 w-9 rounded-xl hover:bg-primary/10 hover:text-primary transition-colors">
                                <RefreshCw className="h-4 w-4" onClick={() => refetchSession()} />
                            </Button>
                        </div>
                        <div className="relative group">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                            <Input placeholder="Buscar por número o nombre..." className="pl-10 bg-background/50 border-muted rounded-2xl h-10 text-xs font-medium" />
                        </div>
                    </div>

                    <ScrollArea className="flex-1">
                        <div className="flex flex-col p-2 gap-1.5">
                            {isLoadingConversations && <p className="p-4 text-xs text-center text-muted-foreground animate-pulse">Cargando conversaciones...</p>}
                            {conversations?.map(conv => (
                                <button
                                    key={conv.id}
                                    onClick={() => setSelectedConvId(conv.id)}
                                    className={cn(
                                        "flex items-center gap-3 p-3.5 rounded-2xl text-left transition-all group relative",
                                        selectedConvId === conv.id ? "bg-primary/10 shadow-[inset_0_0_0_1px_rgba(var(--primary),0.1)]" : "hover:bg-accent/40"
                                    )}
                                >
                                    <Avatar className="h-11 w-11 rounded-2xl border-2 border-background shadow-sm">
                                        <AvatarFallback className={cn(
                                            "bg-gradient-to-br font-black text-xs h-full w-full flex items-center justify-center",
                                            selectedConvId === conv.id ? "from-primary to-primary/80 text-white" : "from-accent to-background text-muted-foreground"
                                        )}>
                                            {(conv.lead?.full_name || conv.phone_number).substring(0, 2).toUpperCase()}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 overflow-hidden">
                                        <div className="flex items-center justify-between mb-0.5">
                                            <span className={cn("font-bold text-sm truncate tracking-tight", selectedConvId === conv.id ? "text-primary" : "text-foreground")}>
                                                {conv.lead?.full_name || `+${conv.phone_number}`}
                                            </span>
                                            {conv.last_message_at && (
                                                <span className="text-[9px] font-bold text-muted-foreground uppercase">
                                                    {format(new Date(conv.last_message_at), "HH:mm")}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-[10px] text-muted-foreground font-medium flex items-center gap-1.5">
                                            {conv.lead ? <span className="text-primary font-bold">● Lead Vincualdo</span> : <span className="opacity-50">Sín vincular</span>}
                                        </p>
                                    </div>
                                    {selectedConvId === conv.id && (
                                        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary rounded-l-full" />
                                    )}
                                </button>
                            ))}
                            {conversations?.length === 0 && (
                                <div className="p-8 text-center space-y-3">
                                    <MessageSquare className="h-8 w-8 text-muted-foreground/20 mx-auto" />
                                    <p className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground/60">No hay chats activos</p>
                                </div>
                            )}
                        </div>
                    </ScrollArea>
                </div>

                {/* Main Chat Interface */}
                <div className="flex-1 glass-panel rounded-[32px] flex flex-col overflow-hidden relative border-border/40">
                    {!selectedConvId ? (
                        <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
                            <div className="h-24 w-24 bg-primary/5 rounded-[40px] flex items-center justify-center mb-8 relative">
                                <div className="absolute inset-0 bg-primary/10 rounded-[40px] animate-ping opacity-20" />
                                <MessageSquare className="h-10 w-10 text-primary opacity-40" />
                            </div>
                            <h3 className="text-xl font-black tracking-tight mb-2">Bandeja de Entrada WhatsApp</h3>
                            <p className="max-w-xs text-sm text-muted-foreground font-medium">Selecciona una conversación para gestionar los mensajes de tus leads y clientes.</p>
                        </div>
                    ) : (
                        <>
                            {/* Chat Header */}
                            <div className="h-20 border-b border-border/40 flex items-center justify-between px-8 bg-card/40 backdrop-blur-xl z-10 shadow-sm">
                                <div className="flex items-center gap-4">
                                    <Avatar className="h-12 w-12 rounded-2xl border-2 border-background shadow-md">
                                        <AvatarFallback className="bg-primary/10 text-primary font-black text-xs">
                                            {(selectedConv?.lead?.full_name || selectedConv?.phone_number || "?").substring(0, 2).toUpperCase()}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="space-y-0.5">
                                        <h3 className="font-black text-sm tracking-tight leading-none group flex items-center gap-2">
                                            {selectedConv?.lead?.full_name || `+${selectedConv?.phone_number}`}
                                            <Button variant="ghost" size="icon" className="h-5 w-5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity">
                                                <RefreshCw className="h-3 w-3" />
                                            </Button>
                                        </h3>
                                        <div className="flex items-center gap-2">
                                            <span className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-green-500">
                                                <div className="h-1 w-1 rounded-full bg-green-500" /> En línea
                                            </span>
                                            {selectedConv?.lead && (
                                                <span className="text-[9px] font-black uppercase tracking-widest text-primary/60 border-l border-border/50 pl-2">
                                                    Lead ID: #{selectedConv.lead_id}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Button variant="outline" size="icon" className="h-10 w-10 rounded-2xl border-muted hover:bg-primary/5 hover:text-primary transition-all shadow-sm">
                                        <Phone className="h-4 w-4" />
                                    </Button>
                                    <Button variant="outline" size="icon" className="h-10 w-10 rounded-2xl border-muted hover:bg-primary/5 hover:text-primary transition-all shadow-sm">
                                        <Video className="h-4 w-4" />
                                    </Button>
                                    <Button variant="ghost" size="icon" className="h-10 w-10 rounded-2xl hover:bg-accent/50 text-muted-foreground">
                                        <MoreVertical className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>

                            {/* Messaging Canvas */}
                            <ScrollArea className="flex-1 bg-gradient-to-b from-transparent via-accent/5 to-accent/10">
                                <div className="flex flex-col gap-6 p-8">
                                    {isLoadingMessages && (
                                        <div className="flex flex-col items-center justify-center space-y-4 py-12">
                                            <RefreshCw className="h-6 w-6 animate-spin text-primary/30" />
                                            <p className="text-[10px] uppercase font-black tracking-widest text-muted-foreground/60">Cargando historial...</p>
                                        </div>
                                    )}
                                    {messages?.map((msg, idx) => {
                                        const isLast = idx === messages.length - 1;
                                        return (
                                            <div
                                                key={msg.id}
                                                className={cn(
                                                    "max-w-[80%] flex flex-col gap-1.5 relative group animate-in fade-in slide-in-from-bottom-2",
                                                    msg.direction === 'outgoing' ? "self-end items-end" : "self-start items-start"
                                                )}
                                            >
                                                <div className={cn(
                                                    "p-4 rounded-3xl text-sm font-medium shadow-xl tracking-tight leading-relaxed",
                                                    msg.direction === 'outgoing'
                                                        ? "bg-primary text-primary-foreground rounded-tr-sm"
                                                        : "bg-background border border-border/40 rounded-tl-sm text-foreground"
                                                )}>
                                                    {msg.content}
                                                </div>
                                                <div className="flex items-center gap-2 px-1">
                                                    <span className="text-[9px] font-black uppercase tracking-widest opacity-40">
                                                        {format(new Date(msg.timestamp), "HH:mm")}
                                                    </span>
                                                    {msg.direction === 'outgoing' && (
                                                        <span className="text-[9px] font-bold text-primary/60 uppercase tracking-widest">Enviado</span>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                    <div ref={scrollRef} />
                                </div>
                            </ScrollArea>

                            {/* Smart Composer */}
                            <div className="p-6 bg-card/60 backdrop-blur-2xl border-t border-border/40 mx-4 mb-4 rounded-3xl shadow-2xl overflow-hidden">
                                <div className="flex items-end gap-3">
                                    <div className="flex flex-col gap-2">
                                        <Button variant="ghost" size="icon" className="h-10 w-10 rounded-2xl text-muted-foreground hover:bg-primary/10 hover:text-primary shadow-sm bg-background/50">
                                            <Paperclip className="h-4 w-4" />
                                        </Button>
                                    </div>
                                    <div className="flex-1 relative flex items-center group">
                                        <textarea
                                            rows={1}
                                            placeholder="Escribe un mensaje aquí..."
                                            className="w-full bg-background/50 border-muted rounded-2xl px-5 py-3 pr-14 text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none shadow-inner min-h-[44px] max-h-32"
                                            value={newMessage}
                                            onChange={(e) => {
                                                setNewMessage(e.target.value);
                                                e.target.style.height = 'inherit';
                                                e.target.style.height = `${e.target.scrollHeight}px`;
                                            }}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' && !e.shiftKey) {
                                                    e.preventDefault();
                                                    handleSend();
                                                }
                                            }}
                                        />
                                        <Button
                                            size="icon"
                                            className={cn(
                                                "absolute right-1 text-white shadow-lg transition-all scale-90",
                                                newMessage.trim() ? "translate-x-0 opacity-100 scale-100" : "translate-x-4 opacity-0"
                                            )}
                                            onClick={handleSend}
                                            disabled={!newMessage.trim() || isSending}
                                        >
                                            {isSending ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                                        </Button>
                                    </div>
                                    <Button variant="ghost" size="icon" className="h-10 w-10 rounded-2xl text-muted-foreground hover:bg-accent shadow-sm bg-background/50">
                                        <RefreshCw className="h-4 w-4" />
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
