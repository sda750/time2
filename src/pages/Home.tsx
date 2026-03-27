import { useApp } from '../App';
import { motion } from 'motion/react';
import { ArrowRight, Upload, Search } from 'lucide-react';

export default function Home() {
  const { setCurrentPage } = useApp();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-3xl space-y-12"
      >
        <div className="space-y-4">
          <h1 className="text-7xl md:text-9xl font-serif tracking-tighter text-white/90 drop-shadow-2xl">
            时间记忆
          </h1>
          <p className="text-xl md:text-2xl font-light tracking-widest text-white/60 italic">
            "记忆不是被保存的，而是不断被重构的"
          </p>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-center gap-6 pt-8">
          <button
            onClick={() => setCurrentPage('explore')}
            className="group relative flex items-center gap-3 px-10 py-4 bg-white text-black font-medium tracking-widest rounded-full overflow-hidden transition-all hover:scale-105 active:scale-95"
          >
            <Search size={20} />
            <span>记忆探索</span>
            <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          </button>

          <button
            onClick={() => setCurrentPage('auth')}
            className="group flex items-center gap-3 px-10 py-4 border border-white/20 text-white/80 font-medium tracking-widest rounded-full hover:bg-white/10 hover:border-white/40 transition-all hover:scale-105 active:scale-95"
          >
            <Upload size={20} />
            <span>记忆上传</span>
          </button>
        </div>
      </motion.div>

      {/* Footer Micro-details */}
      <div className="absolute bottom-12 left-12 flex flex-col gap-1 text-[10px] uppercase tracking-[0.3em] text-white/30 font-mono">
        <span>Visual Artist: Time</span>
        <span>Reconstruction of Memory</span>
      </div>
    </div>
  );
}
