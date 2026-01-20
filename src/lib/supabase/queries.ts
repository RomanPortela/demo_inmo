import { createClient } from '@/lib/supabase/client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { type Lead, type LeadColumn, type Client, type Task, type Subtask, type Opportunity, type Profile, type TrackingDefinition, type TrackingDaily, type TrackingFunnelSnapshot, type ContentItem, type WhatsAppChat, type WhatsAppMessage } from '@/types';

// LEADS QUERIES & MUTATIONS
export function useLeads() {
    const supabase = createClient();
    return useQuery({
        queryKey: ['leads'],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('leads')
                .select('*')
                .order('created_at', { ascending: false });
            if (error) throw error;
            return data as Lead[];
        },
    });
}

export function useLeadColumns() {
    const supabase = createClient();
    return useQuery({
        queryKey: ['lead_columns'],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('lead_columns')
                .select('*')
                .order('position', { ascending: true });
            if (error) throw error;
            return data as LeadColumn[];
        },
    });
}

export function useUpdateLeadStatus() {
    const supabase = createClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ leadId, status }: { leadId: number; status: string }) => {
            const { data, error } = await supabase
                .from('leads')
                .update({ status, updated_at: new Date().toISOString() })
                .eq('id', leadId)
                .select()
                .single();
            if (error) throw error;
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['leads'] });
        },
    });
}

export function useCreateLead() {
    const supabase = createClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (lead: Partial<Lead>) => {
            const { data, error } = await supabase
                .from('leads')
                .insert(lead)
                .select()
                .single();
            if (error) throw error;
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['leads'] });
        },
    });
}

// CLIENT QUERIES & MUTATIONS
export function useClients() {
    const supabase = createClient();

    return useQuery({
        queryKey: ['clients'],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('clients')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            return data as Client[];
        },
    });
}

export function useCreateClient() {
    const supabase = createClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (client: Partial<Client>) => {
            const { data, error } = await supabase
                .from('clients')
                .insert([client])
                .select()
                .single();

            if (error) throw error;
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['clients'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
        },
    });
}

export function useUpdateClient() {
    const supabase = createClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, ...client }: Partial<Client> & { id: number }) => {
            const { data, error } = await supabase
                .from('clients')
                .update(client)
                .eq('id', id)
                .select()
                .single();

            if (error) throw error;
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['clients'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
        },
    });
}

// TASKS QUERIES & MUTATIONS
export function useTasks() {
    const supabase = createClient();

    return useQuery({
        queryKey: ['tasks'],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('tasks')
                .select(`
          *,
          subtasks (*)
        `)
                .order('created_at', { ascending: false });

            if (error) throw error;
            return data as Task[];
        },
    });
}

export function useCreateTask() {
    const supabase = createClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (task: Partial<Task>) => {
            const { data, error } = await supabase
                .from('tasks')
                .insert([task])
                .select()
                .single();

            if (error) throw error;
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
        },
    });
}

export function useUpdateTask() {
    const supabase = createClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, ...task }: Partial<Task> & { id: number }) => {
            const { data, error } = await supabase
                .from('tasks')
                .update(task)
                .eq('id', id)
                .select()
                .single();

            if (error) throw error;
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
        },
    });
}

export function useDeleteTask() {
    const supabase = createClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id: number) => {
            const { error } = await supabase
                .from('tasks')
                .delete()
                .eq('id', id);

            if (error) throw error;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
        },
    });
}

// SUBTASKS MUTATIONS
export function useUpdateSubtask() {
    const supabase = createClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, ...subtask }: Partial<Subtask> & { id: number }) => {
            const { data, error } = await supabase
                .from('subtasks')
                .update(subtask)
                .eq('id', id)
                .select()
                .single();

            if (error) throw error;
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
        },
    });
}

export function useCreateSubtask() {
    const supabase = createClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (subtask: Partial<Subtask>) => {
            const { data, error } = await supabase
                .from('subtasks')
                .insert([subtask])
                .select()
                .single();

            if (error) throw error;
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
        },
    });
}

export function useDeleteSubtask() {
    const supabase = createClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id: number) => {
            const { error } = await supabase
                .from('subtasks')
                .delete()
                .eq('id', id);

            if (error) throw error;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
        },
    });
}

// OPPORTUNITIES QUERIES & MUTATIONS
export function useOpportunities() {
    const supabase = createClient();

    return useQuery({
        queryKey: ['opportunities'],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('opportunities')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            return data as Opportunity[];
        },
    });
}

export function useCreateOpportunity() {
    const supabase = createClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (opportunity: Partial<Opportunity>) => {
            const { data, error } = await supabase
                .from('opportunities')
                .insert([opportunity])
                .select()
                .single();

            if (error) throw error;
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['opportunities'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
        },
    });
}

