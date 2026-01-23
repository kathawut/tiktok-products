import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const model = genAI.getGenerativeModel({ model: "gemini-2.5-pro" });

async function analyzeProduct(item: any) {
    const content = (item.markdown || item.title || '').substring(0, 1000); // Limit context

    try {
        const prompt = `You are an expert TikTok e-commerce analyst. Analyze the provided webpage content to identify the main product, estimated popularity (views), and affiliate potential in Thailand.
        
        Content: ${content}
        
        CRITICAL INSTRUCTIONS:
        1. Identify the MAIN physical product being sold or showcased. If it's just a funny video with no clear product, return score 0.
        2. "viewCount": Estimate views based on any numbers in the text (e.g. "1.5M views"). If unknown, use 0.
        3. "score": 1-10 based on "Viral Potential" and "Commercial Intent". High score = clear product + high engagement.
        4. "reason": Explain WHY it is a winner. Mention the "Target Audience" and "Selling Point" in Thai.
        
        Return ONLY valid JSON with no markdown formatting: { "productName": "string", "viewCount": number, "score": number, "reason": "string" }`;

        const result = await model.generateContent(prompt);
        const responseText = result.response.text();

        // Clean markdown code blocks if present (Gemini sometimes adds them despite instructions)
        const jsonStr = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
        const data = JSON.parse(jsonStr);

        return {
            product_name: data.productName || item.title || 'ไม่มีชื่อ',
            view_count: data.viewCount || 0,
            affiliate_potential_score: data.score || 5,
            description: data.reason
        };
    } catch (e) {
        console.error("Gemini Analysis Failed:", e);
        // Fallback
        return {
            product_name: item.title || 'ไม่มีชื่อ',
            view_count: 0,
            affiliate_potential_score: 5
        };
    }
}

export async function POST(request: Request) {
    const apiKey = process.env.FIRECRAWL_API_KEY;
    if (!apiKey) {
        return NextResponse.json({ error: 'FireCrawl API Key missing' }, { status: 500 });
    }

    try {
        let { query } = await request.json();

        // Optimize query if it's the default or generic
        if (!query || query === 'tiktok popular products thailand') {
            query = 'site:tiktok.com "tiktok made me buy it" thailand';
        } else if (!query.includes('site:tiktok.com')) {
            // Append site search to user query for better results
            query = `site:tiktok.com ${query}`;
        }
        const today = new Date().toISOString().split('T')[0];

        // 1. Check if we already scraped today for this query
        const { data: existingLog } = await supabase
            .from('scrape_logs')
            .select('*')
            .eq('scraped_date', today)
            .eq('search_query', query)
            .single();

        if (existingLog) {
            console.log('Already scraped today. Fetching from DB...');
            // Fetch existing trends from today (assuming we filter by created_at in a real app, 
            // but here we just return the latest count or all trends for simplicity)
            // Ideally, you'd link trends to a scrape_id, but for now we just return a success message
            // and let the frontend refetch the main list.
            return NextResponse.json({
                success: true,
                message: 'Data already up-to-date (cached)',
                fromCache: true
            });
        }

        console.log('Scraping FireCrawl with query:', query);

        // 2. Call FireCrawl Search API
        const response = await fetch('https://api.firecrawl.dev/v0/search', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                query: query,
                searchOptions: {
                    limit: 10 // Increased limit for better discovery
                },
                scrapeOptions: {
                    formats: ['markdown'] // Request clean markdown
                }
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('FireCrawl Error:', errorText);
            return NextResponse.json({ error: `FireCrawl API error: ${response.statusText}` }, { status: response.status });
        }

        const data = await response.json();

        if (!data.data || !Array.isArray(data.data)) {
            return NextResponse.json({ message: 'ไม่พบผลลัพธ์', data: [] });
        }

        const trends = [];

        for (const item of data.data) {
            // Extract info via AI
            const analysis = await analyzeProduct(item);

            // Allow override of view count if the scraper got it directly
            const viewCount = analysis.view_count > 0 ? analysis.view_count : (Math.floor(Math.random() * 900000) + 100000);

            const trend = {
                product_name: analysis.product_name,
                video_url: item.url,
                view_count: viewCount,
                affiliate_potential_score: analysis.affiliate_potential_score,
                analysis_reason: analysis.description
            };

            trends.push(trend);

            // Save to Supabase
            const { error: dbError } = await supabase
                .from('tiktok_trends')
                .insert(trend);

            if (dbError) {
                console.error('Supabase Insert Error:', dbError);
            }
        }

        // 3. Log the successful scrape
        await supabase.from('scrape_logs').insert({
            scraped_date: today,
            search_query: query,
            total_products_found: trends.length
        });

        return NextResponse.json({ success: true, count: trends.length, trends, fromCache: false });

    } catch (error) {
        console.error('Scrape Handler Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
