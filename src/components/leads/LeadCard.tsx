import { type Lead } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Phone, Copy, Calendar, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { format, isBefore, isSameDay } from "date-fns";
import { es } from "date-fns/locale";

interface LeadCardProps {
    lead: Lead;
    onEdit?: (lead: Lead) => void;
}

export function LeadCard({ lead, onEdit }: LeadCardProps) {
    const copyToClipboard = (text?: string) => {
        if (!text) return;
        navigator.clipboard.writeText(text);
    };

    const getFollowUpColor = (dateStr?: string) => {
        if (!dateStr) return "text-muted-foreground";
        const date = new Date(dateStr);
        const today = new Date();
        if (isBefore(date, today) && !isSameDay(date, today)) return "text-destructive font-bold";
        if (isSameDay(date, today)) return "text-orange-500 font-bold";
        return "text-primary";
    };

    return (
        <Card
            className="glass-card cursor-pointer border-l-4 border-l-primary group relative overflow-hidden"
            onClick={() => onEdit?.(lead)}
        >
            <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-sm font-bold truncate max-w-[160px] group-hover:text-primary transition-colors">
                    {lead.property_type}
                </CardTitle>
                <Badge variant="secondary" className="text-[10px] px-2 h-5 bg-primary/10 text-primary border-none font-bold uppercase tracking-wider">
                    {lead.source || "Sin origen"}
                </Badge>
            </CardHeader>
            <CardContent className="p-4 pt-0 space-y-4">
                <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-foreground/90">
                        <div className="h-6 w-6 rounded-full bg-accent flex items-center justify-center text-[10px]">
                            {(lead.owner_first_name || 'U').substring(0, 1)}
                        </div>
                        <span className="truncate">
                            {lead.owner_first_name || lead.owner_last_name
                                ? `${lead.owner_first_name || ""} ${lead.owner_last_name || ""}`
                                : "Propietario no registrado"}
                        </span>
                    </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-border/30">
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            copyToClipboard(lead.owner_phone || lead.property_phone);
                        }}
                        className="flex items-center gap-1.5 text-xs font-bold text-primary hover:text-primary/70 transition-colors"
                    >
                        <Phone className="h-3 w-3" />
                        {lead.owner_phone || lead.property_phone || "S/T"}
                    </button>

                    {lead.next_follow_up && (
                        <div className={cn(
                            "flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-tight",
                            isBefore(new Date(lead.next_follow_up), new Date()) && !isSameDay(new Date(lead.next_follow_up), new Date())
                                ? "bg-destructive/10 text-destructive"
                                : isSameDay(new Date(lead.next_follow_up), new Date())
                                    ? "bg-orange-500/10 text-orange-600"
                                    : "bg-green-500/10 text-green-600"
                        )}>
                            <Calendar className="h-3 w-3" />
                            {format(new Date(lead.next_follow_up), "d MMM", { locale: es })}
                        </div>
                    )}
                </div>
            </CardContent>
            {/* Hover effect highlight */}
            <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
        </Card>
    );
}
