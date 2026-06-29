import { useEffect, useRef, useImperativeHandle, forwardRef } from "react";
import { audioSynth } from "../utils/audioSynth";

interface Particle {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  opacity: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
}

export interface HeartParticlesHandle {
  burst: (x?: number, y?: number) => void;
}

interface HeartParticlesProps {
  continuous?: boolean;
}

export const HeartParticles = forwardRef<HeartParticlesHandle, HeartParticlesProps>(
  ({ continuous = false }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const particlesRef = useRef<Particle[]>([]);

    const colors = ["#ff4d6d", "#ff758f", "#ff8fa3", "#ffb3c1", "#ffccd5", "#c77dff", "#e0aaff"];

    const createHeart = (x: number, y: number, isBurst: boolean): Particle => {
      return {
        x,
        y,
        size: Math.random() * 14 + 10,
        speedY: isBurst ? -(Math.random() * 4 + 3) : -(Math.random() * 2 + 1),
        speedX: Math.random() * 4 - 2,
        opacity: 1,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: Math.random() * 0.05 - 0.025,
      };
    };

    const burst = (x?: number, y?: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const burstX = x !== undefined ? x : canvas.width / 2;
      const burstY = y !== undefined ? y : canvas.height * 0.8;

      audioSynth.playHeartSFX();

      for (let i = 0; i < 20; i++) {
        particlesRef.current.push(createHeart(burstX, burstY, true));
      }
    };

    useImperativeHandle(ref, () => ({
      burst,
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Handle resize safely
      const handleResize = () => {
        const parent = canvas.parentElement;
        if (parent) {
          canvas.width = parent.clientWidth;
          canvas.height = parent.clientHeight;
        }
      };

      handleResize();
      window.addEventListener("resize", handleResize);

      let animationFrameId: number;

      // Draw a pixelated heart shape on the canvas
      const drawHeart = (
        ctx: CanvasRenderingContext2D,
        x: number,
        y: number,
        size: number,
        color: string,
        opacity: number,
        rotation: number
      ) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rotation);
        ctx.globalAlpha = opacity;
        ctx.fillStyle = color;

        // Custom pixel art heart representation on canvas
        const pixelSize = size / 8;
        const matrix = [
          [0, 1, 1, 0, 1, 1, 0],
          [1, 1, 1, 1, 1, 1, 1],
          [1, 1, 1, 1, 1, 1, 1],
          [0, 1, 1, 1, 1, 1, 0],
          [0, 0, 1, 1, 1, 0, 0],
          [0, 0, 0, 1, 0, 0, 0],
        ];

        const startX = -(matrix[0].length * pixelSize) / 2;
        const startY = -(matrix.length * pixelSize) / 2;

        for (let r = 0; r < matrix.length; r++) {
          for (let c = 0; c < matrix[r].length; c++) {
            if (matrix[r][c] === 1) {
              ctx.fillRect(
                startX + c * pixelSize,
                startY + r * pixelSize,
                pixelSize,
                pixelSize
              );
            }
          }
        }
        ctx.restore();
      };

      const animate = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Continuous streaming for final screen
        if (continuous && Math.random() < 0.12) {
          particlesRef.current.push(
            createHeart(
              Math.random() * canvas.width,
              canvas.height + 10,
              false
            )
          );
        }

        // Update and draw particles
        particlesRef.current = particlesRef.current.filter((p) => {
          p.x += p.speedX;
          p.y += p.speedY;
          p.rotation += p.rotationSpeed;
          p.opacity -= 0.012; // fade out

          if (p.opacity <= 0) return false;

          drawHeart(ctx, p.x, p.y, p.size, p.color, p.opacity, p.rotation);
          return true;
        });

        animationFrameId = requestAnimationFrame(animate);
      };

      animate();

      return () => {
        window.removeEventListener("resize", handleResize);
        cancelAnimationFrame(animationFrameId);
      };
    }, [continuous]);

    return (
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-10"
        style={{ imageRendering: "pixelated" }}
      />
    );
  }
);

HeartParticles.displayName = "HeartParticles";
