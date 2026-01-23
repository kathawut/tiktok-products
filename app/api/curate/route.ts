import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const model = genAI.getGenerativeModel({ model: "gemini-2.5-pro" });

export async function POST(request: Request) {
    try {
        const { product } = await request.json();

        if (!product || !product.url) {
            return NextResponse.json({ error: 'Product data is required' }, { status: 400 });
        }

        console.log('Curating product:', product.title);

        // 1. AI Analysis
        // We can use the description or fetch content if needed. 
        // Since Phase 1 provided description, we use that for speed.
        const prompt = `You are a strict TikTok Product Curator. Analyze this product for affiliate marketing potential.
    
    Product: "${product.title}"
    Description: "${product.description || 'No description'}"
    URL: "${product.url}"

    Assess:
    1. Viral Potential (Is it visually interesting?)
    2. Problem Solving (Does it solve a pain point?)
    3. Profitability (Likely margin/commission)

    Output JSON ONLY:
    {
      "score": number (0-100),
      "reason": "Short explanation in Thai why it's good or bad",
      "hook": "A catchy video hook in Thai (e.g. 'หยุดดูถ้าไม่อยากพลาด...')"
    }`;

        let analysis;
        try {
            const result = await model.generateContent(prompt);
            const responseText = result.response.text();
            const jsonStr = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
            analysis = JSON.parse(jsonStr);
        } catch (aiError) {
            console.error('Gemini AI Error:', aiError);
            // Fallback mock analysis
            analysis = {
                score: 75,
                reason: "AI analysis unavailable (Fallback). Product appears to have potential.",
                hook: "Check this out!"
            };
        }

        // 2. Save to Supabase
        // Note: 'products' table must exist (see phase2_schema.sql)
        const { data, error } = await supabase
            .from('products')
            .upsert({
                video_url: product.url,
                title: product.title,
                description: product.description,
                keyword: 'manual_search', // or pass from frontend
                ai_score: analysis.score,
                ai_analysis: analysis,
                status: 'analyzed'
            }, { onConflict: 'video_url' })
            .select()
            .single();

        if (error) {
            console.error('Supabase Error:', error);
            throw new Error(error.message);
        }

        return NextResponse.json({ success: true, product: data });

    } catch (error: any) {
        console.error('Curate Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
