import { useState, useEffect } from 'react';
import { useApp } from '../App';
import { motion, AnimatePresence } from 'motion/react';
import { db, Memory, handleFirestoreError, OperationType } from '../firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import MemoryCard from '../components/MemoryCard';
import { ArrowLeft, Grid, LayoutGrid, Layers } from 'lucide-react';

export default function Explore() {
  const { setCurrentPage } = useApp();
  const [memories, setMemories] = useState<Memory[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'memories'), orderBy('createdAt', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const memoryList: Memory[] = [];
      snapshot.forEach((doc) => {
        memoryList.push({ id: doc.id, ...doc.data() } as Memory);
      });
      setMemories(memoryList);
      setIsLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'memories');
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="min-h-screen w-full bg-black/90 p-12 md:p-24 overflow-y-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-24 border-b border-white/5 pb-12">
        <div className="space-y-4 text-center md:text-left">
          <h2 className="text-5xl font-serif tracking-tight text-white/90">
            记忆探索
          </h2>
          <p className="text-sm text-white/30 tracking-[0.4em] uppercase">
            RECONSTRUCTING THE FRAGMENTS OF TIME
          </p>
        </div>

        <button
          onClick={() => setCurrentPage('home')}
          className="group flex items-center gap-3 px-8 py-3 border border-white/10 text-white/40 font-medium tracking-widest rounded-full hover:bg-white/5 hover:text-white/80 transition-all hover:scale-105 active:scale-95"
        >
          <ArrowLeft size={16} />
          <span>返回首页</span>
        </button>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center h-[50vh] space-y-6">
          <div className="w-12 h-12 border-2 border-white/10 border-t-white rounded-full animate-spin"></div>
          <p className="text-xs text-white/20 tracking-[0.5em] uppercase">正在唤醒记忆...</p>
        </div>
      ) : memories.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-[50vh] space-y-6 text-center">
          <div className="w-20 h-20 flex items-center justify-center rounded-3xl bg-white/5 border border-white/10 text-white/10">
            <Layers size={40} />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-serif text-white/40">空无一物</h3>
            <p className="text-xs text-white/20 tracking-widest uppercase">这里还没有任何记忆被存入</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 md:gap-12">
          <AnimatePresence mode="popLayout">
            {memories.map((memory) => (
              <div key={memory.id}>
                <MemoryCard memory={memory} />
              </div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Grid Decorative Lines */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.02] z-0">
        <div className="absolute inset-0 grid grid-cols-12 h-full w-full">
          {[...Array(12)].map((_, i) => (
            <div key={i} className="border-r border-white h-full"></div>
          ))}
        </div>
      </div>
    </div>
  );
}
