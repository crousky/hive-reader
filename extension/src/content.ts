import { Readability } from '@mozilla/readability';
import type { ArticleContent, ExtractContentResponse } from '@hive-reader/shared';

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'EXTRACT_CONTENT') {
    extractArticleContent().then(sendResponse);
    return true; // Will respond asynchronously
  }
});

async function extractArticleContent(): Promise<ExtractContentResponse> {
  try {
    // Clone the document to avoid modifying the page
    const documentClone = document.cloneNode(true) as Document;

    // Use Readability to extract the article
    const reader = new Readability(documentClone);
    const article = reader.parse();

    if (!article) {
      return {
        success: false,
        error: 'Could not extract article content from this page'
      };
    }

    const articleContent: ArticleContent = {
      title: article.title || document.title,
      content: article.content,
      url: window.location.href,
      author: article.byline || undefined,
      excerpt: article.excerpt || undefined,
      siteName: article.siteName || undefined
    };

    return {
      success: true,
      article: articleContent
    };
  } catch (error) {
    console.error('Error extracting content:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
}
