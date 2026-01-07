
'use server';

export type YouTubeVideoResult = {
  videoIds?: string[];
  error?: string;
}

const getYouTubeVideos = async (searchQuery: string): Promise<YouTubeVideoResult> => {
  try {
    const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(searchQuery)}`;
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      },
    });

    if (!response.ok) {
      return { error: `Failed to fetch YouTube page. Status: ${response.status}` };
    }

    const html = await response.text();
    const videoIds = new Set<string>();

    // A robust regex to find data within script tags that contains 'ytInitialData'
    const scriptRegex = /var ytInitialData = (\{.+?\});<\/script>/;
    const scriptMatch = html.match(scriptRegex);

    if (scriptMatch && scriptMatch[1]) {
      const data = JSON.parse(scriptMatch[1]);
      const contents = data.contents?.twoColumnSearchResultsRenderer?.primaryContents?.sectionListRenderer?.contents;
      
      if (contents) {
        for (const content of contents) {
          if (content.itemSectionRenderer?.contents) {
            for (const item of content.itemSectionRenderer.contents) {
              if (item.videoRenderer && item.videoRenderer.videoId) {
                // This is a more reliable way to detect shorts.
                // Shorts videos often have a "reel" style thumbnail overlay.
                const isShort = item.videoRenderer.thumbnailOverlays?.some(
                  (o: any) => o.thumbnailOverlayTimeStatusRenderer?.style === 'SHORTS'
                );

                if (!isShort) {
                  videoIds.add(item.videoRenderer.videoId);
                }
              }
              if (videoIds.size >= 4) break;
            }
          }
          if (videoIds.size >= 4) break;
        }
      }
    }
    
    // Fallback to simple regex if the structured data parsing fails.
    if (videoIds.size === 0) {
        const videoIdRegex = /"videoId":"([a-zA-Z0-9_-]{11})"/g;
        let match;
        while ((match = videoIdRegex.exec(html)) !== null) {
          if (match[1].length === 11) {
            videoIds.add(match[1]);
          }
          if (videoIds.size >= 4) break;
        }
    }

    if (videoIds.size === 0) {
        return { videoIds: [] };
    }

    return { videoIds: Array.from(videoIds) };

  } catch (error) {
    console.error('Error scraping YouTube videos:', error);
    return { error: "Failed to scrape videos." };
  }
};

export default getYouTubeVideos;
