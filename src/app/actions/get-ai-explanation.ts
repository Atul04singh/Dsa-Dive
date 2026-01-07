
'use server';

export type AIExplanationResult = {
  explanation?: string;
  error?: string;
}

const getAIExplanation = async (searchQuery: string): Promise<AIExplanationResult> => {
  try {
    const url = `https://search.brave.com/ask?q=${encodeURIComponent(searchQuery)}`;
    
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });

    if (!response.ok) {
      return { error: `Failed to fetch AI explanation. Status: ${response.status}` };
    }

    const html = await response.text();
    
    // Updated regex to be more resilient to class name changes.
    // This looks for a div that is likely to contain the response content.
    const regex = /<div class="response-content.*?>([\s\S]*?)<\/div>/;
    const match = html.match(regex);
    
    if (match && match[1]) {
      // Basic cleanup of the HTML content
      let explanation = match[1]
        .replace(/<p>/g, '')
        .replace(/<\/p>/g, '\n')
        .replace(/<code>/g, '`')
        .replace(/<\/code>/g, '`')
        .replace(/<pre>[\s\S]*?<\/pre>/g, (codeBlock) => {
            const code = codeBlock.replace(/<pre><code.*?>/g, '').replace(/<\/code><\/pre>/g, '');
            return '\n```\n' + code.trim() + '\n```\n';
        })
        .replace(/<strong>/g, '**')
        .replace(/<\/strong>/g, '**')
        .replace(/<ul>/g, '')
        .replace(/<\/ul>/g, '')
        .replace(/<li>/g, '\n- ')
        .replace(/<\/li>/g, '')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&')
        .replace(/<[^>]+>/g, '') // Remove any remaining HTML tags
        .trim();

      return { explanation };
    }

    return { error: 'Could not find the AI explanation on the page.' };

  } catch (error) {
    console.error('Error scraping AI explanation:', error);
    return { error: "Failed to scrape AI explanation." };
  }
};

export default getAIExplanation;
