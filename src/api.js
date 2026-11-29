// ---------------------------------------------------------
// SmartRide mobile API client (React Native <-> Django REST + JWT)
// ---------------------------------------------------------
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

const BASE_KEY = 'smartride_api_base';
const ACCESS_KEY = 'smartride_access';
const REFRESH_KEY = 'smartride_refresh';
const DJANGO_PORT = 8000;

// ---------- Server address ----------
// Expo Go runs on the same Wi-Fi as your PC, and Expo already knows the PC's IP
// (hostUri = "192.168.x.x:8081"), so Django is expected at that IP on port 8000.
function guessBase() {
  const fromEnv =
  process.env.EXPO_PUBLIC_API_URL ||
  'https://smartridepython-production.up.railway.app/api';
  if (fromEnv) return fromEnv.replace(/\/+$/, '');

  const hostUri = Constants.expoConfig?.hostUri || Constants.expoGoConfig?.debuggerHost || '';
  let host = hostUri.split(':')[0];
  if (!host || host.includes('exp.direct')) {
    host = Platform.OS === 'android' ? '10.0.2.2' : '127.0.0.1'; // emulator / simulator
  }
  return `http://${host}:${DJANGO_PORT}/api`;
}

let apiBase = guessBase();
export const getApiBase = () => apiBase;

export function normalizeBase(input) {
  let url = (input || '').trim();
  if (!url) return null;
  if (!/^https?:\/\//i.test(url)) url = `http://${url}`;
  url = url.replace(/\/+$/, '');
  // bare IPv4 with no port -> add Django's port
  if (/^http:\/\/\d{1,3}(\.\d{1,3}){3}$/i.test(url)) url += `:${DJANGO_PORT}`;
  if (!/\/api$/i.test(url)) url += '/api';
  return url;
}

export async function loadApiBase() {
  try {
    const saved = await AsyncStorage.getItem(BASE_KEY);
    if (saved) apiBase = saved;
  } catch { /* ignore */ }
  return apiBase;
}

export async function saveApiBase(input) {
  const url = normalizeBase(input);
  if (!url) {
    await AsyncStorage.removeItem(BASE_KEY);
    apiBase = guessBase();
  } else {
    await AsyncStorage.setItem(BASE_KEY, url);
    apiBase = url;
  }
  return apiBase;
}

// ---------- Token storage (memory cache + AsyncStorage) ----------
const mem = { access: null, refresh: null };

export const tokenStore = {
  async load() {
    try {
      mem.access = await AsyncStorage.getItem(ACCESS_KEY);
      mem.refresh = await AsyncStorage.getItem(REFRESH_KEY);
    } catch { /* ignore */ }
  },
  get access() { return mem.access; },
  get refresh() { return mem.refresh; },
  async set(tokens) {
    if (tokens?.access) { mem.access = tokens.access; await AsyncStorage.setItem(ACCESS_KEY, tokens.access); }
    if (tokens?.refresh) { mem.refresh = tokens.refresh; await AsyncStorage.setItem(REFRESH_KEY, tokens.refresh); }
  },
  async clear() {
    mem.access = null;
    mem.refresh = null;
    await AsyncStorage.multiRemove([ACCESS_KEY, REFRESH_KEY]);
  },
};

let onSessionExpired = () => {};
export const setSessionExpiredHandler = (fn) => { onSessionExpired = fn || (() => {}); };

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

function extractMessage(data, fallback) {
  if (!data) return fallback;
  if (typeof data === 'string') return data;
  if (data.detail) return data.detail;
  const first = Object.values(data)[0];
  if (Array.isArray(first)) return first[0];
  if (typeof first === 'string') return first;
  return fallback;
}

async function fetchWithTimeout(url, options, ms = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (e) {
    if (e?.name === 'AbortError') {
      throw new ApiError(`Server is not responding (${apiBase}). Check the IP address and Wi-Fi.`, 0);
    }
    throw new ApiError(
      `Cannot reach the server (${apiBase}). Phone and PC must be on the same Wi-Fi, and Django must run with 0.0.0.0:8000.`,
      0
    );
  } finally {
    clearTimeout(timer);
  }
}

async function refreshAccessToken() {
  if (!tokenStore.refresh) return false;
  try {
    const res = await fetchWithTimeout(`${apiBase}/auth/token/refresh/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh: tokenStore.refresh }),
    });
    if (!res.ok) return false;
    await tokenStore.set(await res.json());
    return true;
  } catch {
    return false;
  }
}

async function request(path, { method = 'GET', body, auth = true, retry = true } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth && tokenStore.access) headers.Authorization = `Bearer ${tokenStore.access}`;

  const res = await fetchWithTimeout(`${apiBase}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401 && auth && retry) {
    if (await refreshAccessToken()) return request(path, { method, body, auth, retry: false });
    await tokenStore.clear();
    onSessionExpired();
  }

  let data = null;
  try { data = await res.json(); } catch { /* empty body */ }

  if (!res.ok) throw new ApiError(extractMessage(data, `Request failed (${res.status})`), res.status, data);
  return data;
}

export const api = {
  health: () => request('/health/', { auth: false }),

  async register({ name, email, password, phone }) {
    const data = await request('/auth/register/', { method: 'POST', auth: false, body: { name, email, password, phone } });
    await tokenStore.set(data.tokens);
    return data.user;
  },
  async login({ email, password }) {
    const data = await request('/auth/login/', { method: 'POST', auth: false, body: { email, password } });
    await tokenStore.set(data.tokens);
    return data.user;
  },
  async logout() {
    try { await request('/auth/logout/', { method: 'POST', body: { refresh: tokenStore.refresh } }); } catch { /* ignore */ }
    await tokenStore.clear();
  },
  me: () => request('/auth/me/'),

  getSettings: () => request('/settings/'),
  updateSettings: (s) => request('/settings/', { method: 'PUT', body: s }),

  getVehicles: ({ distanceKm = 10, promoCode = '' } = {}) =>
    request(`/vehicles/?distanceKm=${encodeURIComponent(distanceKm)}&promoCode=${encodeURIComponent(promoCode)}`),

  listRides: () => request('/rides/'),
  createRide: (payload) => request('/rides/', { method: 'POST', body: payload }),
  setRideStage: (id, stage) => request(`/rides/${encodeURIComponent(id)}/stage/`, { method: 'PATCH', body: { stage } }),
  cancelRide: (id) => request(`/rides/${encodeURIComponent(id)}/cancel/`, { method: 'POST' }),

  createPayment: ({ rideId, method, amount }) => request('/payments/', { method: 'POST', body: { rideId, method, amount } }),
};

// ---------- helpers ----------
export const money = (v) => Number(v || 0).toFixed(2);

export const toUiUser = (u) => ({
  name: u.first_name || (u.email || '').split('@')[0] || 'Rider',
  email: u.email || u.username || '',
  phone: u.profile?.phone || '',
  isLoggedIn: true,
});

// API vehicle (snake_case) -> UI vehicle
export const mapApiVehicle = (v) => ({
  id: v.code,
  name: v.name,
  icon: v.icon,
  capacity: v.capacity,
  eta: v.eta_text,
  tag: v.tag,
  estimatedFare: v.estimatedFare,
  breakdown: v.fareBreakdown,
});
