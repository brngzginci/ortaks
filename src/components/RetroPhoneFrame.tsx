import React, { useState } from "react";
import { Volume2, VolumeX, Monitor, HelpCircle, Heart } from "lucide-react";
import { audioSynth } from "../utils/audioSynth";

interface RetroPhoneFrameProps {
  children: React.ReactNode;
  isMuted: boolean;
  onMuteToggle: () => void;
  crtActive: boolean;
  onCrtToggle: () => void;
  wrongAttempts: number;
}

export default function RetroPhoneFrame({
  children,
  isMuted,
  onMuteToggle,
  crtActive,
  onCrtToggle,
  wrongAttempts,
}: RetroPhoneFrameProps) {
  const [showHelp, setShowHelp] = useState(false);

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#0e0712] p-0 sm:p-6 select-none relative overflow-hidden font-sans">
      {/* Ambient background glowing orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-900/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-900/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Console Wrapper (Renders as a handheld physical console on desktop, full screen on mobile) */}
      <div 
        id="console-body"
        className="relative w-full max-w-[450px] sm:h-[880px] h-screen bg-[#24132b] sm:rounded-[40px] sm:border-[10px] border-[#361e40] sm:shadow-[0_0_50px_rgba(255,116,140,0.2),_inset_0_4px_10px_rgba(255,255,255,0.1),_inset_0_-8px_15px_rgba(0,0,0,0.6)] flex flex-col overflow-hidden transition-all duration-300"
      >
        {/* Physical Handheld Features (Only visible on desktop) */}
        <div className="hidden sm:flex absolute top-0 left-0 right-0 h-10 items-center justify-between px-8 bg-[#1e0f24] border-b border-[#2e1837] z-30">
          {/* Speaker grill lines */}
          <div className="flex gap-1">
            <div className="w-6 h-1.5 bg-[#140a18] rounded-full" />
            <div className="w-1.5 h-1.5 bg-[#140a18] rounded-full" />
          </div>

          {/* Camera lens hole */}
          <div className="w-3 h-3 bg-[#110515] rounded-full border border-[#3e1f49] flex items-center justify-center">
            <div className="w-1 h-1 bg-[#1d0b2f] rounded-full" />
          </div>

          {/* LED Indicator (Blinks red on wrong answer, green on active play, pink on mute) */}
          <div className="flex items-center gap-2">
            <span className="text-[9px] text-gray-500 font-mono tracking-widest uppercase">LED</span>
            <div 
              className={`w-2 h-2 rounded-full transition-all duration-300 shadow-[0_0_8px_rgba(0,0,0,0.5)] ${
                wrongAttempts > 0 
                  ? "bg-red-500 animate-ping shadow-red-500/80" 
                  : isMuted 
                    ? "bg-pink-400 shadow-pink-400/80" 
                    : "bg-emerald-400 animate-pulse shadow-emerald-400/80"
              }`}
            />
          </div>
        </div>

        {/* Screen/Bezel Inner Border */}
        <div className="flex-1 flex flex-col relative sm:mt-10 overflow-hidden bg-black">
          {/* CRT Screen Scanlines/Flicker Overlay */}
          {crtActive && (
            <div 
              className="absolute inset-0 pointer-events-none z-40 opacity-25 mix-blend-overlay"
              style={{
                backgroundImage: `linear-gradient(rgba(18, 10, 30, 0) 50%, rgba(0, 0, 0, 0.45) 50%)`,
                backgroundSize: "100% 4px",
              }}
            />
          )}
          {crtActive && (
            <div className="absolute inset-0 pointer-events-none z-40 bg-radial-gradient from-transparent via-transparent to-black/30 mix-blend-multiply" />
          )}

          {/* Top In-Game Control Bar */}
          <div className="h-12 bg-[#1a0f1a] border-b-2 border-[#ff748c]/20 px-4 flex items-center justify-between z-30 font-pixel">
            <div className="flex items-center gap-1.5 text-pink-400 text-xs tracking-wider animate-pulse">
              <Heart className="w-4 h-4 fill-pink-400 animate-bounce" />
              <span className="text-[9px] uppercase tracking-tighter">ROM-CON v1.0</span>
            </div>

            {/* Micro Quick Actions Menu */}
            <div className="flex items-center gap-1">
              {/* Help Toggle */}
              <button
                id="help-btn"
                onClick={() => setShowHelp(!showHelp)}
                className={`p-1.5 rounded transition-all active:scale-95 ${
                  showHelp ? "bg-[#ff748c]/30 text-[#ff748c]" : "text-gray-400 hover:text-white"
                }`}
                title="Nasıl Oynanır?"
              >
                <HelpCircle className="w-4 h-4" />
              </button>

              {/* CRT Shader Toggle */}
              <button
                id="crt-btn"
                onClick={onCrtToggle}
                className={`p-1.5 rounded transition-all active:scale-95 ${
                  crtActive ? "bg-amber-500/20 text-amber-400" : "text-gray-400 hover:text-white"
                }`}
                title="CRT Modu Aç/Kapat"
              >
                <Monitor className="w-4 h-4" />
              </button>

              {/* Volume Switch */}
              <button
                id="audio-btn"
                onClick={onMuteToggle}
                className={`p-1.5 rounded transition-all active:scale-95 ${
                  !isMuted ? "bg-emerald-500/20 text-emerald-400" : "bg-red-500/20 text-red-400"
                }`}
                title={isMuted ? "Sesi Aç" : "Sesi Kapat"}
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Help Overlay Drawer */}
          {showHelp && (
            <div className="absolute top-12 left-0 right-0 bg-[#25152a]/95 border-b-4 border-[#ff748c] p-5 z-40 text-left font-sans text-xs leading-relaxed text-gray-200 animate-fadeIn shadow-2xl">
              <h3 className="font-pixel text-[10px] text-[#ff748c] mb-2">Retro Aşk Yolculuğu</h3>
              <p className="mb-2">
                🎮 Bu oyun, Yiğit ve Ceylin&apos;in aşk testidir!
              </p>
              <ul className="list-disc pl-4 space-y-1 text-gray-300">
                <li>Sırayla gelen 10 adet eğlenceli soruyu doğru cevapla.</li>
                <li>Doğru cevap verdikçe Yiğit, Ceylin&apos;e ve aşk sandığına doğru yürüyecek!</li>
                <li>Son sorularda seni kalpleri eriten sürprizler bekliyor. ❤️</li>
              </ul>
              <button
                id="close-help-btn"
                onClick={() => setShowHelp(false)}
                className="mt-4 px-3 py-1.5 bg-[#ff748c] hover:bg-[#ff4d6d] text-white font-pixel text-[8px] rounded uppercase border-b-2 border-pink-900 active:translate-y-0.5 transition-all w-full text-center"
              >
                Anladım, Oyuna Dön!
              </button>
            </div>
          )}

          {/* Actual Screen Game Area */}
          <div className="flex-1 flex flex-col relative overflow-hidden bg-[#120812]">
            {children}
          </div>
        </div>

        {/* Handheld Physical Bottom Controls (Only visible on desktop) */}
        <div className="hidden sm:flex h-[130px] bg-[#1e0f24] items-center justify-between px-8 border-t border-[#2a1433] relative z-20">
          {/* Classic Directional Pad (D-Pad) */}
          <div className="relative w-16 h-16 flex items-center justify-center">
            <div className="absolute w-16 h-5 bg-[#140a18] rounded-sm" />
            <div className="absolute w-5 h-16 bg-[#140a18] rounded-sm" />
            <div className="absolute w-5 h-5 bg-[#200e26] rounded-sm z-10" />
            {/* Arrows decorative */}
            <div className="absolute top-0.5 text-[8px] text-[#ff748c]/40 font-bold">▲</div>
            <div className="absolute bottom-0.5 text-[8px] text-[#ff748c]/40 font-bold">▼</div>
            <div className="absolute left-0.5 text-[8px] text-[#ff748c]/40 font-bold">◀</div>
            <div className="absolute right-0.5 text-[8px] text-[#ff748c]/40 font-bold">▶</div>
          </div>

          {/* Center Brand/Love Text */}
          <div className="text-center">
            <div className="text-[8px] font-pixel text-[#ff748c]/30 uppercase tracking-widest">Y&C JOYPAD</div>
            <div className="text-[12px] font-pixel text-pink-500/50 mt-1">❤️❤️❤️</div>
          </div>

          {/* Classic Red Action Buttons (A & B) */}
          <div className="flex gap-4">
            <div className="flex flex-col items-center gap-1">
              <button 
                id="pad-b-btn"
                onClick={onMuteToggle}
                className="w-10 h-10 rounded-full bg-[#3d234a] hover:bg-[#4d2d5d] active:scale-95 transition-all shadow-[0_4px_0_#140a18] flex items-center justify-center text-[10px] font-pixel text-gray-400"
              >
                M
              </button>
              <span className="text-[8px] font-pixel text-gray-500">MUTE</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <button 
                id="pad-a-btn"
                onClick={onCrtToggle}
                className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-500 to-red-500 hover:from-pink-400 hover:to-red-400 active:scale-95 transition-all shadow-[0_4px_0_#8b233a] flex items-center justify-center text-[10px] font-pixel text-white"
              >
                C
              </button>
              <span className="text-[8px] font-pixel text-pink-500">CRT</span>
            </div>
          </div>
        </div>

        {/* Console back curves shadow decorative */}
        <div className="hidden sm:block absolute bottom-0 left-0 right-0 h-4 bg-gradient-to-t from-black/50 to-transparent z-10 pointer-events-none" />
      </div>
    </div>
  );
}
