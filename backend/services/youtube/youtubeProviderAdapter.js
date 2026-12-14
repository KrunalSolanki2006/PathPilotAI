import { ApiError } from '../../utils/apiError.js';

/**
 * Provider-independent YouTube search & metadata adapter.
 * Prefers official YouTube Data API v3 when YOUTUBE_DATA_API_KEY is configured,
 * or falls back to SerpApi (engine=youtube / engine=youtube_video) when permitted
 * for experimentation via SERPAPI_KEY / YOUTUBE_PROVIDER_API_KEY.
 */
export const getActiveYouTubeProvider = () => {
  const configured = (process.env.YOUTUBE_PROVIDER || '').trim().toLowerCase();
  if (configured === 'youtube_data_v3' && process.env.YOUTUBE_DATA_API_KEY) {
    return 'youtube_data_v3';
  }
  if (configured === 'serpapi' && (process.env.YOUTUBE_PROVIDER_API_KEY || process.env.SERPAPI_KEY)) {
    return 'serpapi';
  }
  if (process.env.YOUTUBE_DATA_API_KEY) return 'youtube_data_v3';
  if (process.env.YOUTUBE_PROVIDER_API_KEY || process.env.SERPAPI_KEY) return 'serpapi';
  return 'none';
};

export const extractYouTubeVideoId = (url = '') => {
  const str = String(url || '').trim();
  const watchMatch = str.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
  if (watchMatch) return watchMatch[1];
  const shortMatch = str.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
  if (shortMatch) return shortMatch[1];
  const embedMatch = str.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/);
  if (embedMatch) return embedMatch[1];
  return '';
};

export const extractYouTubePlaylistId = (url = '') => {
  const match = String(url || '').match(/[?&]list=([a-zA-Z0-9_-]+)/);
  return match ? match[1] : '';
};

const parseSerpApiViews = (val) => {
  if (typeof val === 'number') return val;
  if (!val) return null;
  const cleaned = String(val).replace(/,/g, '').trim();
  const num = parseFloat(cleaned);
  if (Number.isNaN(num)) return null;
  if (/k/i.test(cleaned)) return Math.round(num * 1000);
  if (/m/i.test(cleaned)) return Math.round(num * 1000000);
  return Math.round(num);
};

const parseIsoDuration = (iso = '') => {
  const match = String(iso).match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return '';
  const h = Number(match[1] || 0);
  const m = Number(match[2] || 0);
  const s = Number(match[3] || 0);
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
};

export const searchVideosViaProvider = async (query, maxResults = 8) => {
  const provider = getActiveYouTubeProvider();
  if (provider === 'none') {
    throw new ApiError(
      503,
      'No YouTube discovery provider API key is configured. Set YOUTUBE_DATA_API_KEY or SERPAPI_KEY in backend environment variables.'
    );
  }

  if (provider === 'youtube_data_v3') {
    const params = new URLSearchParams({
      part: 'snippet',
      q: query,
      type: 'video,playlist',
      maxResults: String(Math.min(15, maxResults)),
      relevanceLanguage: 'en',
      safeSearch: 'strict',
      key: process.env.YOUTUBE_DATA_API_KEY,
    });
    const res = await fetch(`https://www.googleapis.com/youtube/v3/search?${params.toString()}`);
    if (!res.ok) {
      const errText = await res.text();
      throw new ApiError(res.status === 403 ? 429 : 502, `YouTube Data API error: ${errText.slice(0, 180)}`);
    }
    const json = await res.json();
    const candidates = (json.items || []).map((item) => {
      const isPlaylist = item.id?.kind === 'youtube#playlist';
      const videoId = isPlaylist ? item.id?.playlistId || '' : item.id?.videoId || '';
      const url = isPlaylist
        ? `https://www.youtube.com/playlist?list=${videoId}`
        : `https://www.youtube.com/watch?v=${videoId}`;
      return {
        provider: 'youtube_data_v3',
        resourceType: isPlaylist ? 'youtube_playlist' : 'youtube_video',
        videoId,
        title: item.snippet?.title || '',
        description: item.snippet?.description || '',
        url,
        channelName: item.snippet?.channelTitle || '',
        channelUrl: item.snippet?.channelId
          ? `https://www.youtube.com/channel/${item.snippet.channelId}`
          : '',
        thumbnailUrl:
          item.snippet?.thumbnails?.high?.url || item.snippet?.thumbnails?.medium?.url || '',
        duration: '',
        viewCount: null,
        publishedAt: item.snippet?.publishedAt ? new Date(item.snippet.publishedAt) : null,
      };
    });
    return { provider, candidates: candidates.filter((c) => c.videoId && c.title) };
  }

  // SerpApi adapter (engine=youtube)
  const apiKey = process.env.YOUTUBE_PROVIDER_API_KEY || process.env.SERPAPI_KEY;
  const params = new URLSearchParams({
    engine: 'youtube',
    search_query: query,
    gl: 'in',
    hl: 'en',
    api_key: apiKey,
  });
  const res = await fetch(`https://serpapi.com/search.json?${params.toString()}`);
  if (!res.ok) {
    const errText = await res.text();
    throw new ApiError(res.status === 429 ? 429 : 502, `SerpApi YouTube error: ${errText.slice(0, 180)}`);
  }
  const json = await res.json();
  if (json.error) {
    throw new ApiError(429, `SerpApi error: ${json.error}`);
  }

  const videoResults = (json.video_results || []).slice(0, maxResults).map((v) => {
    const url = v.link || '';
    const videoId = extractYouTubeVideoId(url);
    return {
      provider: 'serpapi',
      resourceType: 'youtube_video',
      videoId,
      title: v.title || '',
      description: v.description || '',
      url,
      channelName: v.channel?.name || '',
      channelUrl: v.channel?.link || '',
      thumbnailUrl: v.thumbnail?.static || v.thumbnail?.rich || '',
      duration: v.length || '',
      viewCount: parseSerpApiViews(v.views),
      publishedAt: null,
    };
  });

  const playlistResults = (json.playlist_results || []).slice(0, 2).map((p) => {
    const url = p.link || '';
    const playlistId = extractYouTubePlaylistId(url);
    return {
      provider: 'serpapi',
      resourceType: 'youtube_playlist',
      videoId: playlistId,
      title: p.title || '',
      description: p.video_count ? `${p.video_count} videos playlist` : 'Curated YouTube playlist',
      url,
      channelName: p.channel?.name || '',
      channelUrl: p.channel?.link || '',
      thumbnailUrl: p.thumbnail || '',
      duration: p.video_count ? `${p.video_count} videos` : '',
      viewCount: null,
      publishedAt: null,
    };
  });

  return {
    provider,
    candidates: [...videoResults, ...playlistResults].filter((c) => c.videoId && c.title && c.url),
  };
};

