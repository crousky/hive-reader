import Epub from 'epub-gen-memory';

export interface EpubOptions {
  title: string;
  author?: string;
  content: string;
  url?: string;
}

export async function generateEpub(options: EpubOptions): Promise<Buffer> {
  const { title, author, content, url } = options;

  const epubOptions = {
    title: title,
    author: author || 'Unknown Author',
    content: [
      {
        title: title,
        data: content,
        beforeToc: true
      }
    ],
    appendChapterTitles: false,
    customOpfTemplatePath: undefined,
    customNcxTocTemplatePath: undefined,
    customHtmlTocTemplatePath: undefined,
    ...(url && {
      description: `Article from ${url}`,
      source: url
    })
  };

  try {
    // epub-gen-memory returns a Buffer
    const epubBuffer = await new Epub(epubOptions, '/tmp/output.epub').genEpub();
    return epubBuffer;
  } catch (error) {
    console.error('Error generating EPUB:', error);
    throw new Error(`Failed to generate EPUB: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export function sanitizeFilename(filename: string): string {
  // Remove invalid filename characters
  return filename
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, '')
    .replace(/\s+/g, '_')
    .substring(0, 100); // Limit length
}
