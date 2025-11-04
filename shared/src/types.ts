// User types
export interface User {
  id: string;
  email: string;
  googleId: string;
  kindleEmail?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserSettings {
  userId: string;
  kindleEmail: string;
}

// Article types
export interface ArticleContent {
  title: string;
  content: string;
  url: string;
  author?: string;
  excerpt?: string;
  siteName?: string;
}

// API Request/Response types
export interface SendToKindleRequest {
  title: string;
  content: string;
  url: string;
  author?: string;
}

export interface SendToKindleResponse {
  success: boolean;
  message: string;
  jobId?: string;
}

export interface SendToKindleLocalRequest {
  title: string;
  content: string;
  url: string;
  author?: string;
}

export interface SendToKindleLocalResponse {
  success: boolean;
  message: string;
  filePath?: string;
}

export interface AuthResponse {
  success: boolean;
  user?: User;
  error?: string;
}

export interface UpdateSettingsRequest {
  kindleEmail: string;
}

export interface UpdateSettingsResponse {
  success: boolean;
  message: string;
}

// Extension message types
export interface ExtensionMessage {
  type: 'EXTRACT_CONTENT' | 'SEND_TO_KINDLE' | 'CHECK_AUTH';
  payload?: any;
}

export interface ExtractContentResponse {
  success: boolean;
  article?: ArticleContent;
  error?: string;
}

export interface AuthStatus {
  isAuthenticated: boolean;
  user?: User;
}
