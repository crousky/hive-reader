import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { AuthResponse, User } from '@hive-reader/shared';
import { generateToken, getUserFromRequest } from '../utils/auth';
import { getUserByGoogleId, createUser, getUserById } from '../utils/database';

// This will be called from the Astro site after Google OAuth
export async function authCallback(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  context.log('AuthCallback function triggered');

  try {
    const body = await request.json() as { googleId: string; email: string; name?: string };
    const { googleId, email, name } = body;

    if (!googleId || !email) {
      return {
        status: 400,
        jsonBody: {
          success: false,
          error: 'Google ID and email are required.'
        } as AuthResponse
      };
    }

    // Check if user exists
    let user = await getUserByGoogleId(googleId);

    if (!user) {
      // Create new user
      const now = new Date().toISOString();
      user = await createUser({
        email,
        googleId,
        createdAt: now,
        updatedAt: now
      });
      context.log(`Created new user: ${user.id}`);
    } else {
      context.log(`User already exists: ${user.id}`);
    }

    // Generate JWT token
    const token = generateToken(user);

    return {
      status: 200,
      jsonBody: {
        success: true,
        user,
        token
      }
    };
  } catch (error) {
    context.error('Error in authCallback:', error);
    return {
      status: 500,
      jsonBody: {
        success: false,
        error: `Authentication failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      } as AuthResponse
    };
  }
}

export async function checkAuth(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  context.log('CheckAuth function triggered');

  try {
    const userPayload = getUserFromRequest(request);

    if (!userPayload) {
      return {
        status: 200,
        jsonBody: {
          success: false,
          error: 'Not authenticated'
        } as AuthResponse
      };
    }

    // Get full user from database
    const user = await getUserById(userPayload.userId);

    if (!user) {
      return {
        status: 200,
        jsonBody: {
          success: false,
          error: 'User not found'
        } as AuthResponse
      };
    }

    return {
      status: 200,
      jsonBody: {
        success: true,
        user
      } as AuthResponse
    };
  } catch (error) {
    context.error('Error in checkAuth:', error);
    return {
      status: 500,
      jsonBody: {
        success: false,
        error: `Failed to check authentication: ${error instanceof Error ? error.message : 'Unknown error'}`
      } as AuthResponse
    };
  }
}

app.http('authCallback', {
  methods: ['POST'],
  authLevel: 'anonymous',
  handler: authCallback
});

app.http('checkAuth', {
  methods: ['GET'],
  authLevel: 'anonymous',
  handler: checkAuth
});
