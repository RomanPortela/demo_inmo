import { NextResponse } from 'next/server';
import { waha } from '@/lib/whatsapp/waha';

export async function GET() {
    try {
        const state = await waha.getStatus('default');

        // If not connected, try to get QR
        let qr = null;
        if (state.state !== 'CONNECTED') {
            const qrData = await waha.getQr('default');
            qr = qrData?.qr;
        }

        return NextResponse.json({
            status: state.state, // CONNECTED, DISCONNECTED, etc.
            qr: qr,
            session: 'default'
        });
    } catch (error: any) {
        // If session doesn't exist, it might throw 404
        return NextResponse.json({ status: 'NOT_FOUND', error: error.message }, { status: 200 });
    }
}

export async function POST() {
    try {
        const result = await waha.startSession('default');
        return NextResponse.json(result);
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function DELETE() {
    try {
        const result = await waha.logout('default');
        return NextResponse.json(result);
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
