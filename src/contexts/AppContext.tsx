import React, { createContext, useContext, useState, useEffect } from 'react';
import { AISettings, VaultItem, TransformTool } from '@/types';

interface AppContextType {
  // AI Settings
  aiSettings: AISettings;
  updateAISettings: (settings: Partial<AISettings>) => void;
  testConnection: () => Promise<boolean>;
  
  // Vault
  vaultItems: VaultItem[];
  addToVault: (item: Omit<VaultItem, 'id' | 'timestamp'>) => void;
  deleteFromVault: (id: string) => void;
  categories: string[];
  
  // Stats
  stats: {
    vaultCount: number;
    activeTools: number;
    registryStatus: boolean;
  };
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [aiSettings, setAISettings] = useState<AISettings>(() => {
    const saved = localStorage.getItem('aiSettings');
    return saved ? JSON.parse(saved) : {
      provider: 'openai',
      model: 'gpt-3.5-turbo',
      apiKey: '',
      isConfigured: false,
      isConnected: false,
    };
  });

  const [vaultItems, setVaultItems] = useState<VaultItem[]>(() => {
    const saved = localStorage.getItem('vaultItems');
    return saved ? JSON.parse(saved) : [];
  });

  // Save to localStorage whenever settings change
  useEffect(() => {
    localStorage.setItem('aiSettings', JSON.stringify(aiSettings));
  }, [aiSettings]);

  useEffect(() => {
    localStorage.setItem('vaultItems', JSON.stringify(vaultItems));
  }, [vaultItems]);

  const updateAISettings = (settings: Partial<AISettings>) => {
    setAISettings(prev => ({ ...prev, ...settings }));
  };

  const testConnection = async (): Promise<boolean> => {
    // Mock connection test - in real app, this would make an API call
    return new Promise((resolve) => {
      setTimeout(() => {
        const isConnected = aiSettings.apiKey.length > 10;
        updateAISettings({ isConnected });
        resolve(isConnected);
      }, 1000);
    });
  };

  const addToVault = (item: Omit<VaultItem, 'id' | 'timestamp'>) => {
    const newItem: VaultItem = {
      ...item,
      id: Date.now().toString(),
      timestamp: Date.now(),
    };
    setVaultItems(prev => [newItem, ...prev]);
  };

  const deleteFromVault = (id: string) => {
    setVaultItems(prev => prev.filter(item => item.id !== id));
  };

  const categories = Array.from(new Set(vaultItems.map(item => item.category)));

  const stats = {
    vaultCount: vaultItems.length,
    activeTools: 5,
    registryStatus: aiSettings.isConnected,
  };

  return (
    <AppContext.Provider
      value={{
        aiSettings,
        updateAISettings,
        testConnection,
        vaultItems,
        addToVault,
        deleteFromVault,
        categories,
        stats,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
