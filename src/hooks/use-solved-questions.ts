'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';

export interface GuestProfile {
    id: string;
    name: string;
}

// --- Guest Helper Functions (run on client-side only) ---

const GUESTS_STORAGE_KEY = 'dsa-dive-guests';
const ACTIVE_GUEST_STORAGE_KEY = 'dsa-dive-active-guest-id';

const getGuestStorageKey = (guestId: string) => `guest-data-${guestId}`;

export const getGuests = (): GuestProfile[] => {
    if (typeof window === 'undefined') return [];
    const storedGuests = localStorage.getItem(GUESTS_STORAGE_KEY);
    return storedGuests ? JSON.parse(storedGuests) : [];
};

export const addGuest = (name: string): GuestProfile => {
    if (typeof window === 'undefined') throw new Error("Cannot add guest on server");
    const guests = getGuests();
    const newGuest: GuestProfile = { id: crypto.randomUUID(), name };
    localStorage.setItem(GUESTS_STORAGE_KEY, JSON.stringify([...guests, newGuest]));
    // Initialize empty solved questions for the new guest
    localStorage.setItem(getGuestStorageKey(newGuest.id), JSON.stringify({}));
    return newGuest;
}

export const removeGuest = (guestId: string): void => {
    if (typeof window === 'undefined') return;
    const guests = getGuests();
    const updatedGuests = guests.filter(g => g.id !== guestId);
    localStorage.setItem(GUESTS_STORAGE_KEY, JSON.stringify(updatedGuests));
    localStorage.removeItem(getGuestStorageKey(guestId));
    
    // If the removed guest was the active one, clear the active guest
    const activeGuestId = localStorage.getItem(ACTIVE_GUEST_STORAGE_KEY);
    if(activeGuestId === guestId){
        localStorage.removeItem(ACTIVE_GUEST_STORAGE_KEY);
    }
}


export const setActiveGuest = (guestId: string): void => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(ACTIVE_GUEST_STORAGE_KEY, guestId);
}

export const getActiveGuest = (): GuestProfile | null => {
    if (typeof window === 'undefined') return null;
    const activeId = localStorage.getItem(ACTIVE_GUEST_STORAGE_KEY);
    if (!activeId) return null;
    const guests = getGuests();
    return guests.find(g => g.id === activeId) || null;
}

export const clearActiveGuest = (): void => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(ACTIVE_GUEST_STORAGE_KEY);
};

// --- Main Hook ---

export function useSolvedQuestions() {
  const [solvedQuestionsData, setSolvedQuestionsData] = useState<Map<string, number>>(new Map());
  const [isLoading, setIsLoading] = useState(true);
  const [activeGuest, setActiveGuest] = useState<GuestProfile | null>(null);

  // Determine auth status on mount and on path changes
  useEffect(() => {
    const guest = getActiveGuest();
    setActiveGuest(guest);
  }, []);

  // Effect for handling guest data via localStorage
  useEffect(() => {
    if (activeGuest) {
      setIsLoading(true);
      try {
        const storageKey = getGuestStorageKey(activeGuest.id);
        const storedData = localStorage.getItem(storageKey);
        if (storedData) {
          const parsedData = JSON.parse(storedData);
          setSolvedQuestionsData(new Map(Object.entries(parsedData)));
        } else {
          setSolvedQuestionsData(new Map());
        }
      } catch (e) {
        console.error("Failed to parse guest data from localStorage", e);
        setSolvedQuestionsData(new Map());
      } finally {
        setIsLoading(false);
      }
    } else {
      setSolvedQuestionsData(new Map());
      setIsLoading(false);
    }
  }, [activeGuest]);

  const toggleSolved = useCallback(async (questionId: string) => {
    const newTimestamp = Date.now();
    
    setSolvedQuestionsData(prevMap => {
        const newMap = new Map(prevMap);
        if (newMap.has(questionId)) {
            newMap.delete(questionId);
        } else {
            newMap.set(questionId, newTimestamp);
        }

        if (activeGuest) {
            const storageKey = getGuestStorageKey(activeGuest.id);
            localStorage.setItem(storageKey, JSON.stringify(Object.fromEntries(newMap)));
        }
        
        return newMap;
    });

  }, [activeGuest]);
  
  const solvedQuestions = useMemo(() => new Set(solvedQuestionsData.keys()), [solvedQuestionsData]);

  return { 
    solvedQuestions, 
    solvedQuestionsData, 
    toggleSolved, 
    isLoading, 
    isGuest: !!activeGuest, 
    activeGuest 
  };
}
