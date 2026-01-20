import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    try {
        const supabase = await createClient();
        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const { chatId, content, phone } = body;

        if (!content || (!chatId && !phone)) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // 1. Get Phone Number if only chatId provided
        let targetPhone = phone;
        let targetChatId = chatId;

        if (!targetPhone && targetChatId) {
            const { data: chat } = await supabase
                .from('whatsapp_chats')
                .select('contact_phone')
                .eq('id', targetChatId)
                .single();
            targetPhone = chat?.contact_phone;
        }

        if (!targetPhone) {
            return NextResponse.json({ error: 'Phone number not found' }, { status: 404 });
        }

        // 2. Send to Meta
        const metaToken = process.env.META_ACCESS_TOKEN;
        const phoneId = process.env.META_PHONE_NUMBER_ID;

        if (!metaToken || !phoneId) {
            // Fallback for demo: Just save to DB as if sent
            console.warn("Meta credentials missing. Simulating send.");
        } else {
            const response = await fetch(`https://graph.facebook.com/v17.0/${phoneId}/messages`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${metaToken}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    messaging_product: 'whatsapp',
                    to: targetPhone,
                    type: 'text',
                    text: { body: content },
                }),
            });

            const data = await response.json();
            if (!response.ok) {
                console.error("Meta API Error:", data);
                return NextResponse.json({ error: 'Meta API Error', details: data }, { status: 500 });
            }
        }

        // 3. Ensure Chat Exists (if new conversation)
        if (!targetChatId) {
            // Logic to create chat if not exists would go here, 
            // but typically generating from frontend passes existing ID or we find it.
            // For brevity, assuming ID exists or we just Insert message to a found ID.
            const { data: chat } = await supabase
                .from('whatsapp_chats')
                .select('id')
                .eq('contact_phone', targetPhone)
                .single();
            if (chat) targetChatId = chat.id;
        }

        // 4. Save to DB
        if (targetChatId) {
            const { data: message, error } = await supabase
                .from('whatsapp_messages')
                .insert([{
                    chat_id: targetChatId,
                    content: content,
                    sender: 'agent',
                    created_at: new Date().toISOString()
                }])
                .select()
                .single();

            if (error) throw error;

            // Update chat timestamp
            await supabase.from('whatsapp_chats').update({ last_message_at: new Date().toISOString() }).eq('id', targetChatId);

            return NextResponse.json({ success: true, message });
        } else {
            return NextResponse.json({ error: 'Chat ID could not be resolved' }, { status: 400 });
        }

    } catch (error) {
        console.error('Error sending message:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
