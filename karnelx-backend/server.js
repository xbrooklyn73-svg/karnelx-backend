const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
app.use(cors());
app.use(express.json());

// Google Search using free API (no key needed for basic search)
app.post('/api/search', async (req, res) => {
    const { query } = req.body;
    
    if (!query) {
        return res.json({ error: 'No query provided' });
    }
    
    try {
        // Using a free search API (DuckDuckGo via third-party)
        const response = await axios.get(`https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1`);
        
        const data = response.data;
        
        if (data.AbstractText) {
            return res.json({
                success: true,
                answer: data.AbstractText,
                source: data.AbstractURL || 'DuckDuckGo'
            });
        } else {
            // Fallback to Wikipedia
            const wikiResponse = await axios.get(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`);
            if (wikiResponse.data.extract) {
                return res.json({
                    success: true,
                    answer: wikiResponse.data.extract.substring(0, 500),
                    source: `https://en.wikipedia.org/wiki/${encodeURIComponent(query)}`
                });
            }
        }
        
        return res.json({
            success: false,
            error: 'No results found'
        });
        
    } catch (error) {
        console.error('Search error:', error.message);
        return res.json({
            success: false,
            error: 'Search failed. Please try again.'
        });
    }
});

// AI Chat endpoint (simple but works)
app.post('/api/chat', async (req, res) => {
    const { message } = req.body;
    
    // Simple math detection
    if (message.match(/[\d\+\-\*\/]/)) {
        try {
            const result = eval(message);
            return res.json({ response: `🧮 ${message} = ${result}` });
        } catch(e) {}
    }
    
    // Simple responses
    const lower = message.toLowerCase();
    if (lower.includes('hello') || lower.includes('hi')) {
        return res.json({ response: '👋 Hello! How can I help you today?' });
    }
    if (lower.includes('how are you')) {
        return res.json({ response: 'I\'m doing great! Ready to help you!' });
    }
    if (lower.includes('joke')) {
        return res.json({ response: '😂 Why do programmers prefer dark mode? Because light attracts bugs!' });
    }
    if (lower.includes('weather')) {
        return res.json({ response: '🌤️ Karnal: 24°C, Partly cloudy' });
    }
    if (lower.includes('quote')) {
        return res.json({ response: '💡 "The future belongs to those who believe in their dreams."' });
    }
    
    // Search Google for questions
    if (lower.includes('?') || lower.startsWith('what') || lower.startsWith('who') || lower.startsWith('when')) {
        try {
            const searchRes = await axios.get(`https://api.duckduckgo.com/?q=${encodeURIComponent(message)}&format=json&no_html=1`);
            if (searchRes.data.AbstractText) {
                return res.json({ response: `🌐 ${searchRes.data.AbstractText}\n\nSource: ${searchRes.data.AbstractURL || 'DuckDuckGo'}` });
            }
        } catch(e) {}
        return res.json({ response: `🔍 I searched for "${message}" but couldn't find a clear answer. Try rephrasing!` });
    }
    
    return res.json({ response: `🤔 I'm KARNEL X. Try asking me something like "What is AI?" or "Tell me a joke"` });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`✅ KARNEL X Backend running on port ${PORT}`);
});