export function useUpdateOpportunity() {
    const supabase = createClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, ...opportunity }: Partial<Opportunity> & { id: number }) => {
            const { data, error } = await supabase
                .from('opportunities')
                .update(opportunity)
                .eq('id', id)
                .select()
                .single();

            if (error) throw error;
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['opportunities'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
        },
    });
}

// PROFILES QUERIES & MUTATIONS
export function useProfiles() {
    const supabase = createClient();

    return useQuery({
        queryKey: ['profiles'],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            return data as Profile[];
        },
    });
}

export function useUpdateProfile() {
    const supabase = createClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ user_id, ...profile }: Partial<Profile> & { user_id: string }) => {
            const { data, error } = await supabase
                .from('profiles')
                .update(profile)
                .eq('user_id', user_id)
                .select()
                .single();

            if (error) throw error;
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['profiles'] });
        },
    });
}

// TRACKING QUERIES & MUTATIONS
// TRACKING QUERIES & MUTATIONS
export function useTrackingDefinitions() {
    const supabase = createClient();

    return useQuery({
        queryKey: ['tracking_definitions'],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('tracking_definitions')
                .select('*')
                .order('position', { ascending: true });

            if (error) throw error;
            return data as TrackingDefinition[];
        },
    });
}

export function useTrackingDaily(date?: string) {
    const supabase = createClient();
    const targetDate = date || new Date().toISOString().split('T')[0];

    return useQuery({
        queryKey: ['tracking_daily', targetDate],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('tracking_daily')
                .select('*')
                .eq('date', targetDate);

            if (error) throw error;
            return data as TrackingDaily[];
        },
    });
}

export function useUpdateDailyTracking() {
    const supabase = createClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ definition_id, date, count }: { definition_id: number; date: string; count: number }) => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error("No user");

            const { data, error } = await supabase
                .from('tracking_daily')
                .upsert({
                    agent_id: user.id,
                    date: date,
                    definition_id: definition_id,
                    count: count,
                    updated_at: new Date().toISOString()
                }, { onConflict: 'agent_id, date, definition_id' })
                .select()
                .single();

            if (error) throw error;
            return data;
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['tracking_daily', variables.date] });
        },
    });
}

export function useTrackingFunnelSnapshots() {
    const supabase = createClient();
    return useQuery({
        queryKey: ['tracking_funnel_snapshots'],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('tracking_funnel_snapshots')
                .select('*')
                .order('date', { ascending: false });
            if (error) throw error;
            return data as TrackingFunnelSnapshot[];
        }
    });
}

export function useSaveFunnelSnapshot() {
    const supabase = createClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (snapshots: Partial<TrackingFunnelSnapshot>[]) => {
            const { data, error } = await supabase
                .from('tracking_funnel_snapshots')
                .insert(snapshots)
                .select();
            if (error) throw error;
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tracking_funnel_snapshots'] });
        }
    });
}

// CONTENT QUERIES & MUTATIONS
export function useContentItems() {
    const supabase = createClient();

    return useQuery({
        queryKey: ['content_items'],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('content_items')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            return data as ContentItem[];
        },
    });
}

export function useCreateContentItem() {
    const supabase = createClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (content: Partial<ContentItem>) => {
            const { data, error } = await supabase
                .from('content_items')
                .insert([content])
                .select()
                .single();

            if (error) throw error;
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['content_items'] });
        },
    });
}

export function useUpdateContentItem() {
    const supabase = createClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, ...content }: Partial<ContentItem> & { id: number }) => {
            const { data, error } = await supabase
                .from('content_items')
                .update(content)
                .eq('id', id)
                .select()
                .single();

            if (error) throw error;
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['content_items'] });
        },
    });
}

// WHATSAPP QUERIES & MUTATIONS
export function useWhatsAppChats() {
    const supabase = createClient();

    return useQuery({
        queryKey: ['whatsapp_chats'],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('whatsapp_chats')
                .select('*')
                .order('last_message_at', { ascending: false });

            if (error) throw error;
            return data as WhatsAppChat[];
        },
    });
}

export function useWhatsAppMessages(chatId?: number) {
    const supabase = createClient();

    return useQuery({
        queryKey: ['whatsapp_messages', chatId],
        queryFn: async () => {
            if (!chatId) return [];
            const { data, error } = await supabase
                .from('whatsapp_messages')
                .select('*')
                .eq('chat_id', chatId)
                .order('created_at', { ascending: true });

            if (error) throw error;
            return data as WhatsAppMessage[];
        },
        enabled: !!chatId,
    });
}

export function useSendMessage() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ chatId, content }: { chatId: number; content: string }) => {
            const response = await fetch('/api/whatsapp/send', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ chatId, content }),
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Error sending message');
            }

            return response.json();
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['whatsapp_messages', variables.chatId] });
            queryClient.invalidateQueries({ queryKey: ['whatsapp_chats'] });
        },
    });
}
