const express = require('express');
const axios = require('axios');
const router = express.Router();

// Base URL for AI APIs
const AI_BASE_URL = 'https://apis.prexzyvilla.site/ai';

// --- AI Endpoints ---

// 1. GPT-5 Clone
router.get('/ai/gpt-5', async (req, res) => {
    try {
        const { text } = req.query;
        if (!text) {
            return res.status(400).json({ error: 'Missing "text" query parameter' });
        }

        const response = await axios.get(`${AI_BASE_URL}/gpt-5`, {
            params: { text }
        });

        res.json(response.data);
    } catch (error) {
        console.error('Error fetching GPT-5 API:', error.message);
        res.status(500).json({ error: 'Failed to fetch from upstream AI service' });
    }
});

// 2. Imagen AI Clone (Gemmy)
router.get('/ai/gemimage', async (req, res) => {
    try {
        const { prompt, aspect_ratio } = req.query;
        if (!prompt) {
            return res.status(400).json({ error: 'Missing "prompt" query parameter' });
        }

        // Forward the request
        const url = `${AI_BASE_URL}/gemimage?prompt=${encodeURIComponent(prompt)}&aspect_ratio=${encodeURIComponent(aspect_ratio || '1:1')}`;
        
        // Since it might return an image buffer directly, we handle standard JSON or buffer
        const response = await axios.get(url, { responseType: 'arraybuffer' });
        
        // Check content type to see if it's an image or json error
        const contentType = response.headers['content-type'];
        res.set('Content-Type', contentType);
        res.send(response.data);

    } catch (error) {
        console.error('Error fetching Imagen API:', error.message);
        res.status(500).json({ error: 'Failed to fetch from upstream AI service' });
    }
});


// --- Media Downloader Endpoints (Wrappers) ---

// 3. YouTube Downloader
router.get('/dl/youtube', async (req, res) => {
    try {
        const { url } = req.query;
        if (!url) {
            return res.status(400).json({ error: 'Missing "url" query parameter' });
        }

        // Example using a public API for demonstration purposes. 
        // In a real production app, you might use yt-dlp via child_process or a premium API.
        const response = await axios.get(`https://dark-yasiya-api-new.vercel.app/download/ytmp4?url=${encodeURIComponent(url)}`);
        
        if (response.data && response.data.status) {
            res.json(response.data.result);
        } else {
            res.status(500).json({ error: 'Failed to extract video' });
        }

    } catch (error) {
        console.error('Error fetching YouTube:', error.message);
        res.status(500).json({ error: 'Downloader service is currently unavailable' });
    }
});

// 4. Instagram Downloader
router.get('/dl/instagram', async (req, res) => {
    try {
        const { url } = req.query;
        if (!url) {
            return res.status(400).json({ error: 'Missing "url" query parameter' });
        }

        // Example using a public API for demonstration
        const response = await axios.get(`https://dark-yasiya-api-new.vercel.app/download/ig?url=${encodeURIComponent(url)}`);
        
        if (response.data && response.data.status) {
            res.json(response.data.result);
        } else {
            res.status(500).json({ error: 'Failed to extract instagram media' });
        }

    } catch (error) {
        console.error('Error fetching Instagram:', error.message);
        res.status(500).json({ error: 'Downloader service is currently unavailable' });
    }
});

// --- New Downloaders ---

// 5. TikTok Downloader
router.get('/dl/tiktok', async (req, res) => {
    try {
        const { url } = req.query;
        if (!url) return res.status(400).json({ error: 'Missing "url" query parameter' });

        const response = await axios.get(`https://dark-yasiya-api-new.vercel.app/download/tiktok?url=${encodeURIComponent(url)}`);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'TikTok downloader service is currently unavailable' });
    }
});

// 6. Facebook Downloader
router.get('/dl/facebook', async (req, res) => {
    try {
        const { url } = req.query;
        if (!url) return res.status(400).json({ error: 'Missing "url" query parameter' });

        const response = await axios.get(`https://dark-yasiya-api-new.vercel.app/download/fbdl?url=${encodeURIComponent(url)}`);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Facebook downloader service is currently unavailable' });
    }
});

// 7. Pinterest Downloader
router.get('/dl/pinterest', async (req, res) => {
    try {
        const { url } = req.query;
        if (!url) return res.status(400).json({ error: 'Missing "url" query parameter' });

        const response = await axios.get(`https://dark-yasiya-api-new.vercel.app/download/pinterest?url=${encodeURIComponent(url)}`);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Pinterest downloader service is currently unavailable' });
    }
});

