import { NextResponse } from 'next/server';
import { waha } from '@/lib/whatsapp/waha';
import { createClient } from '@supabase/supabase-js';

export async function POST(req: Request) {
    try {
        const { chatId, content, conversationId } = await req.json();

        if (!chatId || !content) {
            return NextResponse.json({ error: 'Missing chatId or content' }, { status: 400 });
        }

        // 1. Send via WAHA
        const cleanPhone = chatId.replace(/\D/g, '');
        const result = await waha.sendMessage('default', cleanPhone, content);

        // 2. Persist in DB
        const supabase = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
        );

        if (conversationId) {
            await supabase.from('whatsapp_messages').insert({
                conversation_id: conversationId,
                direction: 'outgoing',
                content: content,
                message_type: 'text',
                waha_message_id: result.id
            });

            await supabase.from('whatsapp_conversations').update({
                last_message_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            }).eq('id', conversationId);
        }

        return NextResponse.json(result);
    } catch (error: any) {
        console.error('WAHA Send Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
