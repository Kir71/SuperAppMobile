import React, { createContext, useContext, useState, ReactNode } from 'react';

interface NavigationLoadingContextType {
  isNavigating: boolean;
  showNavigationLoader: () => void;
  hideNavigationLoader: () => void;
}

const NavigationLoadingContext = createContext<NavigationLoadingContextType | undefined>(undefined);

export const NavigationLoadingProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isNavigating, setIsNavigating] = useState(false);

  const showNavigationLoader = () => {
    setIsNavigating(true);
  };

  const hideNavigationLoader = () => {
    // Small delay to ensure smooth transition
    setTimeout(() => {
      setIsNavigating(false);
    }, 300);
  };

  return (
    <NavigationLoadingContext.Provider
      value={{
        isNavigating,
        showNavigationLoader,
        hideNavigationLoader,
      }}
    >
      {children}
    </NavigationLoadingContext.Provider>
  );
};

export const useNavigationLoading = () => {
  const context = useContext(NavigationLoadingContext);
  if (!context) {
    throw new Error('useNavigationLoading must be used within NavigationLoadingProvider');
  }
  return context;
};