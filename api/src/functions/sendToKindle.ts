import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { SendToKindleRequest, SendToKindleResponse } from '@hive-reader/shared';
import { getUserFromRequest } from '../utils/auth';
import { getUserById } from '../utils/database';
import { generateEpub, sanitizeFilename } from '../utils/epub';
import { sendEmailWithAttachment } from '../utils/email';

export async function sendToKindle(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  context.log('SendToKindle function triggered');

  try {
    // Verify authentication
    const userPayload = getUserFromRequest(request);
    if (!userPayload) {
      return {
        status: 401,
        jsonBody: {
          success: false,
          message: 'Unauthorized. Please log in.'
        } as SendToKindleResponse
      };
    }

    // Get user from database
    const user = await getUserById(userPayload.userId);
    if (!user) {
      return {
        status: 404,
        jsonBody: {
          success: false,
          message: 'User not found.'
        } as SendToKindleResponse
      };
    }

    // Check if user has Kindle email configured
    if (!user.kindleEmail) {
      return {
        status: 400,
        jsonBody: {
          success: false,
          message: 'Kindle email not configured. Please set your Kindle email in settings.'
        } as SendToKindleResponse
      };
    }

    // Parse request body
    const body = await request.json() as SendToKindleRequest;
    const { title, content, url, author } = body;

    if (!title || !content) {
      return {
        status: 400,
        jsonBody: {
          success: false,
          message: 'Title and content are required.'
        } as SendToKindleResponse
      };
    }

    // Generate EPUB
    const epubBuffer = await generateEpub({
      title,
      author,
      content,
      url
    });

    // Send email with EPUB attachment
    const filename = `${sanitizeFilename(title)}.epub`;
    await sendEmailWithAttachment({
      to: user.kindleEmail,
      subject: title,
      text: `Article sent from Hive Reader: ${url || 'N/A'}`,
      attachment: epubBuffer,
      filename
    });

    context.log(`Successfully sent article to ${user.kindleEmail}`);

    return {
      status: 200,
      jsonBody: {
        success: true,
        message: 'Article sent to Kindle successfully!'
      } as SendToKindleResponse
    };
  } catch (error) {
    context.error('Error in sendToKindle:', error);
    return {
      status: 500,
      jsonBody: {
        success: false,
        message: `Failed to send article: ${error instanceof Error ? error.message : 'Unknown error'}`
      } as SendToKindleResponse
    };
  }
}

app.http('sendToKindle', {
  methods: ['POST'],
  authLevel: 'anonymous',
  handler: sendToKindle
});
