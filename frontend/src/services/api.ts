const API_BASE = 'http://localhost:3000/api';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  success: boolean;
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

export interface UploadResult {
  success: boolean;
  uploadId: string;
  projectName: string;
  totalFiles: number;
  kotlinFiles: string[];
  kotlinCount: number;
}

export interface FindingStructured {
  detection: string;
  problem: string;
  impact: string;
  solution: string;
  severity: 'Düşük' | 'Orta' | 'Yüksek' | 'Ölümcül' | 'Bilinmiyor';
  suspicious_code: string;
  recommended_code: string;
  confidence: number;
}

export interface Finding {
  line: number;
  keyword: string;
  category: string;
  hierarchy: string;
  code?: string;
  report: string;
  report_structured: FindingStructured | null;
  ai_status: 'ok' | 'error';
  ai_error: { code: string; message: string } | null;
}

export interface AnalysisResult {
  success: boolean;
  count: number;
  candidate_count: number;
  truncated: boolean;
  ai_failed_count: number;
  analysis_id: string | null;
  results: Finding[];
}

export interface AnalysisRecord {
  _id: string;
  userId: string;
  source: string;
  projectName: string;
  inputSize: number;
  candidateCount: number;
  truncated: boolean;
  aiFailedCount: number;
  findings: Finding[];
  createdAt: string;
  updatedAt: string;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  });

  const data = await res.json();

  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Bir hata oluştu.');
  }

  return data as T;
}

export const authApi = {
  register(name: string, email: string, password: string) {
    return request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
  },

  login(email: string, password: string) {
    return request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  refresh(refreshToken: string) {
    return request<AuthResponse>('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    });
  },

  logout(refreshToken: string) {
    return request<{ success: boolean }>('/auth/logout', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    });
  },

  me(accessToken: string) {
    return request<{ success: boolean; user: AuthUser }>('/auth/me', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
  },
};

/**
 * Upload a .zip file to the server with real upload-progress events.
 * Uses XMLHttpRequest because the Fetch API does not expose upload progress.
 */
export function uploadZip(
  file: File,
  onProgress: (percent: number) => void,
  signal?: AbortSignal
): Promise<UploadResult> {
  return new Promise((resolve, reject) => {
    const token = localStorage.getItem('aq_access_token');
    const xhr = new XMLHttpRequest();

    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable) {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    });

    xhr.addEventListener('load', () => {
      try {
        const data = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && data.success) {
          resolve(data as UploadResult);
        } else {
          reject(new Error(data.error || 'Yükleme başarısız oldu.'));
        }
      } catch {
        reject(new Error('Geçersiz sunucu yanıtı.'));
      }
    });

    xhr.addEventListener('error', () =>
      reject(new Error('Yükleme sırasında ağ hatası oluştu.'))
    );
    xhr.addEventListener('abort', () => reject(new Error('Upload cancelled')));
    xhr.addEventListener('timeout', () =>
      reject(new Error('Sunucu yanıt vermedi. Lütfen tekrar deneyin.'))
    );

    if (signal) {
      signal.addEventListener('abort', () => xhr.abort());
    }

    const form = new FormData();
    form.append('zipFile', file);

    xhr.open('POST', `${API_BASE}/upload`);
    xhr.timeout = 5 * 60 * 1000; // 5 minute timeout for large files
    if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.send(form);
  });
}

function authHeader(): HeadersInit {
  const token = localStorage.getItem('aq_access_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const profileApi = {
  get() {
    return request<{ success: boolean; user: AuthUser }>('/auth/profile', {
      headers: { ...authHeader() },
    });
  },

  update(data: { name: string }) {
    return request<{ success: boolean; user: AuthUser }>('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
      headers: { ...authHeader() },
    });
  },
};

export const analysisApi = {
  analyzeFromUpload(uploadId: string, projectName: string) {
    return request<AnalysisResult>('/analyze/from-upload', {
      method: 'POST',
      body: JSON.stringify({ uploadId, projectName }),
      headers: { ...authHeader() },
    });
  },

  listMyAnalyses() {
    return request<{ success: boolean; count: number; analyses: AnalysisRecord[] }>(
      '/analyses/me',
      { headers: { ...authHeader() } }
    );
  },
};
