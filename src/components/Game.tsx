import React, { useRef, useEffect, useState, useCallback } from 'react';
import { motion } from 'motion/react';
import { Target, Zap, Waves, AlertCircle } from 'lucide-react';
import { Duck, DuckType, Particle, GameStats } from '../types';
import { CANVAS_WIDTH, CANVAS_HEIGHT, DUCK_CONFIG, GRAVITY, MAX_AMMO } from '../constants';
import { soundManager } from '../services/soundService';

interface GameProps {
  onGameOver: (score: number) => void;
}

export const Game: React.FC<GameProps> = ({ onGameOver }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const dimensionsRef = useRef({ width: 1920, height: 1080 });
  const [dimensions, setDimensions] = useState({ width: 1920, height: 1080 });
  const [isPaused, setIsPaused] = useState(false);
  const [stats, setStats] = useState<GameStats>({
    score: 0,
    round: 1,
    ducksHit: 0,
    ducksMissed: 0,
    ammo: MAX_AMMO,
    maxAmmo: MAX_AMMO,
    slowMoActive: false,
    slowMoTime: 0,
    level: 1,
  });

  const ducksRef = useRef<Duck[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const mouseRef = useRef({ x: 960, y: 540 });
  const requestRef = useRef<number>(null);
  const lastSpawnTime = useRef<number>(0);
  const spawnRate = useRef<number>(2000); // ms

  const [isReloading, setIsReloading] = useState(false);
  const [combo, setCombo] = useState(0);
  const [screenShake, setScreenShake] = useState(0);
  const birdsRef = useRef<{x: number, y: number, s: number, f: number}[]>(
    [...Array(5)].map(() => ({
      x: Math.random() * 1920,
      y: 50 + Math.random() * 150,
      s: 0.5 + Math.random() * 1,
      f: Math.random() * Math.PI * 2
    }))
  );

  const rainRef = useRef<{x: number, y: number, l: number, s: number}[]>(
    [...Array(60)].map(() => ({
        x: Math.random() * 1920,
        y: Math.random() * 1080,
        l: 15 + Math.random() * 15,
        s: 20 + Math.random() * 10
    }))
  );

  const isLightningRef = useRef(false);

  const spawnDuck = useCallback(() => {
    const currentStats = statsRef.current;
    const dims = dimensionsRef.current;
    const typeProb = Math.random();
    let type = DuckType.MALLARD;
    
    if (typeProb > 0.98) type = DuckType.DRONE;
    else if (typeProb > 0.95) type = DuckType.GOLDEN;
    else if (typeProb > 0.8) type = DuckType.TEAL;

    const config = DUCK_CONFIG[type];
    const isFromLeft = Math.random() > 0.5;
    
    // Spawn just slightly off-screen to avoid the "invisible miss" bug
    const x = isFromLeft ? -150 : dims.width + 150;
    const y = 150 + Math.random() * (dims.height * 0.45);
    
    const levelBonus = (currentStats.level - 1) * 0.3;
    const baseSpeed = config.speedRange[0] + Math.random() * (config.speedRange[1] - config.speedRange[0]);
    const speed = baseSpeed + levelBonus;

    const newDuck: Duck = {
      id: Math.random().toString(36),
      x,
      y,
      width: config.width,
      height: config.height,
      velocityX: isFromLeft ? speed : -speed,
      velocityY: (Math.random() - 0.5) * 3,
      type,
      isHit: false,
      isEscaped: false,
      fallSpeed: 0,
      frame: 0,
      direction: isFromLeft ? 1 : -1,
      points: config.points,
    };

    ducksRef.current.push(newDuck);
  }, []);

  const createExplosion = (x: number, y: number, color: string, isEnvironment = false) => {
    const count = isEnvironment ? 10 : 25;
    for (let i = 0; i < count; i++) {
      particlesRef.current.push({
        id: Math.random().toString(36),
        x,
        y,
        vx: (Math.random() - 0.5) * (isEnvironment ? 8 : 12),
        vy: (Math.random() - 0.5) * (isEnvironment ? 8 : 12),
        life: 1.0 + Math.random() * 0.5,
        color: isEnvironment ? color : (i % 3 === 0 ? '#ffffff' : color),
        size: (isEnvironment ? 1 : 2) + Math.random() * 4,
      });
    }
  };

  const handleShoot = useCallback(() => {
    if (!gameActiveRef.current || statsRef.current.ammo <= 0 || isReloading) {
        soundManager.playEmpty();
        return;
    }

    soundManager.playShoot();
    setStats(prev => ({ ...prev, ammo: prev.ammo - 1 }));
    setScreenShake(15); 

    let hit = false;
    const { x, y } = mouseRef.current;
    const dims = dimensionsRef.current;

    // Sort ducks by proximity to help with overlapping ducks
    const sortedDucks = [...ducksRef.current].sort((a, b) => {
        const distA = Math.hypot(a.x + a.width/2 - x, a.y + a.height/2 - y);
        const distB = Math.hypot(b.x + b.width/2 - x, b.y + b.height/2 - y);
        return distA - distB;
    });

    for (const duck of sortedDucks) {
      if (!duck.isHit && !duck.isEscaped) {
        // More generous hitbox (padding of 15px)
        const hitPadding = 15;
        if (
          x >= duck.x - hitPadding &&
          x <= duck.x + duck.width + hitPadding &&
          y >= duck.y - hitPadding &&
          y <= duck.y + duck.height + hitPadding
        ) {
          soundManager.playHit();
          duck.isHit = true;
          duck.velocityY = -8; 
          hit = true;
          createExplosion(duck.x + duck.width / 2, duck.y + duck.height / 2, DUCK_CONFIG[duck.type].color);
          
          if (duck.type === DuckType.DRONE) {
            soundManager.playSlowMo();
            setStats(prev => ({ 
              ...prev, 
              slowMoActive: true, 
              slowMoTime: 5000 // 5 seconds of slow mo
            }));
          }

          const comboBonus = Math.floor(duck.points * (combo * 0.15));
          const totalPoints = duck.points + comboBonus;
          
          setStats(prev => {
            const nextHits = prev.ducksHit + 1;
            const nextLevel = Math.floor(nextHits / 10) + 1; // Advance level every 10 hits
            return {
              ...prev,
              score: prev.score + totalPoints,
              ducksHit: nextHits,
              level: nextLevel,
              round: Math.floor(nextHits / 5) + 1
            };
          });
          setCombo(c => c + 1);
          break; // Hit one duck per shot max
        }
      }
    }

    if (!hit) {
      setCombo(0);
      // Environment Interaction
      if (y > dims.height * 0.85) {
        createExplosion(x, y, '#22d3ee', true); // Splash
      } else if (y > dims.height * 0.5) {
        createExplosion(x, y, '#1B4D3E', true); // Tree hits
      }
    }
  }, [isReloading]);

  const reload = useCallback(() => {
    if (isPaused || stats.ammo === stats.maxAmmo) return;
    soundManager.playReload();
    setStats(prev => ({ ...prev, ammo: prev.maxAmmo }));
    setCombo(0);
    setIsReloading(token => {
        // Flash isReloading to trigger any UI animations if they exist, 
        // but immediately allow shooting by keeping it false most of the time.
        // Or simply remove it if not needed.
        return false;
    });
  }, [stats.ammo, stats.maxAmmo]);

  const restartGame = useCallback(() => {
    setStats({
      score: 0,
      round: 1,
      ducksHit: 0,
      ducksMissed: 0,
      ammo: MAX_AMMO,
      maxAmmo: MAX_AMMO,
      slowMoActive: false,
      slowMoTime: 0,
      level: 1,
    });
    ducksRef.current = [];
    particlesRef.current = [];
    setIsPaused(false);
    gameActiveRef.current = true;
    lastSpawnTime.current = 0;
    setCombo(0);
    setScreenShake(0);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
        setIsPaused(prev => !prev);
        return;
      }
      if (isPaused) return;
      if (e.key === 'r' || e.key === 'R') reload();
      if (e.key === ' ') handleShoot();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [reload, handleShoot, isPaused]);

  const [time, setTime] = useState(0);
  const statsRef = useRef<GameStats>(stats);
  useEffect(() => {
    statsRef.current = stats;
  }, [stats]);

  const lastTimeRef = useRef<number>(0);
  const gameActiveRef = useRef<boolean>(true);

  const update = (timeMs: number) => {
    if (!gameActiveRef.current || isPaused) return;
    
    // Calculate proper frame-independent delta time (normalized to 60fps)
    if (!lastTimeRef.current) {
        lastTimeRef.current = timeMs;
        return;
    }
    const frameDelta = (timeMs - lastTimeRef.current) / 16.667;
    lastTimeRef.current = timeMs;
    
    // Cap delta to prevent massive jumps (e.g. after tab blur)
    const dt = (statsRef.current.slowMoActive ? 0.3 : 1) * Math.min(frameDelta, 2);

    const currentStats = statsRef.current;
    setTime(timeMs / 1000);
    if (screenShake > 0) setScreenShake(prev => prev * 0.9);

    if (currentStats.slowMoActive) {
      setStats(prev => {
        const nextTime = Math.max(0, prev.slowMoTime - 16);
        return { 
          ...prev, 
          slowMoTime: nextTime, 
          slowMoActive: nextTime > 0 
        };
      });
    }

    // Update Distant Birds
    birdsRef.current.forEach(bird => {
      bird.x = (bird.x + bird.s * dt) % (dimensionsRef.current.width + 100);
      bird.f += 0.1 * dt;
    });

    // Update Rain
    rainRef.current.forEach(p => {
        p.y = (p.y + p.s * dt) % dimensionsRef.current.height;
        p.x = (p.x + dt * 2) % dimensionsRef.current.width;
    });

    // Chance for Lightning
    if (!currentStats.slowMoActive && Math.random() < 0.002) {
        isLightningRef.current = true;
        setTimeout(() => { isLightningRef.current = false; }, 50);
        setTimeout(() => {
            isLightningRef.current = true;
            setTimeout(() => { isLightningRef.current = false; }, 100);
        }, 150);
    }

    // Spawn Ducks
    if (timeMs - lastSpawnTime.current > spawnRate.current) {
      spawnDuck();
      lastSpawnTime.current = timeMs;
      // Spawn rate based on level: gets slightly faster as levels increase
      spawnRate.current = Math.max(500, 2000 - (currentStats.level * 100));
    }

    // Update Ducks
    ducksRef.current = ducksRef.current.filter(duck => {
      if (duck.isHit) {
        duck.velocityY += GRAVITY * dt;
        duck.y += duck.velocityY * dt;
        // Hit ducks that fall below screen are simply removed without counting as missed
        if (duck.y > dimensionsRef.current.height + 100) return false;
      } else {
        duck.x += duck.velocityX * dt;
        duck.y += duck.velocityY * dt;
        duck.frame += 0.1 * dt;

        if (Math.random() < 0.02 * dt) duck.velocityY = (Math.random() - 0.5) * 4;

        // Keep flying ducks within vertical play area
        const topBound = 100;
        const bottomBound = dimensionsRef.current.height * 0.75;
        
        if (duck.y < topBound) {
            duck.y = topBound;
            duck.velocityY = Math.abs(duck.velocityY) * 0.8;
        } else if (duck.y > bottomBound) {
            duck.y = bottomBound;
            duck.velocityY = -Math.abs(duck.velocityY) * 0.8;
        }

        // Only count as missed if it actually leaves the horizontal area
        // Shrink the escape margin to catch missed ducks faster
        if (duck.x < -300 || duck.x > dimensionsRef.current.width + 300 || duck.y < -400) {
            if (!duck.isEscaped) {
                soundManager.playQuack();
                setStats(prev => ({ ...prev, ducksMissed: prev.ducksMissed + 1 }));
                duck.isEscaped = true;
            }
            return false;
        }
      }
      return true;
    });

    // Update Particles
    particlesRef.current = particlesRef.current.filter(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.1; // Gravity on feathers
      p.vx *= 0.98; // Air resistance
      p.life -= 0.015;
      return p.life > 0;
    });

    // Check Game Over
    if (currentStats.ducksMissed >= 10) {
      gameActiveRef.current = false;
      ducksRef.current = [];
      onGameOver(currentStats.score);
      return;
    }

    draw();
  };

  const draw = () => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, dimensionsRef.current.width, dimensionsRef.current.height);
    
    // Lightning Flash Effect
    if (isLightningRef.current) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.fillRect(0, 0, dimensionsRef.current.width, dimensionsRef.current.height);
    }

    // Draw Rain
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 1;
    rainRef.current.forEach(p => {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + 2, p.y + p.l);
        ctx.stroke();
    });

    // Draw Distant Birds
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1;
    birdsRef.current.forEach(bird => {
      ctx.beginPath();
      const wing = Math.sin(bird.f) * 5;
      ctx.moveTo(bird.x - 10, bird.y + wing);
      ctx.lineTo(bird.x, bird.y);
      ctx.lineTo(bird.x + 10, bird.y + wing);
      ctx.stroke();
    });

    // Draw Particles (Draw below ducks)
    particlesRef.current.forEach(p => {
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.life * 5);
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    ctx.globalAlpha = 1.0;

    // Draw Ducks
    ducksRef.current.forEach(duck => {
      ctx.save();
      ctx.translate(duck.x + duck.width / 2, duck.y + duck.height / 2);
      if (duck.direction === -1) ctx.scale(-1, 1);
      
      if (duck.isHit) {
        ctx.rotate(duck.frame * 0.2); 
        ctx.translate(0, Math.sin(duck.frame * 5) * 5); 
      }
      
      const wingCycle = Math.sin(duck.frame * 3);
      const wingAngle = wingCycle * 0.8;
      const headBob = Math.sin(duck.frame * 2) * 4;
      
      // --- DRONE VISUAL ---
      if (duck.type === DuckType.DRONE) {
        ctx.fillStyle = '#333';
        ctx.beginPath();
        ctx.roundRect(-40, -10, 80, 20, 5);
        ctx.fill();
        
        // Rotors
        const rotorSpin = duck.frame * 10;
        ctx.strokeStyle = 'rgba(231, 76, 60, 0.5)';
        ctx.lineWidth = 2;
        [[-35, -5], [35, -5], [-35, 5], [35, 5]].forEach(([rx, ry]) => {
          ctx.beginPath();
          ctx.moveTo(rx - Math.cos(rotorSpin) * 15, ry - Math.sin(rotorSpin) * 15);
          ctx.lineTo(rx + Math.cos(rotorSpin) * 15, ry + Math.sin(rotorSpin) * 15);
          ctx.stroke();
        });

        // Red Lens
        ctx.fillStyle = '#e74c3c';
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#e74c3c';
        ctx.beginPath();
        ctx.arc(25, 0, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        
        ctx.restore();
        return;
      }
      
      // Shadow (relative)
      ctx.fillStyle = 'rgba(0,0,0,0.1)';
      ctx.beginPath();
      ctx.ellipse(0, duck.height * 1.1, duck.width * 0.4, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      // --- BACK WING ---
      ctx.save();
      ctx.translate(-10, -5);
      ctx.rotate(-wingAngle * 0.5);
      ctx.fillStyle = duck.type === DuckType.MALLARD ? '#3d2b1f' : '#2c3e50';
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, duck.width * 0.35, duck.height * 0.5, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.globalAlpha = 1.0;

      // --- TAIL ---
      ctx.fillStyle = duck.type === DuckType.MALLARD ? '#1a1a1a' : '#2c3e50';
      ctx.beginPath();
      ctx.moveTo(-duck.width/2.5, 5);
      ctx.lineTo(-duck.width * 0.8, -duck.height * 0.2 + Math.sin(duck.frame)*4);
      ctx.lineTo(-duck.width/3, -duck.height/4);
      ctx.fill();

      // --- BODY ---
      if (duck.type === DuckType.GOLDEN) {
        ctx.shadowBlur = 30;
        ctx.shadowColor = '#f1c40f';
      }
      
      const bodyColor = DUCK_CONFIG[duck.type].color;
      ctx.fillStyle = bodyColor;
      // Main rounded body
      ctx.beginPath();
      ctx.ellipse(0, 0, duck.width / 2, duck.height / 2.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Chest/Belly highlight
      ctx.fillStyle = duck.type === DuckType.MALLARD ? '#f0f0f0' : 'rgba(255,255,255,0.1)';
      ctx.beginPath();
      ctx.ellipse(8, 8, duck.width/3.5, duck.height/6, 0.2, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.shadowBlur = 0;

      // --- FRONT WING ---
      ctx.save();
      ctx.translate(-5, -5);
      ctx.rotate(wingAngle);
      ctx.fillStyle = duck.type === DuckType.MALLARD ? '#5d4037' : (duck.type === DuckType.TEAL ? '#3498db' : '#f39c12');
      ctx.beginPath();
      ctx.ellipse(0, 0, duck.width * 0.3, duck.height * 0.6, 0.2, 0, Math.PI * 2);
      ctx.fill();
      
      // Feather detail
      ctx.strokeStyle = 'rgba(0,0,0,0.15)';
      ctx.lineWidth = 1.5;
      for(let i=0; i<3; i++) {
        ctx.beginPath();
        ctx.moveTo(5, -10 + i*10);
        ctx.lineTo(-15, -20 + i*15);
        ctx.stroke();
      }
      ctx.restore();

      // --- NECK & HEAD ---
      ctx.save();
      ctx.translate(duck.width / 2.5, -duck.height / 3.5 + headBob);
      
      // Neck
      const headColor = duck.type === DuckType.MALLARD ? '#006400' : bodyColor;
      ctx.fillStyle = headColor;
      ctx.beginPath();
      ctx.rotate(-0.2);
      ctx.roundRect(-10, 0, 18, 30, 8);
      ctx.fill();

      // White collar for Mallard
      if (duck.type === DuckType.MALLARD) {
        ctx.fillStyle = 'white';
        ctx.fillRect(-10, 15, 18, 4);
      }

      // Head
      ctx.beginPath();
      ctx.arc(0, -5, duck.height / 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Eye
      ctx.fillStyle = 'black';
      ctx.beginPath();
      ctx.arc(6, -8, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'white';
      ctx.beginPath();
      ctx.arc(7.5, -9.5, 1, 0, Math.PI * 2);
      ctx.fill();

      // Beak
      ctx.fillStyle = '#f1c40f';
      ctx.beginPath();
      ctx.moveTo(10, -8);
      ctx.quadraticCurveTo(30, -10, 30, -5);
      ctx.quadraticCurveTo(30, 0, 10, -2);
      ctx.closePath();
      ctx.fill();
      
      // Beak line
      ctx.strokeStyle = 'rgba(0,0,0,0.2)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(12, -5);
      ctx.lineTo(28, -5);
      ctx.stroke();
      
      ctx.restore();

      ctx.restore();
    });

    // --- TACTICAL HUD TARGET LOCKING ---
    ducksRef.current.forEach(duck => {
        if (duck.isHit || duck.isEscaped) return;
        
        const centerX = duck.x + duck.width/2;
        const centerY = duck.y + duck.height/2;
        const dist = Math.sqrt(
            Math.pow(mouseRef.current.x - centerX, 2) + 
            Math.pow(mouseRef.current.y - centerY, 2)
        );
        
        const detectionRange = 200;
        if (dist < detectionRange) {
            const alpha = Math.max(0, 1 - dist / detectionRange);
            ctx.save();
            
            // Connecting line from crosshair to target
            ctx.beginPath();
            ctx.strokeStyle = `rgba(34, 211, 238, ${alpha * 0.2})`;
            ctx.setLineDash([5, 5]);
            ctx.moveTo(mouseRef.current.x, mouseRef.current.y);
            ctx.lineTo(centerX, centerY);
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.translate(centerX, centerY);
            ctx.strokeStyle = `rgba(34, 211, 238, ${alpha * 0.8})`;
            ctx.lineWidth = 1.5;
            
            // Corner brackets with dynamic sizing and pulse
            const pulse = Math.sin(Date.now() / 150) * 3;
            const s = (duck.width / 1.5) + 15 + pulse;
            const l = 12;
            
            // Draw four corners
            [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => {
                ctx.beginPath();
                ctx.moveTo(sx * (s - l), sy * s);
                ctx.lineTo(sx * s, sy * s);
                ctx.lineTo(sx * s, sy * (s - l));
                ctx.stroke();
            });
            
            // Tagging Info Plate
            const plateW = 95;
            const plateH = 35;
            ctx.fillStyle = `rgba(10, 31, 31, ${alpha * 0.7})`;
            ctx.beginPath();
            ctx.roundRect(s + 5, -s, plateW, plateH, 4);
            ctx.fill();
            ctx.strokeStyle = `rgba(34, 211, 238, ${alpha * 0.4})`;
            ctx.stroke();
            
            ctx.fillStyle = `rgba(34, 211, 238, ${alpha})`;
            ctx.font = 'bold 9px "JetBrains Mono", monospace';
            ctx.fillText(`${duck.type}`, s + 10, -s + 12);
            ctx.font = '7px "JetBrains Mono", monospace';
            ctx.fillText(`ID: ${duck.id.slice(0,6).toUpperCase()}`, s + 10, -s + 20);
            ctx.fillText(`RANGE: ${Math.round(dist * 0.5)}m`, s + 10, -s + 28);
            
            // Scanning progress bar if very close (locking effect)
            if (dist < 80) {
                ctx.fillStyle = 'rgba(34, 211, 238, 0.2)';
                ctx.fillRect(-s, s + 5, s * 2, 2);
                ctx.fillStyle = 'rgba(34, 211, 238, 0.8)';
                const lockProgress = (Math.sin(Date.now() / 100) + 1) / 2;
                ctx.fillRect(-s, s + 5, s * 2 * lockProgress, 2);
            }
            
            ctx.restore();
        }
    });

    // Custom Crosshair
    ctx.strokeStyle = '#22d3ee'; // cyan-400
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(mouseRef.current.x, mouseRef.current.y, 20, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(34, 211, 238, 0.4)';
    ctx.beginPath();
    ctx.moveTo(mouseRef.current.x - 35, mouseRef.current.y);
    ctx.lineTo(mouseRef.current.x + 35, mouseRef.current.y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(mouseRef.current.x, mouseRef.current.y - 35);
    ctx.lineTo(mouseRef.current.x, mouseRef.current.y + 35);
    ctx.stroke();

    ctx.fillStyle = '#ef4444'; // red-500
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#ef4444';
    ctx.beginPath();
    ctx.arc(mouseRef.current.x, mouseRef.current.y, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  };

  const updateRef = useRef<(timeMs: number) => void>(() => {});
  updateRef.current = update;

  useEffect(() => {
    // Handle resizing to keep canvas and game logic in sync with screen size
    const handleResize = () => {
      if (containerRef.current) {
        const { width, height } = containerRef.current.getBoundingClientRect();
        setDimensions({ width, height });
        dimensionsRef.current = { width, height };
        
        // Adjust background assets to match new dimensions
        rainRef.current = [...Array(60)].map(() => ({
            x: Math.random() * width,
            y: Math.random() * height,
            l: 15 + Math.random() * 15,
            s: 20 + Math.random() * 10
        }));
        
        birdsRef.current = [...Array(5)].map(() => ({
            x: Math.random() * width,
            y: 50 + Math.random() * 150,
            s: 0.5 + Math.random() * 1,
            f: Math.random() * Math.PI * 2
        }));
      }
    };

    const resizeObserver = new ResizeObserver(handleResize);
    if (containerRef.current) resizeObserver.observe(containerRef.current);

    const loop = (time: number) => {
      updateRef.current(time);
      requestRef.current = requestAnimationFrame(loop);
    };
    requestRef.current = requestAnimationFrame(loop);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      resizeObserver.disconnect();
    };
  }, []); // Only start once and stay alive

  const onMouseMove = (e: React.MouseEvent) => {
    if (isPaused) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    mouseRef.current = {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  return (
    <div ref={containerRef} className="relative w-full h-full flex flex-col items-center justify-center bg-black cursor-none overflow-hidden">
      {/* Background Ambience Layer */}
      <div className="absolute inset-0 bg-[#0A1F1F] opacity-50 z-0 bg-geometric" />

      {/* HUD Content (Layered over the scene) */}
      <div className="absolute top-8 left-8 right-8 flex justify-between items-start pointer-events-none z-30">
        <div className="flex flex-col gap-1">
          <span className="text-cyan-400 text-[10px] font-bold uppercase tracking-[0.3em] opacity-80">Tactical Score</span>
          <div className="flex items-baseline gap-3">
            <span className="text-5xl font-black text-white tracking-tighter italic">{stats.score.toLocaleString()}</span>
            <span className="text-sm text-white/40 font-light italic uppercase">Pts</span>
          </div>
        </div>
        
        <div className="hud-panel px-8 py-3 rounded-xl flex flex-col items-center shadow-2xl bg-white/5 border border-white/10 backdrop-blur-md min-w-[120px]">
          <span className="text-[9px] text-white/40 uppercase tracking-[0.4em] font-semibold mb-1">Level</span>
          <span className="text-3xl text-cyan-400 font-black tracking-tight uppercase italic">{stats.level.toString().padStart(2, '0')}</span>
        </div>

        <div className="flex flex-col items-end gap-1 text-right">
          <div className="flex items-center gap-4 mb-2 pointer-events-auto">
            <button 
              onClick={() => setIsPaused(!isPaused)}
              className="px-3 py-1 bg-white/5 border border-white/10 rounded font-bold text-[9px] uppercase tracking-widest text-cyan-400 hover:bg-cyan-400/20 transition-colors"
            >
              {isPaused ? 'Resume' : 'Pause'}
            </button>
            <button 
              onClick={restartGame}
              className="px-3 py-1 bg-white/5 border border-white/10 rounded font-bold text-[9px] uppercase tracking-widest text-red-400 hover:bg-red-400/20 transition-colors"
            >
              Restart
            </button>
          </div>
          <span className="text-red-500 text-[10px] font-bold uppercase tracking-[0.3em] opacity-80">Round {stats.round}</span>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_#22c55e]"></div>
            <span className="text-xl font-bold text-white/90 tracking-tight uppercase italic leading-none">Scanning</span>
          </div>
        </div>
      </div>

      {/* Main Tactical Surface (Filling Screen) */}
      <div className="relative group overflow-hidden w-full h-full bg-black">
        {/* Background Scene (Geometric Balance style) */}
        <div className="absolute inset-0 z-0 bg-gradient-to-b from-[#1C3D5A] via-[#2D5A27] to-[#142D14]">
            {/* Mountains - Still/Deep Parallax */}
            <div 
                className="absolute bottom-[15%] w-full h-[400px] flex items-end justify-around opacity-15 pointer-events-none transition-transform duration-700 ease-out"
                style={{ transform: `translateX(${(mouseRef.current.x - dimensions.width/2) * 0.005}px)` }}
            >
                <div className="w-[500px] h-[300px] bg-[#0A1F1F]" style={{ clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)' }}></div>
                <div className="w-[600px] h-[400px] bg-[#0A1F1F] -ml-24" style={{ clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)' }}></div>
                <div className="w-[450px] h-[250px] bg-[#0A1F1F] -ml-40" style={{ clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)' }}></div>
            </div>

            {/* Midground Trees - Medium Parallax + Sway */}
            <div 
                className="absolute bottom-[5%] w-full flex items-end opacity-40 pointer-events-none transition-transform duration-300 ease-out"
                style={{ transform: `translateX(${(mouseRef.current.x - dimensions.width/2) * 0.03}px)` }}
            >
                <div 
                    className="flex-1 h-40 bg-[#1B4D3E] rounded-t-[100px] origin-bottom transition-transform"
                    style={{ transform: `skewX(${Math.sin(time) * 2}deg)` }}
                ></div>
                <div 
                    className="flex-1 h-60 bg-[#1B4D3E] rounded-t-[120px] -mx-10 shadow-2xl relative z-10 origin-bottom"
                    style={{ transform: `skewX(${Math.cos(time) * 3}deg)` }}
                ></div>
                <div 
                    className="flex-1 h-44 bg-[#1B4D3E] rounded-t-[100px] origin-bottom"
                    style={{ transform: `skewX(${Math.sin(time + 1) * 2.5}deg)` }}
                ></div>
            </div>

            {/* Ground - Foreground Parallax */}
            <div 
                className="absolute bottom-0 w-full h-[10%] bg-[#142D14] border-t border-white/5 z-2"
                style={{ transform: `translateX(${(mouseRef.current.x - dimensions.width/2) * 0.05}px)` }}
            >
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
            </div>
        </div>
        
        {/* Canvas Layer */}
        <div 
            style={{ 
                transform: `translate(${(Math.random() - 0.5) * screenShake}px, ${(Math.random() - 0.5) * screenShake}px)` 
            }}
            className="relative z-10 w-full h-full"
        >
            <canvas
                ref={canvasRef}
                width={dimensions.width}
                height={dimensions.height}
                onMouseMove={onMouseMove}
                onMouseDown={handleShoot}
                className="w-full h-full object-cover"
            />
        </div>

        {/* Pause Overlay */}
        {isPaused && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
            <div className="flex flex-col items-center">
              <span className="text-cyan-400 text-6xl font-black italic tracking-tighter mb-4 animate-pulse">PAUSED</span>
              <div className="flex gap-4">
                <button 
                  onClick={() => setIsPaused(false)}
                  className="px-8 py-3 bg-cyan-500 text-black font-black uppercase tracking-widest hover:bg-cyan-400 transition-colors rounded"
                >
                  Return to Combat
                </button>
                <button 
                  onClick={restartGame}
                  className="px-8 py-3 bg-white/10 text-white border border-white/20 font-black uppercase tracking-widest hover:bg-white/20 transition-colors rounded"
                >
                  Reset Op
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Effects Layers */}
        <div className={`absolute inset-0 z-15 vignette pointer-events-none transition-colors duration-500 ${stats.slowMoActive ? 'bg-cyan-500/10' : ''}`} />
        <div className="absolute inset-0 z-15 scanline pointer-events-none opacity-20" />

        {/* Slow Mo Indicator */}
        {stats.slowMoActive && (
          <div className="absolute top-32 left-1/2 -translate-x-1/2 z-40 bg-cyan-500/20 backdrop-blur-md border border-cyan-400/50 px-6 py-2 rounded-full flex items-center gap-3 animate-pulse">
            <Zap className="text-cyan-400 fill-cyan-400" size={16} />
            <span className="text-cyan-400 font-black italic tracking-widest text-xs uppercase">Tactical Overclock Active</span>
            <div className="h-1 w-24 bg-white/10 rounded-full overflow-hidden">
              <div 
                className="h-full bg-cyan-400" 
                style={{ width: `${(stats.slowMoTime / 5000) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Combo HUD */}
        {combo > 1 && (
            <motion.div 
                key={combo}
                initial={{ scale: 0.5, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none flex flex-col items-center"
            >
                <div className="flex items-center gap-4">
                    <div className="h-[2px] w-12 bg-gradient-to-r from-transparent to-cyan-400"></div>
                    <span className="text-8xl font-black text-cyan-400 italic tracking-tighter drop-shadow-[0_0_20px_rgba(34,211,238,0.8)]">
                        {combo}x
                    </span>
                    <div className="h-[2px] w-12 bg-gradient-to-l from-transparent to-cyan-400"></div>
                </div>
                <span className="text-cyan-400/60 font-black tracking-[0.5em] uppercase text-xs -mt-2 italic">Precision Streak</span>
            </motion.div>
        )}

        <div className="absolute bottom-8 left-8 right-8 flex justify-between items-end pointer-events-none z-30">
          <div className="flex gap-6 items-end">
            <div className="flex gap-2">
              {[...Array(stats.maxAmmo)].map((_, i) => (
                <div
                  key={i}
                  className={`w-2.5 h-8 rounded-full transition-all duration-300 ${
                    i < stats.ammo 
                      ? 'bg-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.6)]' 
                      : 'bg-white/5 h-4 opacity-20'
                  }`}
                />
              ))}
            </div>
            <div className="flex flex-col mb-1">
                <span className="text-[9px] text-white/30 font-bold uppercase tracking-widest">Ammunition</span>
                <span className="text-xl text-white font-black tracking-tight">{stats.ammo} Shells</span>
                {isReloading && (
                    <div className="text-[10px] text-cyan-400 font-bold uppercase animate-pulse">Reloading...</div>
                )}
            </div>
          </div>

          <div className="flex flex-col items-center gap-2">
            <div className="flex gap-1">
              {[...Array(10)].map((_, i) => (
                <div
                  key={i}
                  className={`w-3.5 h-3.5 rounded-sm transition-all border border-white/5 ${
                    i < stats.ducksMissed ? 'bg-red-500/80 shadow-[0_0_12px_#ef4444]' : 'bg-white/5'
                  }`}
                />
              ))}
            </div>
            <span className="text-[9px] text-white/30 font-medium uppercase tracking-[0.4em]">Damage Threshold</span>
          </div>

          <div className="flex flex-col items-end gap-1 text-right">
             <div className="flex items-center gap-2 mb-1">
                <span className="text-[9px] text-white/40 uppercase tracking-widest font-black">Stability Index</span>
             </div>
             <div className="h-1.5 w-48 bg-white/5 rounded-full overflow-hidden border border-white/5 p-[1px]">
                <motion.div 
                    initial={{ width: '100%' }}
                    animate={{ width: `${Math.max(0, 100 - (stats.ducksMissed * 10))}%` }}
                    className="h-full bg-gradient-to-r from-cyan-600 to-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.5)] rounded-full"
                />
             </div>
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="mt-8 flex gap-12 items-center opacity-40 text-[10px] font-bold uppercase tracking-[0.4em]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center border border-white/20 bg-white/5">M1</div>
          <span>Engage</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center border border-white/20 bg-white/5">R</div>
          <span>Refill</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center border border-white/20 bg-white/5">ESC</div>
          <span>Pause</span>
        </div>
        <div className="flex items-center gap-3 text-cyan-400">
            <AlertCircle size={12} />
            <span>Modern Tactical HUD v2.04</span>
        </div>
      </div>
    </div>
  );
};
