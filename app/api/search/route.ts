import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    try {
        const { keyword } = await request.json();

        // Validate Input
        if (!keyword) {
            return NextResponse.json({ error: 'Keyword is required' }, { status: 400 });
        }

        const apiKey = process.env.FIRECRAWL_API_KEY;
        if (!apiKey) {
            return NextResponse.json({ error: 'FireCrawl API Key missing' }, { status: 500 });
        }

        // Search Pattern: Force search in tiktok.com and only video pages
        const searchQuery = `site:tiktok.com ${keyword} inurl:video`;

        console.log('Searching FireCrawl (v0):', searchQuery);

        // Call FireCrawl API (v0)
        const response = await fetch('https://api.firecrawl.dev/v0/search', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                query: searchQuery,
                searchOptions: {
                    limit: 10
                },
                pageOptions: {
                    fetchPageContent: false
                }
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('FireCrawl Error:', errorText);
            throw new Error(`FireCrawl API request failed: ${response.statusText} - ${errorText}`);
        }

        const data = await response.json();
        return NextResponse.json(data);

    } catch (error: any) {
        console.error('Search Route Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
