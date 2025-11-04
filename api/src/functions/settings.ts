import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { UpdateSettingsRequest, UpdateSettingsResponse } from '@hive-reader/shared';
import { getUserFromRequest } from '../utils/auth';
import { getUserById, updateUser } from '../utils/database';

export async function getSettings(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  context.log('GetSettings function triggered');

  try {
    const userPayload = getUserFromRequest(request);
    if (!userPayload) {
      return {
        status: 401,
        jsonBody: {
          success: false,
          message: 'Unauthorized'
        }
      };
    }

    const user = await getUserById(userPayload.userId);
    if (!user) {
      return {
        status: 404,
        jsonBody: {
          success: false,
          message: 'User not found'
        }
      };
    }

    return {
      status: 200,
      jsonBody: {
        success: true,
        settings: {
          kindleEmail: user.kindleEmail || ''
        }
      }
    };
  } catch (error) {
    context.error('Error in getSettings:', error);
    return {
      status: 500,
      jsonBody: {
        success: false,
        message: `Failed to get settings: ${error instanceof Error ? error.message : 'Unknown error'}`
      }
    };
  }
}

export async function updateSettings(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  context.log('UpdateSettings function triggered');

  try {
    const userPayload = getUserFromRequest(request);
    if (!userPayload) {
      return {
        status: 401,
        jsonBody: {
          success: false,
          message: 'Unauthorized'
        } as UpdateSettingsResponse
      };
    }

    const body = await request.json() as UpdateSettingsRequest;
    const { kindleEmail } = body;

    // Basic email validation
    if (!kindleEmail || !kindleEmail.includes('@')) {
      return {
        status: 400,
        jsonBody: {
          success: false,
          message: 'Valid Kindle email is required'
        } as UpdateSettingsResponse
      };
    }

    // Update user
    await updateUser(userPayload.userId, { kindleEmail });

    context.log(`Updated Kindle email for user ${userPayload.userId}`);

    return {
      status: 200,
      jsonBody: {
        success: true,
        message: 'Settings updated successfully'
      } as UpdateSettingsResponse
    };
  } catch (error) {
    context.error('Error in updateSettings:', error);
    return {
      status: 500,
      jsonBody: {
        success: false,
        message: `Failed to update settings: ${error instanceof Error ? error.message : 'Unknown error'}`
      } as UpdateSettingsResponse
    };
  }
}

app.http('getSettings', {
  methods: ['GET'],
  authLevel: 'anonymous',
  handler: getSettings
});

app.http('updateSettings', {
  methods: ['POST'],
  authLevel: 'anonymous',
  handler: updateSettings
});
