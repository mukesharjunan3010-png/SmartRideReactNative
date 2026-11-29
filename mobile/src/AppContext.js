import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api, loadApiBase, setSessionExpiredHandler, toUiUser, tokenStore } from './api';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

const EMPTY_ROUTE = { pickup: '', drop: '', distanceKm: 10, durationMins: 22 };

export function AppProvider({ children }) {
  const [booting, setBooting] = useState(true);
  const [user, setUser] = useState(null);
  const [rides, setRides] = useState([]);
  const [route, setRoute] = useState(EMPTY_ROUTE);
  const [activeRide, setActiveRide] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const showToast = useCallback((title, message) => {
    setToast({ title, message, id: Date.now() });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  const resetSession = useCallback(() => {
    setUser(null);
    setRides([]);
    setActiveRide(null);
    setRoute(EMPTY_ROUTE);
  }, []);

  const refreshRides = useCallback(async () => {
    try {
      const list = await api.listRides();
      setRides(list);
      return list;
    } catch {
      return null;
    }
  }, []);

  // ---- app start: restore saved login ----
  useEffect(() => {
    (async () => {
      await loadApiBase();
      await tokenStore.load();
      if (tokenStore.access) {
        try {
          setUser(toUiUser(await api.me()));
        } catch {
          await tokenStore.clear();
        }
      }
      setBooting(false);
    })();
  }, []);

  useEffect(() => {
    setSessionExpiredHandler(() => {
      resetSession();
      showToast('Session expired', 'Please login again');
    });
  }, [resetSession, showToast]);

  useEffect(() => {
    if (user) refreshRides();
  }, [user?.email, refreshRides]);

  // ---- auth ----
  const login = async (credentials) => {
    const u = toUiUser(await api.login(credentials));
    setUser(u);
    showToast('👋 Welcome!', `Logged in as ${u.name}`);
  };

  const register = async (data) => {
    const u = toUiUser(await api.register(data));
    setUser(u);
    showToast('🎉 Account created', `Welcome, ${u.name}`);
  };

  const logout = async () => {
    await api.logout();
    resetSession();
  };

  // ---- rides ----
  const upsertRide = useCallback((ride) => {
    if (!ride) return;
    setRides((prev) => [ride, ...prev.filter((r) => r.id !== ride.id)]);
  }, []);

  const syncRide = useCallback((ride) => {
    if (!ride) return;
    setActiveRide((cur) => (cur && cur.id === ride.id ? ride : cur));
    setRides((prev) => prev.map((r) => (r.id === ride.id ? ride : r)));
  }, []);

  const startRide = useCallback((ride) => {
    setActiveRide(ride);
    upsertRide(ride);
  }, [upsertRide]);

  // An ACTIVE ride in the database that isn't open on screen -> "Resume ride" card
  const resumableRide = useMemo(
    () => (activeRide ? null : rides.find((r) => r.status === 'ACTIVE') || null),
    [activeRide, rides]
  );

  const value = {
    booting, user, rides, route, setRoute, activeRide, setActiveRide,
    toast, showToast, resumableRide,
    login, register, logout,
    refreshRides, startRide, syncRide, upsertRide,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
