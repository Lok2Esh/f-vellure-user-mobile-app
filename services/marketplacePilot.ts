import type { Category, ChatMessage, Listing, PlannerInput, PlannerResult, RequestDraft, ServiceRequest, Session } from '../../vellure-backend/local-pilot/models';

const localHost = typeof window !== 'undefined' && window.location.hostname === 'localhost' ? 'localhost' : '127.0.0.1';
const LOOPBACK = 'http://' + localHost + ':4100';
export const PILOT_API = LOOPBACK + '/api';

export function pilotPhoto(path: string): string {
  return /^\/api\/photos\/[A-Za-z0-9_.-]+$/.test(path) ? LOOPBACK + path : '';
}

export function errorText(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong. Try again.';
}

async function call<T>(path: string, token: string | null, body?: object): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), path === '/planner' ? 120000 : 15000);
  try {
    const headers: HeadersInit = { Accept: 'application/json' };
    if (token) headers.Authorization = 'Bearer ' + token;
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    let response: Response;
    try {
      response = await fetch(PILOT_API + path, {
        method: body === undefined ? 'GET' : 'POST',
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: controller.signal,
        redirect: 'error',
      });
    } catch {
      throw new Error(controller.signal.aborted ? 'The local server took too long to respond.' : 'The local server is unavailable. Start Vellure’s pilot API and try again.');
    }
    let value: unknown;
    try { value = await response.json(); } catch { throw new Error('The local server returned an unreadable response.'); }
    if (!response.ok) {
      const message = value && typeof value === 'object' && 'error' in value && typeof value.error === 'string'
        ? value.error : 'Local request failed.';
      throw new Error(message);
    }
    if (!value || typeof value !== 'object' || !('data' in value)) throw new Error('Invalid response from local server.');
    // The local typed server is the canonical response schema; reject a malformed envelope.
    return value.data as T;
  } finally {
    clearTimeout(timeout);
  }
}

export const customerPilot = {
  session: () => call<Session>('/session', null, { role: 'customer' }),
  categories: () => call<Category[]>('/categories', null),
  listings: (categoryId?: string) =>
    call<Listing[]>('/listings' + (categoryId ? '?categoryId=' + encodeURIComponent(categoryId) : ''), null),
  plan: (token: string, data: PlannerInput) => call<PlannerResult>('/planner', token, data),
  requests: (token: string) => call<ServiceRequest[]>('/requests', token),
  request: (token: string, data: RequestDraft) => call<ServiceRequest>('/requests', token, data),
  chat: (token: string, id: string) => call<ChatMessage[]>('/requests/' + encodeURIComponent(id) + '/chat', token),
  send: (token: string, id: string, message: string) =>
    call<ChatMessage>('/requests/' + encodeURIComponent(id) + '/chat', token, { text: message }),
  acceptOffer: (token: string, id: string, revision?: number) =>
    call<ServiceRequest>('/requests/' + encodeURIComponent(id) + '/offer/accept', token, revision === undefined ? {} : { revision }),
  payment: (token: string, id: string, outcome: 'success' | 'failure') =>
    call<ServiceRequest>('/requests/' + encodeURIComponent(id) + '/payment', token, { outcome }),
};
