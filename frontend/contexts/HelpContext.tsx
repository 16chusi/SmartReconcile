import React, { createContext, useContext, useState } from 'react';

interface HelpContextType {
  isOpen: boolean;
  currentTopic: string;
  openHelp: (topic?: string) => void;
  closeHelp: () => void;
}

const HelpContext = createContext<HelpContextType | undefined>(undefined);

export const HelpProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentTopic, setCurrentTopic] = useState('index');

  const openHelp = (topic: string = 'index') => {
    setCurrentTopic(topic);
    setIsOpen(true);
  };

  const closeHelp = () => setIsOpen(false);

  return (
    <HelpContext.Provider value={{ isOpen, currentTopic, openHelp, closeHelp }}>
      {children}
    </HelpContext.Provider>
  );
};

export const useHelp = () => {
  const context = useContext(HelpContext);
  if (!context) throw new Error('useHelp must be used within HelpProvider');
  return context;
};