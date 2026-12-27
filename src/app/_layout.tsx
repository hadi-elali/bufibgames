import { Slot } from 'expo-router';
import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';

import { supabase } from '@/lib/supabase';

export default function RootLayout() {
  useEffect(() => {
    const auth = supabase?.auth;
    if (!auth || Platform.OS === 'web') return;

    const updateSessionRefresh = (state: typeof AppState.currentState) => {
      if (state === 'active') {
        void auth.startAutoRefresh();
      } else {
        void auth.stopAutoRefresh();
      }
    };

    const subscription = AppState.addEventListener('change', updateSessionRefresh);
    updateSessionRefresh(AppState.currentState);

    return () => {
      subscription.remove();
      void auth.stopAutoRefresh();
    };
  }, []);

  return <Slot />;
}
