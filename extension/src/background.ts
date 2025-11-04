import type { AuthStatus } from '@hive-reader/shared';
import { getConfig } from './config';

// Check auth status periodically
chrome.runtime.onInstalled.addListener(() => {
  console.log('Hive Reader extension installed');
  checkAuthStatus();
});

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'CHECK_AUTH') {
    checkAuthStatus().then(sendResponse);
    return true; // Will respond asynchronously
  }

  if (request.type === 'SEND_TO_KINDLE') {
    sendToKindle(request.payload).then(sendResponse);
    return true;
  }
});

async function checkAuthStatus(): Promise<AuthStatus> {
  const config = getConfig();

  try {
    // Get auth token from cookies
    const cookies = await chrome.cookies.getAll({
      url: config.siteUrl,
      name: 'auth_token'
    });

    if (cookies.length === 0) {
      return { isAuthenticated: false };
    }

    const token = cookies[0].value;

    // Verify token with API
    const response = await fetch(`${config.apiUrl}/checkAuth`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (data.success && data.user) {
      return {
        isAuthenticated: true,
        user: data.user
      };
    }

    return { isAuthenticated: false };
  } catch (error) {
    console.error('Error checking auth:', error);
    return { isAuthenticated: false };
  }
}

async function sendToKindle(article: any): Promise<any> {
  const config = getConfig();

  try {
    // Get auth token
    const cookies = await chrome.cookies.getAll({
      url: config.siteUrl,
      name: 'auth_token'
    });

    if (cookies.length === 0) {
      return {
        success: false,
        message: 'Not authenticated. Please log in at ' + config.siteUrl
      };
    }

    const token = cookies[0].value;

    // Send to API
    const response = await fetch(`${config.apiUrl}/sendToKindle`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(article)
    });

    const data = await response.json();

    // Show notification
    if (data.success) {
      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icons/icon48.png',
        title: 'Sent to Kindle',
        message: `"${article.title}" has been sent to your Kindle!`
      });
    } else {
      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icons/icon48.png',
        title: 'Failed to Send',
        message: data.message || 'Failed to send article to Kindle'
      });
    }

    return data;
  } catch (error) {
    console.error('Error sending to Kindle:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
}
