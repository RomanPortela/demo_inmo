export type UserRole = 'ADMIN' | 'CAPTADOR' | 'AGENTE';

export interface Profile {
    user_id: string; // From Supabase Auth
    email: string;
    role: UserRole;
    full_name?: string;
    phone?: string;
    avatar_url?: string;
    created_at: string;
}

export interface LeadColumn {
    id: number;
    name: string;
    color: string;
    position: number;
}

export interface Lead {
    id: number;
    property_type: string;
    owner_first_name?: string;
    owner_last_name?: string;
    property_phone?: string;
    owner_phone?: string;
    instagram?: string;
    location?: string;
    source?: string;
    status: string; // Refers to LeadColumn.name
    notes?: string;
    next_follow_up?: string;
    follow_up_count: number;
    objection?: string;
    assigned_agent_id?: string;
    has_control: boolean;
    created_at: string;
    updated_at: string;
}

export interface Client {
    id: number;
    property_type: string;
    owner_first_name?: string;
    owner_last_name?: string;
    property_phone?: string;
    owner_phone?: string;
    email?: string;
    instagram?: string;
    property_status: 'in_progress' | 'sold' | 'rented' | 'cancelled';
    monthly_rent?: number;
    contract_due_day?: number;
    next_contract_date?: string;
    notes?: string;
    created_at: string;
}

export interface Task {
    id: number;
    title: string;
    assigned_to?: string;
    due_date?: string;
    importance: 'baja' | 'media' | 'alta';
    status: 'pendiente' | 'en_progreso' | 'completada';
    notes?: string;
    position: number;
    subtasks?: Subtask[];
    created_at: string;
}

export interface Subtask {
    id: number;
    task_id: number;
    title: string;
    completed: boolean;
    position: number;
}

export interface Opportunity {
    id: number;
    client_name: string;
    phone?: string;
    ai_advice?: string;
    ai_message?: string;
    status: 'abierta' | 'ejecutada' | 'cerrada';
    notes?: string;
    assigned_to?: string;
    created_at: string;
}

export interface WhatsAppChat {
    id: number;
    contact_phone: string;
    contact_name?: string;
    labels: string[];
    status: 'Abierto' | 'En Espera' | 'Resuelto' | 'Archivado';
    unread_count: number;
    notes?: string;
    assigned_to?: string;
    last_message_at?: string;
    created_at: string;
}

export interface WhatsAppMessage {
    id: number;
    chat_id: number;
    content: string;
    sender: string;
    attachment_url?: string;
    created_at: string;
}

export interface TrackingDefinition {
    id: number;
    name: string;
    position: number;
}

export interface TrackingDaily {
    id: number;
    agent_id: string;
    date: string;
    definition_id: number;
    count: number;
    updated_at: string;
}

export interface TrackingFunnelSnapshot {
    id: number;
    agent_id: string;
    date: string;
    step_from_id: number;
    step_to_id: number;
    percentage: number;
    count_from: number;
    count_to: number;
    created_at: string;
}

export interface ContentItem {
    id: number;
    title: string;
    description?: string;
    content_type: 'post' | 'email' | 'campaign';
    status: 'draft' | 'published' | 'scheduled';
    scheduled_at?: string;
    created_at: string;
}
