import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { event, payload, session } = body;

        const supabase = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
        );

        console.log(`WAHA Webhook [${event}]:`, JSON.stringify(payload, null, 2));

        if (event === 'message') {
            const isFromMe = payload.fromMe;
            const from = payload.from; // e.g. "123456789@c.us"
            const bodyText = payload.body;
            const phone = from.split('@')[0];

            if (!isFromMe && bodyText) {
                // 1. Find or create conversation
                let { data: conv, error: convError } = await supabase
                    .from('whatsapp_conversations')
                    .select('*')
                    .eq('phone_number', phone)
                    .single();

                if (!conv) {
                    // Try to link to a lead
                    const { data: lead } = await supabase
                        .from('leads')
                        .select('id')
                        .or(`owner_phone.ilike.%${phone}%,property_phone.ilike.%${phone}%`)
                        .limit(1)
                        .single();

                    const { data: newConv, error: createError } = await supabase
                        .from('whatsapp_conversations')
                        .insert({
                            phone_number: phone,
                            lead_id: lead?.id || null,
                            last_message_at: new Date().toISOString()
                        })
                        .select()
                        .single();

                    if (createError) throw createError;
                    conv = newConv;
                } else {
                    // Update last_message_at
                    await supabase
                        .from('whatsapp_conversations')
                        .update({
                            last_message_at: new Date().toISOString(),
                            updated_at: new Date().toISOString()
                        })
                        .eq('id', conv.id);
                }

                // 2. Save incoming message
                const { error: msgError } = await supabase
                    .from('whatsapp_messages')
                    .insert({
                        conversation_id: conv.id,
                        direction: 'incoming',
                        content: bodyText,
                        message_type: 'text',
                        waha_message_id: payload.id,
                        timestamp: new Date(payload.timestamp * 1000).toISOString()
                    });

                if (msgError) console.error('Error saving incoming message:', msgError);
            }
        }

        return NextResponse.json({ status: 'ok' });
    } catch (error: any) {
        console.error('Webhook Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
