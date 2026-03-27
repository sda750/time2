import { motion } from 'motion/react';

export default function Background() {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none">
      {/* Dynamic Background Image */}
      <motion.div 
        initial={{ scale: 1.1, opacity: 0 }}
        animate={{ scale: 1, opacity: 0.6 }}
        transition={{ duration: 2, ease: "easeOut" }}
        className="absolute inset-0 w-full h-full"
      >
        <img 
          src="https://picsum.photos/seed/ricefield-child/1920/1080?blur=2" 
          alt="Memory Background" 
          className="w-full h-full object-cover grayscale-[0.3] sepia-[0.2] brightness-[0.7]"
          referrerPolicy="no-referrer"
        />
      </motion.div>

      {/* Film Grain Overlay */}
      <div className="absolute inset-0 w-full h-full opacity-[0.03] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>
      
      {/* Vignette */}
      <div className="absolute inset-0 w-full h-full bg-radial-[circle_at_center,_transparent_0%,_rgba(0,0,0,0.8)_100%]"></div>
      
      {/* Old Film Filter (Scanlines/Flicker) */}
      <div className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden">
        <div className="absolute inset-0 w-full h-full bg-gradient-to-b from-transparent via-white/5 to-transparent h-[2px] animate-scanline"></div>
      </div>
    </div>
  );
}
