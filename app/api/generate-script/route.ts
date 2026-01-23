import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
// Use model that supports json response if possible, but standard text is fine for script
const model = genAI.getGenerativeModel({ model: "gemini-2.5-pro" });

export async function POST(request: Request) {
    try {
        const { product, curateResult } = await request.json();

        if (!product || !curateResult) {
            return NextResponse.json({ error: 'Product and Curate data required' }, { status: 400 });
        }

        console.log('Generating script for:', product.title);

        const prompt = `You are a TikTok Video Director. Write a highly engaging 15-30 second video script for this product.

        Product: "${product.title}"
        Selling Point (Reason): "${curateResult.ai_analysis.reason}"
        Hook: "${curateResult.ai_analysis.hook}"
        
        Structure the script in JSON format exactly like this:
        {
            "scenes": [
                {
                    "duration": 3,
                    "visual": "Description of what is seen (e.g. Close up of the cup sweating)",
                    "audio": "Voiceover text in Thai (e.g. เบื่อไหม? วางแก้วทีไรเปียกโต๊ะทุกที)"
                }
            ]
        }

        Make it snappy, fun, and use Thai voiceover text that sounds natural and colloquial.`;

        let scriptData;
        try {
            const result = await model.generateContent(prompt);
            const responseText = result.response.text();
            const jsonStr = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
            scriptData = JSON.parse(jsonStr);
        } catch (genError) {
            console.error('Gemini Script Gen Error:', genError);
            // Fallback Script
            scriptData = {
                scenes: [
                    { duration: 5, visual: "Show product product clearly", audio: curateResult.ai_analysis.hook },
                    { duration: 10, visual: "Show product features", audio: curateResult.ai_analysis.reason },
                    { duration: 5, visual: "Call to Action", audio: "รีบไปกดตะกร้าเลย ก่อนของหมด!" }
                ]
            };
        }

        return NextResponse.json({ success: true, script: scriptData });

    } catch (error: any) {
        console.error('Script Generation Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
