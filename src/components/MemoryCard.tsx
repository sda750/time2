import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Memory, db, handleFirestoreError, OperationType } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { X, Mail, Eye } from 'lucide-react';

interface MemoryCardProps {
  memory: Memory;
}

export default function MemoryCard({ memory }: MemoryCardProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleOpen = async () => {
    if (memory.isFaded) return;
    
    setIsOpen(true);
    
    // Increment view count in Firestore
    try {
      const memoryRef = doc(db, 'memories', memory.id);
      const nextCount = memory.viewCount + 1;
      await updateDoc(memoryRef, {
        viewCount: nextCount,
        isFaded: nextCount >= 5
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `memories/${memory.id}`);
    }
  };

  // Calculate blur based on viewCount
  // 0 views: base blur
  // 1-4 views: increasing blur
  const blurAmount = memory.isFaded ? 40 : (memory.viewCount * 8);

  if (memory.isFaded) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative aspect-[3/4] bg-white/5 border border-white/10 rounded-2xl p-8 flex flex-col items-center justify-center text-center space-y-6 group hover:bg-white/10 transition-all cursor-pointer"
        onClick={() => setIsOpen(true)}
      >
        <div className="w-16 h-16 flex items-center justify-center rounded-full bg-white/5 text-white/20 group-hover:text-white/40 transition-colors">
          <Mail size={32} />
        </div>
        <div className="space-y-2">
          <h3 className="text-sm font-serif tracking-[0.3em] text-white/40 uppercase">一封信</h3>
          <p className="text-[10px] text-white/20 tracking-widest uppercase">记忆已重构</p>
        </div>

        <AnimatePresence>
          {isOpen && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-6 backdrop-blur-3xl"
              onClick={(e) => { e.stopPropagation(); setIsOpen(false); }}
            >
              <motion.div 
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="max-w-2xl w-full bg-[#fdfaf5] text-[#2c2c2c] p-12 md:p-20 rounded-sm shadow-[0_20px_50px_rgba(0,0,0,0.5)] relative font-serif"
                onClick={(e) => e.stopPropagation()}
              >
                <button 
                  onClick={() => setIsOpen(false)}
                  className="absolute top-8 right-8 text-black/20 hover:text-black/60 transition-colors"
                >
                  <X size={24} />
                </button>
                
                <div className="space-y-8 leading-relaxed text-lg md:text-xl italic opacity-80">
                  <div className="w-12 h-[1px] bg-black/20 mb-12"></div>
                  {memory.memoryText.split('\n').map((line, i) => (
                    <p key={i}>{line}</p>
                  ))}
                  <div className="pt-12 text-right text-sm not-italic opacity-40 tracking-widest">
                    — 记忆重构于 {new Date(memory.createdAt.toDate()).toLocaleDateString()}
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  }

  return (
    <>
      <motion.div 
        layoutId={memory.id}
        onClick={handleOpen}
        className="relative aspect-[3/4] bg-black/40 border border-white/5 rounded-2xl overflow-hidden cursor-pointer group"
      >
        {/* Blurred Image in Grid */}
        <div 
          className="absolute inset-0 transition-all duration-700 group-hover:scale-110"
          style={{ filter: `blur(${4 + blurAmount}px)` }}
        >
          {memory.type === 'image' ? (
            <img 
              src={memory.url} 
              alt="Memory" 
              className="w-full h-full object-cover grayscale-[0.2]"
              referrerPolicy="no-referrer"
            />
          ) : (
            <video 
              src={memory.url} 
              className="w-full h-full object-cover grayscale-[0.2]" 
              muted 
              loop 
              playsInline 
            />
          )}
        </div>

        {/* Overlay Info */}
        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 duration-500">
          <div className="w-12 h-12 flex items-center justify-center rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white">
            <Eye size={20} />
          </div>
          <p className="mt-4 text-[10px] uppercase tracking-[0.4em] text-white/60">
            点击重构 ({5 - memory.viewCount}/5)
          </p>
        </div>
      </motion.div>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-6 backdrop-blur-2xl"
            onClick={() => setIsOpen(false)}
          >
            <motion.div 
              layoutId={memory.id}
              className="relative max-w-5xl w-full aspect-video md:aspect-auto md:h-[80vh] bg-black rounded-3xl overflow-hidden shadow-2xl border border-white/10"
              onClick={(e) => e.stopPropagation()}
            >
              <button 
                onClick={() => setIsOpen(false)}
                className="absolute top-8 right-8 z-50 w-12 h-12 flex items-center justify-center rounded-full bg-black/40 backdrop-blur-md border border-white/10 text-white/60 hover:text-white transition-colors"
              >
                <X size={24} />
              </button>

              <div className="w-full h-full flex items-center justify-center">
                {memory.type === 'image' ? (
                  <img 
                    src={memory.url} 
                    alt="Memory Detail" 
                    className="w-full h-full object-contain transition-all duration-1000"
                    style={{ filter: `blur(${blurAmount}px)` }}
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <video 
                    src={memory.url} 
                    className="w-full h-full object-contain transition-all duration-1000"
                    style={{ filter: `blur(${blurAmount}px)` }}
                    controls 
                    autoPlay 
                    loop 
                  />
                )}
              </div>

              {/* View Count Indicator */}
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 px-6 py-2 bg-black/40 backdrop-blur-md border border-white/10 rounded-full text-[10px] uppercase tracking-[0.3em] text-white/40">
                记忆消逝进度: {memory.viewCount} / 5
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
