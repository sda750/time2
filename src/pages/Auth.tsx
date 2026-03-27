import { useState } from 'react';
import { useApp } from '../App';
import { motion } from 'motion/react';
import { Lock, ArrowLeft, Phone } from 'lucide-react';

export default function Auth() {
  const { setCurrentPage } = useApp();
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: any) => {
    e.preventDefault();
    if (password === '121720030') {
      setCurrentPage('upload');
    } else {
      setError(true);
      setTimeout(() => setError(false), 1000);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-black/80">
      {/* Background Image: Old Rotary Phone */}
      <div className="absolute inset-0 z-0 opacity-40 grayscale-[0.5] contrast-[1.2]">
        <img 
          src="https://picsum.photos/seed/old-phone/1920/1080?blur=5" 
          alt="Vintage Phone" 
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative z-10 w-full max-w-md p-12 bg-black/60 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-2xl space-y-12 text-center"
      >
        <div className="space-y-4">
          <div className="w-20 h-20 mx-auto flex items-center justify-center rounded-full bg-white/5 border border-white/10 text-white/40">
            <Phone size={32} />
          </div>
          <h2 className="text-3xl font-serif tracking-widest text-white/90">
            身份验证
          </h2>
          <p className="text-sm text-white/40 tracking-widest uppercase">
            请输入管理员密码以继续
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="relative group">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="•••••••••"
              className={`w-full px-6 py-4 bg-white/5 border ${error ? 'border-red-500/50 animate-shake' : 'border-white/10'} rounded-2xl text-center text-2xl tracking-[0.5em] focus:outline-none focus:border-white/30 transition-all placeholder:text-white/10`}
              autoFocus
            />
            <Lock size={16} className="absolute left-6 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-white/40 transition-colors" />
          </div>

          <button
            type="submit"
            className="w-full py-4 bg-white text-black font-bold tracking-[0.2em] rounded-2xl hover:scale-105 active:scale-95 transition-all shadow-lg shadow-white/5"
          >
            进入记忆库
          </button>
        </form>

        <button
          onClick={() => setCurrentPage('home')}
          className="flex items-center gap-2 mx-auto text-xs text-white/30 hover:text-white/60 transition-colors uppercase tracking-widest"
        >
          <ArrowLeft size={12} />
          <span>返回首页</span>
        </button>
      </motion.div>
    </div>
  );
}
