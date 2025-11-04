import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { SendToKindleLocalRequest, SendToKindleLocalResponse } from '@hive-reader/shared';
import { generateEpub, sanitizeFilename } from '../utils/epub';
import * as fs from 'fs/promises';
import * as path from 'path';

export async function sendToKindleLocal(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  context.log('SendToKindleLocal function triggered');

  try {
    // Parse request body
    const body = await request.json() as SendToKindleLocalRequest;
    const { title, content, url, author } = body;

    if (!title || !content) {
      return {
        status: 400,
        jsonBody: {
          success: false,
          message: 'Title and content are required.'
        } as SendToKindleLocalResponse
      };
    }

    // Generate EPUB
    const epubBuffer = await generateEpub({
      title,
      author,
      content,
      url
    });

    // Save to local directory
    const outputDir = process.env.LOCAL_EPUB_OUTPUT_DIR || './output';
    await fs.mkdir(outputDir, { recursive: true });

    const filename = `${sanitizeFilename(title)}.epub`;
    const filePath = path.join(outputDir, filename);

    await fs.writeFile(filePath, epubBuffer);

    context.log(`Successfully saved EPUB to ${filePath}`);

    return {
      status: 200,
      jsonBody: {
        success: true,
        message: 'EPUB generated and saved successfully!',
        filePath: filePath
      } as SendToKindleLocalResponse
    };
  } catch (error) {
    context.error('Error in sendToKindleLocal:', error);
    return {
      status: 500,
      jsonBody: {
        success: false,
        message: `Failed to generate EPUB: ${error instanceof Error ? error.message : 'Unknown error'}`
      } as SendToKindleLocalResponse
    };
  }
}

app.http('sendToKindleLocal', {
  methods: ['POST'],
  authLevel: 'function', // Requires function key in Azure
  handler: sendToKindleLocal
});