// 8. Universal Downloader (AllDL or Terabox)
router.get('/dl/universal', async (req, res) => {
    try {
        const { url } = req.query;
        if (!url) return res.status(400).json({ error: 'Missing "url" query parameter' });

        const response = await axios.get(`https://dark-yasiya-api-new.vercel.app/download/alldl?url=${encodeURIComponent(url)}`);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Universal downloader service is currently unavailable' });
    }
});

// --- Search Endpoints ---

// 9. YouTube Search
router.get('/search/youtube', async (req, res) => {
    try {
        const { q } = req.query;
        if (!q) return res.status(400).json({ error: 'Missing "q" query parameter' });

        const response = await axios.get(`https://dark-yasiya-api-new.vercel.app/search/yt?text=${encodeURIComponent(q)}`);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'YouTube search service is currently unavailable' });
    }
});

// 10. Pinterest Search
router.get('/search/pinterest', async (req, res) => {
    try {
        const { q } = req.query;
        if (!q) return res.status(400).json({ error: 'Missing "q" query parameter' });

        const response = await axios.get(`https://dark-yasiya-api-new.vercel.app/search/pinterest?text=${encodeURIComponent(q)}`);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Pinterest search service is currently unavailable' });
    }
});

// --- Service Keeper Endpoints ---

// 11. Add/Update Job
router.get('/service/add', async (req, res) => {
    try {
        const { url, interval } = req.query;
        if (!url) return res.status(400).json({ error: 'Missing "url" query parameter' });

        const looptime = interval || 5;
        const response = await axios.get(`https://service-keeper-1.onrender.com/api/add?url=${encodeURIComponent(url)}&interval=${encodeURIComponent(looptime)}`);
        
        res.json(response.data);
    } catch (error) {
        console.error('Error fetching Service Keeper Add API:', error.message);
        res.status(500).json({ error: 'Service Keeper Add API is currently unavailable' });
    }
});

// 12. Delete Job
router.get('/service/delete', async (req, res) => {
    try {
        const { url } = req.query;
        if (!url) return res.status(400).json({ error: 'Missing "url" query parameter' });

        const response = await axios.get(`https://service-keeper-1.onrender.com/api/delete?url=${encodeURIComponent(url)}`);
        
        res.json(response.data);
    } catch (error) {
        console.error('Error fetching Service Keeper Delete API:', error.message);
        res.status(500).json({ error: 'Service Keeper Delete API is currently unavailable' });
    }
});

// --- Additional AI & Tools ---

// 13. Blackbox AI
router.get('/ai/blackbox', async (req, res) => {
    try {
        const { text } = req.query;
        if (!text) return res.status(400).json({ error: 'Missing "text" query parameter' });

        const response = await axios.get(`${AI_BASE_URL}/blackbox?text=${encodeURIComponent(text)}`);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Blackbox AI service is currently unavailable' });
    }
});

// 14. Google Search
router.get('/search/google', async (req, res) => {
    try {
        const { q } = req.query;
        if (!q) return res.status(400).json({ error: 'Missing "q" query parameter' });

        const response = await axios.get(`https://dark-yasiya-api-new.vercel.app/search/google?text=${encodeURIComponent(q)}`);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Google search service is currently unavailable' });
    }
});

// 15. Twitter (X) Downloader
router.get('/dl/twitter', async (req, res) => {
    try {
        const { url } = req.query;
        if (!url) return res.status(400).json({ error: 'Missing "url" query parameter' });

        const response = await axios.get(`https://dark-yasiya-api-new.vercel.app/download/twitter?url=${encodeURIComponent(url)}`);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Twitter downloader service is currently unavailable' });
    }
});

// 16. Spotify Downloader
router.get('/dl/spotify', async (req, res) => {
    try {
        const { url } = req.query;
        if (!url) return res.status(400).json({ error: 'Missing "url" query parameter' });

        const response = await axios.get(`https://dark-yasiya-api-new.vercel.app/download/spotify?url=${encodeURIComponent(url)}`);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Spotify downloader service is currently unavailable' });
    }
});

