/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, createContext, useContext } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from './firebase';
import Home from './pages/Home';
import Auth from './pages/Auth';
import Upload from './pages/Upload';
import Explore from './pages/Explore';
import Background from './components/Background';
import AudioPlayer from './components/AudioPlayer';
import { AnimatePresence, motion } from 'motion/react';

type Page = 'home' | 'auth' | 'upload' | 'explore';

interface AppContextType {
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
  user: User | null;
  isAuthReady: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [user, setUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  const renderPage = () => {
    switch (currentPage) {
      case 'home': return <Home />;
      case 'auth': return <Auth />;
      case 'upload': return <Upload />;
      case 'explore': return <Explore />;
      default: return <Home />;
    }
  };

  return (
    <AppContext.Provider value={{ currentPage, setCurrentPage, user, isAuthReady }}>
      <div className="relative min-h-screen w-full overflow-hidden font-sans text-white bg-black selection:bg-white selection:text-black">
        <Background />
        
        <main className="relative z-10 w-full h-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="w-full h-full"
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </main>

        <AudioPlayer />
      </div>
    </AppContext.Provider>
  );
}
