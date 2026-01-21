const WAHA_URL = process.env.WAHA_URL || 'http://localhost:3000';
const WAHA_API_KEY = process.env.WAHA_API_KEY || '';

export class WahaService {
    private baseUrl: string;
    private apiKey: string;

    constructor() {
        this.baseUrl = WAHA_URL;
        this.apiKey = WAHA_API_KEY;
    }

    private getHeaders(additionalHeaders: Record<string, string> = {}): Record<string, string> {
        const headers: Record<string, string> = { ...additionalHeaders };

        // Only add API key header if configured
        if (this.apiKey) {
            headers['X-Api-Key'] = this.apiKey;
        }

        return headers;
    }

    async getSessions() {
        const response = await fetch(`${this.baseUrl}/api/sessions`, {
            headers: this.getHeaders(),
        });
        return response.json();
    }

    async startSession(name: string = 'default') {
        const response = await fetch(`${this.baseUrl}/api/sessions`, {
            method: 'POST',
            headers: this.getHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify({ name, config: { proxy: null } }),
        });
        return response.json();
    }

    async getStatus(name: string = 'default') {
        const response = await fetch(`${this.baseUrl}/api/${name}/auth/state`, {
            headers: this.getHeaders(),
        });
        return response.json();
    }

    async getQr(name: string = 'default') {
        const response = await fetch(`${this.baseUrl}/api/${name}/auth/qr?format=raw`, {
            headers: this.getHeaders(),
        });
        if (response.ok) {
            const data = await response.json();
            return { qr: data.value || data.qr || data }; // Handle different potential response formats
        }
        return null;
    }

    async sendMessage(name: string, to: string, text: string) {
        const response = await fetch(`${this.baseUrl}/api/sendText`, {
            method: 'POST',
            headers: this.getHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify({ chatId: `${to}@c.us`, text, session: name }),
        });
        return response.json();
    }

    async logout(name: string = 'default') {
        const response = await fetch(`${this.baseUrl}/api/sessions/${name}/logout`, {
            method: 'POST',
            headers: this.getHeaders(),
        });
        return response.json();
    }
}

export const waha = new WahaService();