export const fetchVideoDetailsViaProvider = async (videoId) => {
  const provider = getActiveYouTubeProvider();
  if (provider === 'none') {
    throw new ApiError(503, 'No YouTube metadata provider API key is configured.');
  }

  if (provider === 'youtube_data_v3') {
    const params = new URLSearchParams({
      part: 'snippet,contentDetails,statistics',
      id: videoId,
      key: process.env.YOUTUBE_DATA_API_KEY,
    });
    const res = await fetch(`https://www.googleapis.com/youtube/v3/videos?${params.toString()}`);
    if (!res.ok) {
      throw new ApiError(502, 'Failed to fetch YouTube Data API v3 video details.');
    }
    const json = await res.json();
    const item = json.items?.[0];
    if (!item) return { available: false };
    return {
      available: true,
      provider: 'youtube_data_v3',
      videoId,
      title: item.snippet?.title || '',
      description: item.snippet?.description || '',
      channelName: item.snippet?.channelTitle || '',
      channelUrl: item.snippet?.channelId
        ? `https://www.youtube.com/channel/${item.snippet.channelId}`
        : '',
      thumbnailUrl: item.snippet?.thumbnails?.high?.url || '',
      duration: parseIsoDuration(item.contentDetails?.duration),
      viewCount: item.statistics?.viewCount ? Number(item.statistics.viewCount) : null,
      publishedAt: item.snippet?.publishedAt ? new Date(item.snippet.publishedAt) : null,
      videoChapters: [],
    };
  }

  // SerpApi engine=youtube_video
  const apiKey = process.env.YOUTUBE_PROVIDER_API_KEY || process.env.SERPAPI_KEY;
  const params = new URLSearchParams({
    engine: 'youtube_video',
    v: videoId,
    api_key: apiKey,
  });
  const res = await fetch(`https://serpapi.com/search.json?${params.toString()}`);
  if (!res.ok) {
    return { available: false, error: `HTTP ${res.status}` };
  }
  const json = await res.json();
  if (json.error || !json.title) {
    return { available: false, error: json.error || 'Video unavailable' };
  }

  const chapters = (json.chapters || []).map((ch) => ({
    time: ch.time || ch.start_seconds ? String(ch.time || `${ch.start_seconds}s`) : '',
    title: ch.title || '',
  }));

  return {
    available: true,
    provider: 'serpapi',
    videoId,
    title: json.title || '',
    description: json.description?.content || json.description || '',
    channelName: json.channel?.name || '',
    channelUrl: json.channel?.link || '',
    thumbnailUrl: json.thumbnail || '',
    duration: json.duration || '',
    viewCount: parseSerpApiViews(json.extracted_views || json.views),
    publishedAt: null,
    videoChapters: chapters,
  };
};
