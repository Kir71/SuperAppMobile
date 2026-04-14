import { useEffect } from 'react';
import { checkAndStartUpdate } from 'expo-in-app-updates';

export const InAppUpdate = () => {
  useEffect(() => {
    const checkUpdate = async () => {
      try {
        await checkAndStartUpdate(true); // true = IMMEDIATE (force update)
      } catch (error) {
        // silently fail
      }
    };

    checkUpdate();
  }, []);
};