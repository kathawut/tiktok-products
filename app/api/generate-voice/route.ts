import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    try {
        const { text } = await request.json();

        if (!text) {
            return NextResponse.json({ error: 'Text is required' }, { status: 400 });
        }

        console.log('Generating voice for:', text.substring(0, 20) + '...');

        // Using Google Translate TTS as a free, specialized workaround for demo purposes.
        // In production, use ElevenLabs or Google Cloud TTS.
        // Google TTS URL structure: https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&q=TEXT&tl=TH

        const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&q=${encodeURIComponent(text)}&tl=th`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error('Failed to fetch TTS audio');
        }

        const arrayBuffer = await response.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        const base64Audio = buffer.toString('base64');

        return NextResponse.json({
            success: true,
            audioBase64: base64Audio,
            // Return data URI for immediate playback
            audioDataUri: `data:audio/mpeg;base64,${base64Audio}`
        });

    } catch (error: any) {
        console.error('TTS Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
