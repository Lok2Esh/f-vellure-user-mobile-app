import Constants from 'expo-constants';
import React from 'react';
import { Platform } from 'react-native';

export interface CityOption { city: string; state: string }
export interface CelebrationOption { id: string; name: string; group: string }
export interface ServiceOption { key: string; name: string; group: string; recommendedFor: string[] }
export interface StyleImage { url: string; title: string; caption: string }
export interface StyleOption { id: string; name: string; description: string; details: string[]; categoryIds: string[]; imageUrl: string; images: StyleImage[] }
interface Catalogue { cities: CityOption; celebrations: CelebrationOption; services: ServiceOption; styles: StyleOption }
type Resource = keyof Catalogue;
const isLocalWeb = Platform.OS === 'web' && typeof window !== 'undefined' && /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname) && window.location.port === '8081';
const host = Constants.expoConfig?.hostUri?.split(':')[0] || 'localhost';
const api = (process.env.EXPO_PUBLIC_CATALOG_API_URL || (isLocalWeb ? 'http://' + window.location.hostname + ':4100/api' : 'http://' + host + ':3000/api/v1')).replace(/\/$/, '');
const nonempty = (v: unknown): v is string => typeof v === 'string' && !!v.trim();
const textList = (v: unknown): v is string[] => Array.isArray(v) && v.every(nonempty);
function valid(resource: Resource, row: unknown): boolean {
  if (!row || typeof row !== 'object') return false;
  const r = row as Record<string, unknown>;
  if (resource === 'cities') return nonempty(r.city) && nonempty(r.state);
  if (resource === 'celebrations') return nonempty(r.id) && nonempty(r.name) && nonempty(r.group);
  if (resource === 'services') return nonempty(r.key) && nonempty(r.name) && nonempty(r.group) && textList(r.recommendedFor);
  return nonempty(r.id) && nonempty(r.name) && nonempty(r.description) && textList(r.details) && textList(r.categoryIds) && nonempty(r.imageUrl) && Array.isArray(r.images) && r.images.length >= 1 && r.images.every(image => image && typeof image === "object" && nonempty(image.url) && nonempty(image.title) && nonempty(image.caption));
}
export function catalogueImage(path: string): string {
  // Catalogue imagery comes from the configured backend, not browser-provided external URLs.
  if (!/^\/api\/(?:v1\/catalog\/)?photos\/[a-z0-9_.-]+$/i.test(path) || path.includes('..')) return '';
  return new URL(path, api).href;
}
export async function fetchCatalogue<K extends Resource>(resource: K, signal?: AbortSignal, categoryId?:string): Promise<Catalogue[K][]> {
  const response = await fetch(api + '/catalog/' + resource + (resource==='styles'&&categoryId?'?categoryId='+encodeURIComponent(categoryId):''), { headers: { Accept: 'application/json' }, signal, cache: 'no-store' });
  if (!response.ok) throw new Error('Could not load available ' + resource + '.');
  const json = await response.json();
  if (!Array.isArray(json?.data) || !json.data.every((row: unknown) => valid(resource, row))) throw new Error('Invalid catalogue response.');
  return json.data;
}
/** Every opening/retry fetches from the backend; no fabricated fallback or stale option list. */
export function useCatalogue<K extends Resource>(resource: K, visible: boolean, categoryId?:string) {
  const [items,setItems] = React.useState<Catalogue[K][]>([]);
  const [loading,setLoading] = React.useState(false);
  const [loaded,setLoaded] = React.useState(false);
  const [error,setError] = React.useState('');
  const [revision,setRevision] = React.useState(0);
  React.useEffect(() => {
    if (!visible) { setItems([]); setError(''); setLoading(false); setLoaded(false); return; }
    const controller = new AbortController();
    let active = true;
    setItems([]); setError(''); setLoading(true);setLoaded(false);
    const timer = setTimeout(() => controller.abort(), 12000);
    fetchCatalogue(resource, controller.signal, categoryId).then(next => { if (active) setItems(next); }).catch(() => {
      if (active) setError('Could not load available options. Please try again.');
    }).finally(() => { clearTimeout(timer); if (active) {setLoading(false);setLoaded(true);} });
    return () => { active = false; clearTimeout(timer); controller.abort(); };
  }, [resource, visible, revision, categoryId]);
  return { items, loading:visible&&(loading||(!loaded&&!error)), error, retry: () => setRevision(value => value + 1) };
}
