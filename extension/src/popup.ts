import { getConfig } from './config';
import type { ArticleContent, AuthStatus } from '@hive-reader/shared';

const config = getConfig();

let currentArticle: ArticleContent | null = null;

// DOM elements
const loading = document.getElementById('loading')!;
const notAuthenticated = document.getElementById('not-authenticated')!;
const noKindleEmail = document.getElementById('no-kindle-email')!;
const articleForm = document.getElementById('article-form')!;
const errorDiv = document.getElementById('error')!;
const errorMessage = document.getElementById('error-message')!;

const loginBtn = document.getElementById('login-btn')!;
const settingsBtn = document.getElementById('settings-btn')!;
const sendBtn = document.getElementById('send-btn')! as HTMLButtonElement;

const titleInput = document.getElementById('article-title')! as HTMLInputElement;
const authorInput = document.getElementById('article-author')! as HTMLInputElement;
const urlDisplay = document.getElementById('article-url')!;
const statusMessage = document.getElementById('status-message')!;

// Initialize popup
async function init() {
  try {
    // Check authentication
    const authStatus: AuthStatus = await chrome.runtime.sendMessage({ type: 'CHECK_AUTH' });

    if (!authStatus.isAuthenticated) {
      showSection('not-authenticated');
      return;
    }

    // Check if user has Kindle email configured
    if (!authStatus.user?.kindleEmail) {
      showSection('no-kindle-email');
      return;
    }

    // Extract article content
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab.id) {
      showError('No active tab found');
      return;
    }

    const response = await chrome.tabs.sendMessage(tab.id, { type: 'EXTRACT_CONTENT' });

    if (!response.success) {
      showError(response.error || 'Failed to extract article content');
      return;
    }

    currentArticle = response.article;
    titleInput.value = currentArticle.title;
    authorInput.value = currentArticle.author || '';
    urlDisplay.textContent = currentArticle.url;

    showSection('article-form');
  } catch (error) {
    console.error('Error initializing popup:', error);
    showError('Failed to initialize. Please try again.');
  }
}

function showSection(section: string) {
  loading.style.display = 'none';
  notAuthenticated.style.display = 'none';
  noKindleEmail.style.display = 'none';
  articleForm.style.display = 'none';
  errorDiv.style.display = 'none';

  if (section === 'not-authenticated') {
    notAuthenticated.style.display = 'block';
  } else if (section === 'no-kindle-email') {
    noKindleEmail.style.display = 'block';
  } else if (section === 'article-form') {
    articleForm.style.display = 'block';
  }
}

function showError(message: string) {
  errorMessage.textContent = message;
  errorDiv.style.display = 'block';
  loading.style.display = 'none';
}

function showStatus(message: string, type: 'success' | 'error') {
  statusMessage.textContent = message;
  statusMessage.className = `status-message ${type}`;
}

// Event listeners
loginBtn.addEventListener('click', () => {
  chrome.tabs.create({ url: config.siteUrl });
});

settingsBtn.addEventListener('click', () => {
  chrome.tabs.create({ url: `${config.siteUrl}/dashboard` });
});

sendBtn.addEventListener('click', async () => {
  if (!currentArticle) return;

  sendBtn.disabled = true;
  sendBtn.textContent = 'Sending...';
  statusMessage.style.display = 'none';

  try {
    const article = {
      title: titleInput.value,
      content: currentArticle.content,
      url: currentArticle.url,
      author: authorInput.value || currentArticle.author
    };

    const response = await chrome.runtime.sendMessage({
      type: 'SEND_TO_KINDLE',
      payload: article
    });

    if (response.success) {
      showStatus('✓ Article sent to Kindle!', 'success');
      setTimeout(() => window.close(), 2000);
    } else {
      showStatus(`✗ ${response.message}`, 'error');
      sendBtn.disabled = false;
      sendBtn.textContent = 'Send to Kindle';
    }
  } catch (error) {
    showStatus('✗ Failed to send article', 'error');
    sendBtn.disabled = false;
    sendBtn.textContent = 'Send to Kindle';
  }
});

// Initialize on load
init();
