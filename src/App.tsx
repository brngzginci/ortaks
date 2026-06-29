/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, MouseEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Heart, Sparkles, RefreshCw, AlertCircle, Smile, HelpCircle } from "lucide-react";
import { INITIAL_QUESTIONS, Question } from "./types";
import { audioSynth } from "./utils/audioSynth";
import { HeartParticles, HeartParticlesHandle } from "./components/HeartParticles";
import RetroPhoneFrame from "./components/RetroPhoneFrame";

// Import generated pixel art assets dynamically for Vite build safety
// @ts-ignore
import yigitImg from "./assets/images/Yiğit.png";
// @ts-ignore
import ceylinImg from "./assets/images/Ceylin.png";
// @ts-ignore
import sandikImg from "./assets/images/sandik.png";
// @ts-ignore
import yigitWalkImg from "./assets/images/Yigit_Yuruyen.png";
// @ts-ignore
import sarilmaImg from "./assets/images/sarılma.png";

export default function App() {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isGameStarted, setIsGameStarted] = useState(false);
  const [isGameFinished, setIsGameFinished] = useState(false);
  const [feedbackText, setFeedbackText] = useState("");
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [crtActive, setCrtActive] = useState(true);
  const [shakeTrigger, setShakeTrigger] = useState(false);
  const [isMoving, setIsMoving] = useState(false);
  const [hugCount, setHugCount] = useState(0);
  const [correctAnswerSelected, setCorrectAnswerSelected] = useState<number | null>(null);
  const [wrongAnswerSelected, setWrongAnswerSelected] = useState<number | null>(null);

  const particlesRef = useRef<HeartParticlesHandle | null>(null);

  // Initialize background music state based on synth
  useEffect(() => {
    setIsMuted(audioSynth.getMuteState());
  }, []);

  // Handle music changes between screens
  useEffect(() => {
    if (isGameStarted && !isGameFinished) {
      audioSynth.playMusic("game");
    } else if (isGameFinished) {
      audioSynth.playMusic("final");
    } else {
      audioSynth.stopMusic();
    }
    return () => {
      audioSynth.stopMusic();
    };
  }, [isGameStarted, isGameFinished]);

  const handleMuteToggle = () => {
    const nextMuteState = audioSynth.toggleMute();
    setIsMuted(nextMuteState);
  };

  const handleCrtToggle = () => {
    setCrtActive(!crtActive);
  };

  const startGame = () => {
    setIsGameStarted(true);
    setWrongAttempts(0);
    setFeedbackText("");
    setCurrentQuestionIndex(0);
    setIsGameFinished(false);
    setHugCount(0);
  };

  const handleAnswerSelect = (index: number) => {
    const currentQuestion = INITIAL_QUESTIONS[currentQuestionIndex];
    
    // Prevent double clicking while moving
    if (isMoving) return;

    if (index === currentQuestion.c) {
      // Correct answer!
      setCorrectAnswerSelected(index);
      setFeedbackText("");
      audioSynth.playCorrectSFX();
      setIsMoving(true);

      // Trigger standard heart explosion at current position
      if (particlesRef.current) {
        particlesRef.current.burst();
      }

      setTimeout(() => {
        setCorrectAnswerSelected(null);
        setIsMoving(false);
        const nextIndex = currentQuestionIndex + 1;
        if (nextIndex < INITIAL_QUESTIONS.length) {
          setCurrentQuestionIndex(nextIndex);
        } else {
          setIsGameFinished(true);
        }
      }, 900);

    } else {
      // Wrong answer!
      setWrongAnswerSelected(index);
      setWrongAttempts((prev) => prev + 1);
      setShakeTrigger(true);
      audioSynth.playWrongSFX();
      
      setFeedbackText("Yanlış bildin kıvırcığım tekrar dene ❤️");

      setTimeout(() => {
        setWrongAnswerSelected(null);
        setShakeTrigger(false);
      }, 800);
    }
  };

  const handleHug = (e: React.MouseEvent<HTMLButtonElement>) => {
    setHugCount((prev) => prev + 1);
    if (particlesRef.current) {
      // Explode hearts at client click coordinates
      const rect = e.currentTarget.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      particlesRef.current.burst(x, y);
    }
  };

  // Calculate character percentage position (maps 0 to 9 questions)
  // Question 10 is the wedding/couple "Evet" screen, where Yiğit reaches Ceylin/Chest
  const progressPercent = (currentQuestionIndex / (INITIAL_QUESTIONS.length - 1)) * 82;

  return (
    <RetroPhoneFrame
      isMuted={isMuted}
      onMuteToggle={handleMuteToggle}
      crtActive={crtActive}
      onCrtToggle={handleCrtToggle}
      wrongAttempts={wrongAttempts}
    >
      {/* Heart Particles Layer in the Background */}
      <HeartParticles ref={particlesRef} continuous={isGameFinished} />

      <div className="flex-1 flex flex-col justify-between p-4 relative z-20 h-full overflow-y-auto">
        <AnimatePresence mode="wait">
          
          {/* SCREEN 1: INTRO */}
          {!isGameStarted && (
            <motion.div
              key="intro-screen"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
              className="flex-1 flex flex-col justify-center items-center text-center py-6"
            >
              <div className="mb-2">
                <motion.div
                  animate={{ scale: [1, 1.08, 1] }}
                  transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                  className="inline-block"
                >
                  <Heart className="w-14 h-14 text-pink-500 fill-pink-500 drop-shadow-[0_0_15px_rgba(255,116,140,0.6)]" />
                </motion.div>
              </div>

              <h1 className="font-pixel text-[18px] text-pink-400 leading-normal tracking-wide drop-shadow-[0_4px_0_rgba(0,0,0,0.4)]">
                YİĞİT & CEYLİN
              </h1>

              {/* Characters Frame side-by-side */}
              <div className="flex justify-center items-end gap-6 my-6 relative">
                {/* Yiğit Portrait Frame */}
                <div className="flex flex-col items-center">
                  <div className="relative w-28 h-44 rounded-2xl border-4 border-[#ff748c] overflow-hidden bg-[#1e0a24]/90 p-1 flex items-center justify-center shadow-[0_0_15px_rgba(255,116,140,0.3)]">
                    <img
                      src={yigitImg}
                      alt="Yiğit"
                      className="w-full h-full object-contain"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <span className="font-pixel text-[9px] text-pink-300 mt-2">YİĞİT</span>
                </div>

                {/* Sparkling Retro Heart linking them */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-pink-400 animate-pulse z-10">
                  <Heart className="w-8 h-8 fill-pink-500 text-pink-400 drop-shadow-[0_0_8px_#ff4d6d]" />
                </div>

                {/* Ceylin Portrait Frame */}
                <div className="flex flex-col items-center">
                  <div className="relative w-28 h-44 rounded-2xl border-4 border-pink-400 overflow-hidden bg-[#1e0a24]/90 p-1 flex items-center justify-center shadow-[0_0_15px_rgba(244,143,177,0.3)]">
                    <img
                      src={ceylinImg}
                      alt="Ceylin"
                      className="w-full h-full object-contain"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <span className="font-pixel text-[9px] text-pink-300 mt-2">CEYLİN</span>
                </div>
              </div>

              {/* Romantic Text Description */}
              <div className="bg-[#1e0a24]/80 border-2 border-pink-500/30 rounded-xl p-4 max-w-[340px] shadow-lg backdrop-blur-sm">
                <p className="font-sans text-xs leading-relaxed text-gray-300">
                  Yiğitin Kalbindeki hazineye ulaşmaya hazır mısın kıvırcığım? ❤️
                </p>
              </div>

              {/* Action Button */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={startGame}
                className="mt-8 font-pixel text-xs bg-gradient-to-r from-[#ff4d6d] to-[#ff748c] text-white py-4 px-6 rounded-2xl border-4 border-white shadow-[0_6px_0_#9c1c38,0_10px_20px_rgba(255,77,109,0.3)] hover:brightness-110 active:translate-y-1 active:shadow-[0_2px_0_#9c1c38] transition-all cursor-pointer uppercase tracking-tight flex items-center gap-2"
              >
                OYUNA BAŞLA ❤️
              </motion.button>
            </motion.div>
          )}

          {/* SCREEN 2: MAIN GAME */}
          {isGameStarted && !isGameFinished && (
            <motion.div
              key="game-screen"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col justify-between h-full"
            >
              {/* Question Level Banner */}
              <div className="flex items-center justify-between font-pixel text-[8px] text-gray-400 bg-[#160a18] px-3 py-1.5 rounded-md border border-purple-900/30">
                <span className="text-[#ff748c]">Soru: {currentQuestionIndex + 1} / {INITIAL_QUESTIONS.length}</span>
                <span className="flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-400 animate-spin" />
                  Başarı: %{Math.round((currentQuestionIndex / INITIAL_QUESTIONS.length) * 100)}
                </span>
              </div>

              {/* Side-Scroller Stage Platform Section */}
              <div 
                id="stage"
                className="relative h-44 bg-[#23122c] rounded-2xl border-2 border-[#ff748c]/30 overflow-hidden mt-4 shadow-[inset_0_4px_15px_rgba(0,0,0,0.6)]"
              >
                {/* Scrolling Starry Background pattern */}
                <div className="absolute inset-0 opacity-40 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/40 via-purple-950/20 to-transparent" />
                <div className="absolute inset-0 bg-grid-white/[0.02]" />

                {/* Parallax Clouds */}
                <motion.div 
                  animate={{ x: [-10, 10, -10] }} 
                  transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute top-4 left-6 text-[10px] opacity-25 font-pixel text-pink-400"
                >
                  ☁️
                </motion.div>
                <motion.div 
                  animate={{ x: [10, -10, 10] }} 
                  transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute top-8 right-12 text-[12px] opacity-25 font-pixel text-pink-300"
                >
                  ☁️
                </motion.div>

                {/* Ground Platform */}
                <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-[#2c1330] to-[#3a1a41] border-t-4 border-pink-500/40 flex items-center justify-between px-4">
                  {/* Grass / flower accents on platform */}
                  <span className="text-[10px] text-emerald-500/40 font-mono">✿ ✿</span>
                  <span className="text-[10px] text-pink-500/30 font-mono">❤</span>
                  <span className="text-[10px] text-emerald-500/40 font-mono">✿ ✿</span>
                </div>

                {/* Walking Character: Yiğit */}
                <motion.div
                  id="yigit-character"
                  animate={{
                    left: `${progressPercent}%`,
                    y: isMoving ? [0, -12, 0] : [0, -3, 0],
                  }}
                  transition={{
                    left: { type: "tween", duration: 0.8, ease: "easeInOut" },
                    y: isMoving 
                      ? { repeat: 3, duration: 0.25, ease: "easeOut" }
                      : { repeat: Infinity, duration: 1.2, ease: "easeInOut" }
                  }}
                  className="absolute bottom-8 w-14 h-20 z-20 origin-bottom"
                >
                  <img
                    src={yigitWalkImg || yigitImg}
                    alt="Yiğit"
                    onError={(e) => {
                      e.currentTarget.src = yigitImg;
                    }}
                    className="w-full h-full object-contain rounded-lg border-2 border-pink-400/40 bg-[#160a18]/60 p-0.5 shadow-md shadow-pink-500/20"
                    referrerPolicy="no-referrer"
                  />
                  {/* Floating micro-heart while active */}
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-pink-500 text-[10px] animate-bounce">
                    ❤️
                  </span>
                </motion.div>

                {/* Target Chest (Sandık) - Shrinks/Glows */}
                <div className="absolute bottom-8 right-3 w-12 h-12 z-10 flex flex-col items-center">
                  <motion.div
                    animate={{
                      scale: [1, 1.08, 1],
                      filter: ["drop-shadow(0 0 2px #ff4d6d)", "drop-shadow(0 0 8px #ff748c)", "drop-shadow(0 0 2px #ff4d6d)"]
                    }}
                    transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                  >
                    <img
                      src={sandikImg}
                      alt="Aşk Sandığı"
                      className="w-full h-full object-contain"
                      referrerPolicy="no-referrer"
                    />
                  </motion.div>
                </div>
              </div>

              {/* Interactive Quiz container with Shake Effect on Wrong Answers */}
              <motion.div
                animate={shakeTrigger ? { x: [-10, 10, -10, 10, -5, 5, 0] } : {}}
                transition={{ duration: 0.4 }}
                className={`flex-1 flex flex-col justify-center bg-white text-gray-800 p-4 rounded-3xl border-4 border-[#ff748c] mt-4 shadow-[0_8px_0_rgba(255,116,140,0.3),_0_15px_30px_rgba(0,0,0,0.4)] relative ${
                  shakeTrigger ? "bg-red-50/95" : ""
                }`}
              >
                {/* Soru Metni (Question Title) */}
                <div className="text-center min-h-[55px] flex items-center justify-center px-2">
                  <h2 className="font-pixel text-[11px] leading-relaxed text-[#1a0f1a] select-text">
                    {INITIAL_QUESTIONS[currentQuestionIndex].s}
                  </h2>
                </div>

                {/* Option Grid */}
                <div 
                  className={`mt-4 grid gap-3 ${
                    INITIAL_QUESTIONS[currentQuestionIndex].o.length === 1 
                      ? "grid-cols-1" 
                      : "grid-cols-2"
                  }`}
                >
                  {INITIAL_QUESTIONS[currentQuestionIndex].o.map((option, idx) => {
                    const isSingleOption = INITIAL_QUESTIONS[currentQuestionIndex].o.length === 1;
                    const isCorrectBtn = correctAnswerSelected === idx;
                    const isWrongBtn = wrongAnswerSelected === idx;

                    return (
                      <motion.button
                        key={idx}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleAnswerSelect(idx)}
                        className={`font-pixel py-3.5 px-3 rounded-xl border-2 transition-all cursor-pointer text-center flex items-center justify-center overflow-hidden break-words ${
                          isSingleOption
                            ? "bg-gradient-to-r from-red-500 to-pink-500 text-white border-white text-sm py-5 animate-pulse shadow-[0_6px_0_#9e1f37] hover:brightness-110 active:translate-y-0.5 active:shadow-[0_2px_0_#9e1f37]"
                            : isCorrectBtn
                              ? "bg-emerald-500 text-white border-emerald-600 shadow-[0_4px_0_#064e3b]"
                              : isWrongBtn
                                ? "bg-red-500 text-white border-red-600 shadow-[0_4px_0_#7f1d1d]"
                                : "bg-gray-100 hover:bg-pink-100 text-[#2d1b2d] border-gray-300 hover:border-pink-300 text-[8px] active:translate-y-0.5 shadow-[0_4px_0_#bbb]"
                        }`}
                      >
                        {option}
                      </motion.button>
                    );
                  })}
                </div>

                {/* Feedback area */}
                <div className="h-6 mt-4 text-center">
                  <AnimatePresence mode="wait">
                    {feedbackText && (
                      <motion.p
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="font-pixel text-[8px] text-red-500 tracking-tight flex items-center justify-center gap-1"
                      >
                        <AlertCircle className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />
                        {feedbackText}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            </motion.div>
          )}

          {/* SCREEN 3: FINAL CELEBRATION */}
          {isGameFinished && (
            <motion.div
              key="final-screen"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ type: "spring", stiffness: 100, damping: 15 }}
              className="flex-1 flex flex-col justify-center items-center text-center py-4"
            >
              {/* Rainbow / Golden Shining header */}
              <motion.h2 
                animate={{ scale: [1, 1.05, 1], rotate: [-1, 1, -1] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                className="font-pixel text-[17px] text-[#ff748c] drop-shadow-[0_4px_0_rgba(0,0,0,0.5),_0_0_12px_rgba(255,116,140,0.4)] tracking-wide leading-relaxed uppercase"
              >
                İYİ Kİ VARSIN!
              </motion.h2>

              {/* Main Illustration Ceylin with heart border */}
              <div className="my-4 relative">
                {/* Flowing pink glowing neon frame */}
                <div className="absolute inset-0 bg-pink-500/20 rounded-3xl blur-xl scale-95 animate-pulse" />
                
                <motion.div
                  key="sarilma"
                  initial={{ scale: 0.92, opacity: 0, rotate: -2 }}
                  animate={{ 
                    scale: [1, 1.03, 1], 
                    opacity: 1, 
                    rotate: [0, 1.5, -1.5, 0]
                  }}
                  transition={{ 
                    scale: { duration: 3, repeat: Infinity, ease: "easeInOut" },
                    rotate: { duration: 4, repeat: Infinity, ease: "easeInOut" },
                    opacity: { duration: 0.5 }
                  }}
                  className="relative w-44 h-64 rounded-3xl border-4 border-[#ff4d6d] overflow-hidden bg-[#1e0a24]/90 p-1 flex items-center justify-center shadow-[0_0_25px_rgba(255,77,109,0.5)]"
                >
                  <img
                    src={sarilmaImg}
                    alt="Sarılma"
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      e.currentTarget.src = ceylinImg;
                    }}
                    referrerPolicy="no-referrer"
                  />
                </motion.div>

                {/* Interactive Hug Overlay Tag */}
                {hugCount > 0 && (
                  <motion.div
                    initial={{ scale: 0, rotate: -10 }}
                    animate={{ scale: 1, rotate: 5 }}
                    className="absolute -top-1 -right-2 bg-gradient-to-r from-red-500 to-pink-500 text-white font-pixel text-[8px] py-1.5 px-2.5 rounded-full border-2 border-white shadow-lg z-30"
                  >
                    {hugCount} SARILMA! ❤️
                  </motion.div>
                )}
              </div>

              {/* Heart Felt Message */}
              <div className="bg-[#1e0a24]/90 border-2 border-[#ff4d6d]/40 rounded-2xl p-5 max-w-[340px] shadow-2xl backdrop-blur-sm">
                <p className="font-pixel text-[10px] text-pink-300 leading-normal mb-3">
                  SEVGİLİM! 💕
                </p>
                <p className="font-sans text-[13px] font-bold text-white tracking-wide uppercase leading-relaxed text-center mb-3">
                  SENİ ÇOOOK SEVIYORUUMM KIVIRCIĞIIMM ❤️
                </p>
                <p className="font-sans text-3xl text-center leading-none mt-2 animate-pulse">
                  🌹
                </p>
              </div>

              {/* Interactive buttons */}
              <div className="mt-8 flex flex-col gap-3 w-full max-w-[300px]">
                {/* Hug Button */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleHug}
                  className="font-pixel text-[10px] bg-gradient-to-r from-[#ff4d6d] to-[#ff748c] text-white py-4.5 px-4 rounded-2xl border-4 border-white shadow-[0_5px_0_#a81e39,0_0_15px_rgba(255,77,109,0.3)] cursor-pointer tracking-tight"
                >
                  HADİ SARILALIM! 🤗❤️
                </motion.button>

                {/* Restart Button */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={startGame}
                  className="font-pixel text-[8px] bg-purple-900/60 hover:bg-purple-800 text-pink-300 py-3 px-4 rounded-xl border border-purple-500/40 cursor-pointer flex items-center justify-center gap-2"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  YENİDEN OYNA
                </motion.button>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </RetroPhoneFrame>
  );
}