// 17. Spotify Search
router.get('/search/spotify', async (req, res) => {
    try {
        const { q } = req.query;
        if (!q) return res.status(400).json({ error: 'Missing "q" query parameter' });

        const response = await axios.get(`https://dark-yasiya-api-new.vercel.app/search/spotify?text=${encodeURIComponent(q)}`);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Spotify search service is currently unavailable' });
    }
});

// 18. Mediafire Downloader
router.get('/dl/mediafire', async (req, res) => {
    try {
        const { url } = req.query;
        if (!url) return res.status(400).json({ error: 'Missing "url" query parameter' });

        const response = await axios.get(`https://dark-yasiya-api-new.vercel.app/download/mediafire?url=${encodeURIComponent(url)}`);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Mediafire downloader service is currently unavailable' });
    }
});

// 19. Google Drive Downloader
router.get('/dl/gdrive', async (req, res) => {
    try {
        const { url } = req.query;
        if (!url) return res.status(400).json({ error: 'Missing "url" query parameter' });

        const response = await axios.get(`https://dark-yasiya-api-new.vercel.app/download/gdrive?url=${encodeURIComponent(url)}`);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Google Drive downloader service is currently unavailable' });
    }
});

// 20. URL Shortener (Is.gd)
router.get('/tools/shorturl', async (req, res) => {
    try {
        const { url } = req.query;
        if (!url) return res.status(400).json({ error: 'Missing "url" query parameter' });

        const response = await axios.get(`https://is.gd/create.php?format=json&url=${encodeURIComponent(url)}`);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'URL shortener service is currently unavailable' });
    }
});

// 21. Translate Tool
router.get('/tools/translate', async (req, res) => {
    try {
        const { text, to } = req.query;
        if (!text) return res.status(400).json({ error: 'Missing "text" query parameter' });
        
        const targetLang = to || 'en';
        const response = await axios.get(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`);
        
        if (response.data && response.data[0] && response.data[0][0]) {
            res.json({ status: true, translated: response.data[0][0][0] });
        } else {
            res.status(500).json({ error: 'Failed to translate' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Translate service is currently unavailable' });
    }
});

// 22. Random Joke
router.get('/tools/joke', async (req, res) => {
    try {
        const response = await axios.get('https://v2.jokeapi.dev/joke/Any?safe-mode');
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Joke service is currently unavailable' });
    }
});

// 23. Random Fact
router.get('/tools/fact', async (req, res) => {
    try {
        const response = await axios.get('https://uselessfacts.jsph.pl/api/v2/facts/random');
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Fact service is currently unavailable' });
    }
});

// 24. World Time API
router.get('/tools/time', async (req, res) => {
    try {
        const area = req.query.area || 'Europe';
        const location = req.query.location || 'London';
        
        const response = await axios.get(`http://worldtimeapi.org/api/timezone/${encodeURIComponent(area)}/${encodeURIComponent(location)}`);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Time service is currently unavailable. Example valid query: ?area=America&location=New_York' });
    }
});

// 25. Crypto Prices (CoinGecko)
router.get('/tools/crypto', async (req, res) => {
    try {
        const coin = req.query.coin || 'bitcoin,ethereum';
        const currency = req.query.currency || 'usd';

        const response = await axios.get(`https://api.coingecko.com/api/v3/simple/price?ids=${encodeURIComponent(coin)}&vs_currencies=${encodeURIComponent(currency)}`);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Crypto pricing service is currently unavailable' });
    }
});

// 26. Weather Information
router.get('/tools/weather', async (req, res) => {
    try {
        const city = req.query.city;
        if (!city) return res.status(400).json({ error: 'Missing "city" query parameter' });

        const response = await axios.get(`https://wttr.in/${encodeURIComponent(city)}?format=j1`);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Weather service is currently unavailable' });
    }
});

// 27. GitHub User Info
router.get('/tools/github', async (req, res) => {
    try {
        const username = req.query.username;
        if (!username) return res.status(400).json({ error: 'Missing "username" query parameter' });

        const response = await axios.get(`https://api.github.com/users/${encodeURIComponent(username)}`);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'GitHub info service is currently unavailable or user not found' });
    }
});

// 28. IP Address Lookup
router.get('/tools/ip', async (req, res) => {
    try {
        const ip = req.query.ip || ''; // Empty defaults to the caller's IP on the testing server
        
        const response = await axios.get(`http://ip-api.com/json/${encodeURIComponent(ip)}`);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'IP Lookup service is currently unavailable' });
    }
});

module.exports = router;
