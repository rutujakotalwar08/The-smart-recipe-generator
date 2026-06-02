const express = require('express');
const router = express.Router();
const axios = require('axios');

// Search YouTube for cooking videos related to a recipe
router.get('/search', async (req, res) => {
    const { query, maxResults = 6 } = req.query;
    
    if (!query) {
        return res.status(400).json({ success: false, message: 'Query parameter required' });
    }
    
    try {
        const response = await axios.get('https://www.googleapis.com/youtube/v3/search', {
            params: {
                part: 'snippet',
                q: `${query} recipe cooking tutorial`,
                maxResults: maxResults,
                type: 'video',
                key: process.env.YOUTUBE_API_KEY,
                videoDuration: 'medium',
                relevanceLanguage: 'en'
            }
        });
        
        const videos = response.data.items.map(item => ({
            id: item.id.videoId,
            title: item.snippet.title,
            description: item.snippet.description,
            thumbnail: item.snippet.thumbnails.medium.url,
            channelTitle: item.snippet.channelTitle,
            publishedAt: item.snippet.publishedAt,
            url: `https://www.youtube.com/watch?v=${item.id.videoId}`,
            embedUrl: `https://www.youtube.com/embed/${item.id.videoId}`
        }));
        
        res.json({ success: true, videos });
    } catch (error) {
        console.error('YouTube API Error:', error.response?.data || error.message);
        res.status(500).json({ success: false, message: 'Error fetching videos' });
    }
});

// Get video details by ID (costs 1 unit)
router.get('/video/:id', async (req, res) => {
    const { id } = req.params;
    
    try {
        const response = await axios.get('https://www.googleapis.com/youtube/v3/videos', {
            params: {
                part: 'snippet,contentDetails,statistics',
                id: id,
                key: process.env.YOUTUBE_API_KEY
            }
        });
        
        if (response.data.items.length === 0) {
            return res.status(404).json({ success: false, message: 'Video not found' });
        }
        
        const video = response.data.items[0];
        res.json({
            success: true,
            video: {
                id: video.id,
                title: video.snippet.title,
                description: video.snippet.description,
                duration: video.contentDetails.duration,
                views: video.statistics.viewCount,
                likes: video.statistics.likeCount,
                url: `https://www.youtube.com/watch?v=${video.id}`,
                embedUrl: `https://www.youtube.com/embed/${video.id}`
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching video details' });
    }
});

module.exports = router;