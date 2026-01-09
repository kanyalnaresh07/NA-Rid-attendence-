
import React, { useEffect, useState } from 'react';

const SplashScreen: React.FC = () => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-[999] bg-[#020617] flex items-center justify-center overflow-hidden">
      {/* Cinematic Background - Horizontal Emphasis */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute inset-0" style={{ 
          backgroundImage: 'linear-gradient(rgba(0,242,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,242,255,0.1) 1px, transparent 1px)', 
          backgroundSize: '80px 40px' 
        }}></div>
      </div>

      {/* Center Glow - Horizontal Flare */}
      <div className="absolute w-[120%] h-32 bg-blue-500/10 blur-[100px] -rotate-2 animate-pulse"></div>

      <div className="relative w-full max-w-5xl px-6 sm:px-12 animate-in fade-in zoom-in duration-700 text-center">
        
        {/* Horizontal Cyber Frame */}
        <div className="absolute inset-x-0 -inset-y-4 border-y border-white/10 rounded-lg">
            <div className="absolute top-0 left-0 w-24 h-[2px] bg-gradient-to-r from-[#00f2ff] to-transparent"></div>
            <div className="absolute top-0 right-0 w-24 h-[2px] bg-gradient-to-l from-[#00f2ff] to-transparent"></div>
            <div className="absolute bottom-0 left-0 w-24 h-[2px] bg-gradient-to-r from-[#00f2ff] to-transparent"></div>
            <div className="absolute bottom-0 right-0 w-24 h-[2px] bg-gradient-to-l from-[#00f2ff] to-transparent"></div>
        </div>

        {/* Widescreen Scanning Line */}
        <div className="absolute left-0 right-0 h-[2px] bg-[#00f2ff] opacity-50 shadow-[0_0_20px_#00f2ff] animate-scan z-20"></div>

        <div className="relative py-16 px-4 flex flex-col items-center">
            {/* Horizontal Brand Container */}
            <div className="relative group whitespace-nowrap">
                <h1 className="text-5xl sm:text-6xl md:text-8xl font-black text-white tracking-[-0.05em] relative z-10 animate-neon flex items-center justify-center gap-2">
                    NA-RID(ATDC)
                </h1>
                
                {/* Lateral Glitch Effects */}
                <h1 className="text-5xl sm:text-6xl md:text-8xl font-black text-[#ff00ff] tracking-[-0.05em] absolute top-0 left-0 -z-10 opacity-40 animate-glitch-1 w-full text-center">
                    NA-RID(ATDC)
                </h1>
                <h1 className="text-5xl sm:text-6xl md:text-8xl font-black text-[#00f2ff] tracking-[-0.05em] absolute top-0 left-0 -z-10 opacity-40 animate-glitch-2 w-full text-center">
                    NA-RID(ATDC)
                </h1>
            </div>

            <div className="mt-4">
              <h2 className="text-blue-400 font-black text-xl sm:text-2xl uppercase tracking-[0.2em] mb-4">
                Attendance Terminal
              </h2>
            </div>

            <div className="mt-6 flex items-center gap-6">
                <div className="h-[1px] w-24 bg-gradient-to-r from-transparent via-[#00f2ff] to-transparent opacity-50"></div>
                <div className="flex flex-col items-center">
                  <span className="text-[10px] font-black text-[#00f2ff] uppercase tracking-[0.8em] animate-pulse">
                      AUTHENTICATING PROTOCOL
                  </span>
                  <div className="flex gap-1 mt-2">
                    <div className="w-1 h-1 bg-[#00f2ff] rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                    <div className="w-1 h-1 bg-[#00f2ff] rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                    <div className="w-1 h-1 bg-[#00f2ff] rounded-full animate-bounce"></div>
                  </div>
                </div>
                <div className="h-[1px] w-24 bg-gradient-to-r from-transparent via-[#00f2ff] to-transparent opacity-50"></div>
            </div>
        </div>
      </div>

      <style>{`
        @keyframes scan {
          0% { top: -20%; }
          100% { top: 120%; }
        }
        .animate-scan {
          animation: scan 1.8s ease-in-out infinite;
        }
        @keyframes neon {
          0%, 100% { text-shadow: 0 0 15px rgba(0,242,255,0.6), 0 0 30px rgba(0,242,255,0.3); color: #fff; }
          50% { text-shadow: 0 0 10px rgba(0,242,255,0.8), 0 0 20px rgba(0,242,255,0.5); color: #f0f9ff; }
        }
        .animate-neon {
          animation: neon 2s ease-in-out infinite;
        }
        @keyframes glitch-1 {
          0% { transform: translateX(-4px); clip-path: inset(20% 0 80% 0); }
          20% { transform: translateX(4px); clip-path: inset(60% 0 10% 0); }
          40% { transform: translateX(-2px); clip-path: inset(10% 0 70% 0); }
          60% { transform: translateX(2px); clip-path: inset(80% 0 5% 0); }
          80% { transform: translateX(-4px); clip-path: inset(5% 0 90% 0); }
          100% { transform: translateX(0); clip-path: inset(20% 0 80% 0); }
        }
        @keyframes glitch-2 {
          0% { transform: translateX(4px); clip-path: inset(70% 0 20% 0); }
          20% { transform: translateX(-4px); clip-path: inset(10% 0 60% 0); }
          40% { transform: translateX(2px); clip-path: inset(30% 0 70% 0); }
          60% { transform: translateX(-2px); clip-path: inset(60% 0 30% 0); }
          80% { transform: translateX(4px); clip-path: inset(90% 0 5% 0); }
          100% { transform: translateX(0); clip-path: inset(70% 0 20% 0); }
        }
        .animate-glitch-1 {
          animation: glitch-1 0.4s infinite linear alternate-reverse;
        }
        .animate-glitch-2 {
          animation: glitch-2 0.4s infinite linear alternate-reverse;
        }
        .animate-spin-slow {
          animation: spin 8s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default SplashScreen;
