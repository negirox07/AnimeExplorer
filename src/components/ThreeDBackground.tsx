import { useEffect, useRef } from 'react';

interface ThreeDBackgroundProps {
  mode?: 'constellation' | 'warp';
}

export default function ThreeDBackground({ mode = 'constellation' }: ThreeDBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = 0;
    let height = 0;

    interface Particle {
      x: number;
      y: number;
      z: number; // Depth factor (0.5 to 3 in constellation, 1 to 1000 in warp)
      size: number;
      color: string;
      speedX: number;
      speedY: number;
      baseOpacity: number;
      // Coordinates for 3D perspective warp
      ox?: number;
      oy?: number;
    }

    let particles: Particle[] = [];
    // Adjust particle count for quality vs performance
    const maxParticles = mode === 'warp' ? 120 : 65;
    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };

    // Neon colors appropriate for an attractive anime dashboard
    const colors = [
      'rgba(147, 51, 234, ', // Purple
      'rgba(59, 130, 246, ', // Blue
      'rgba(236, 72, 153, ', // Pink
      'rgba(34, 197, 94, ',  // Emerald
    ];

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: entryWidth, height: entryHeight } = entry.contentRect;
        width = entryWidth;
        height = entryHeight;
        canvas.width = entryWidth;
        canvas.height = entryHeight;
        initParticles();
      }
    });

    resizeObserver.observe(container);

    const initParticles = () => {
      particles = [];
      for (let i = 0; i < maxParticles; i++) {
        if (mode === 'warp') {
          // Distributed in a 3D depth field centered on origin
          particles.push({
            x: 0,
            y: 0,
            z: Math.random() * 1000, // Z coordinate depth
            size: Math.random() * 1.5 + 1.0, // Base size
            color: colors[Math.floor(Math.random() * colors.length)],
            speedX: 0,
            speedY: 0,
            baseOpacity: Math.random() * 0.5 + 0.5,
            ox: (Math.random() - 0.5) * 1600, // Horizontal offset from center
            oy: (Math.random() - 0.5) * 1200, // Vertical offset from center
          });
        } else {
          // Standard constellation grid particle
          const z = Math.random() * 2.5 + 0.5;
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            z,
            size: (Math.random() * 2 + 1) * z,
            color: colors[Math.floor(Math.random() * colors.length)],
            speedX: (Math.random() * 0.4 - 0.2) / z,
            speedY: (Math.random() * 0.4 - 0.2) / z,
            baseOpacity: Math.random() * 0.4 + 0.2,
          });
        }
      }
    };

    // Track mouse position with lag for smooth movement
    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      mouse.targetX = e.clientX - rect.left - rect.width / 2;
      mouse.targetY = e.clientY - rect.top - rect.height / 2;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const rect = container.getBoundingClientRect();
        mouse.targetX = e.touches[0].clientX - rect.left - rect.width / 2;
        mouse.targetY = e.touches[0].clientY - rect.top - rect.height / 2;
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove);

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Smooth mouse interpolation
      mouse.x += (mouse.targetX - mouse.x) * 0.05;
      mouse.y += (mouse.targetY - mouse.y) * 0.05;

      // Check active theme
      const isDark = document.documentElement.classList.contains('dark');

      // Draw beautiful ambient backdrop glow
      const radialGlow = ctx.createRadialGradient(
        width / 2 + mouse.x * 0.1,
        height / 2 + mouse.y * 0.1,
        10,
        width / 2,
        height / 2,
        Math.max(width, height) * 0.7
      );

      if (isDark) {
        // Premium dark cosmic space colors
        radialGlow.addColorStop(0, '#0a0a14');
        radialGlow.addColorStop(0.5, '#030307');
        radialGlow.addColorStop(1, '#000000');
      } else {
        // Soft pastel lavender space colors for light mode
        radialGlow.addColorStop(0, '#f8fafc');
        radialGlow.addColorStop(0.5, '#eef2f6');
        radialGlow.addColorStop(1, '#e2e8f0');
      }
      
      ctx.fillStyle = radialGlow;
      ctx.fillRect(0, 0, width, height);

      if (mode === 'warp') {
        // ==========================================
        // 3D WARP SPEED HYPERDRIVE ANIMATION
        // ==========================================
        const cx = width / 2 + mouse.x * 0.15;
        const cy = height / 2 + mouse.y * 0.15;
        const fov = 350; // Focal length mapping for 3D projection
        const warpSpeed = 5.5; // Z decline per frame

        particles.forEach((p) => {
          // Move star closer in 3D depth (decline Z)
          const prevZ = p.z;
          p.z -= warpSpeed;

          // If star gets past viewport or is too close, recycle to back of field
          if (p.z <= 0 || !p.ox || !p.oy) {
            p.z = 1000;
            p.ox = (Math.random() - 0.5) * 1600;
            p.oy = (Math.random() - 0.5) * 1200;
            return;
          }

          // Project previous frame position
          const prevX = cx + (p.ox / prevZ) * fov;
          const prevY = cy + (p.oy / prevZ) * fov;

          // Project current frame position
          const finalX = cx + (p.ox / p.z) * fov;
          const finalY = cy + (p.oy / p.z) * fov;

          // Skip drawing if outside window bounds in previous step
          if (
            prevX < -100 ||
            prevX > width + 100 ||
            prevY < -100 ||
            prevY > height + 100
          ) {
            return;
          }

          // Use higher contrast color values for light theme
          let particleColorString = p.color;
          if (!isDark) {
            particleColorString = p.color
              .replace('147, 51, 234', '109, 40, 217') // Purple
              .replace('59, 130, 246', '29, 78, 216')   // Blue
              .replace('236, 72, 153', '190, 24, 74')   // Pink
              .replace('34, 197, 94', '21, 128, 61');   // Emerald
          }

          // Calculate visual size and line width based on proximity (depth)
          const distanceMultiplier = 1 - p.z / 1000; // 0 in back, 1 in front
          const strokeWidth = distanceMultiplier * 2.5 + p.size * 0.5;
          const starOpacity = distanceMultiplier * p.baseOpacity;

          // Draw the warp velocity streak line
          ctx.beginPath();
          ctx.moveTo(prevX, prevY);
          ctx.lineTo(finalX, finalY);
          
          ctx.strokeStyle = particleColorString + (isDark ? starOpacity : starOpacity * 0.75) + ')';
          ctx.lineWidth = strokeWidth;
          ctx.lineCap = 'round';
          ctx.stroke();
        });
      } else {
        // ==========================================
        // 3D CONSTELLATION GRID MODE
        // ==========================================
        particles.forEach((p) => {
          // Apply individual speed
          p.x += p.speedX;
          p.y += p.speedY;

          // Apply 3D mouse parallax offset depending on depth (z)
          const parallaxX = (mouse.x * p.z * 0.15);
          const parallaxY = (mouse.y * p.z * 0.15);

          let finalX = p.x + parallaxX;
          let finalY = p.y + parallaxY;

          // Re-wrap particles that float off the screen
          if (finalX < -50) p.x = width + 50;
          if (finalX > width + 50) p.x = -50;
          if (finalY < -50) p.y = height + 50;
          if (finalY > height + 50) p.y = -50;

          // Draw particle glow
          ctx.beginPath();
          ctx.arc(finalX, finalY, p.size, 0, Math.PI * 2);
          
          let particleColorString = p.color;
          if (!isDark) {
            particleColorString = p.color
              .replace('147, 51, 234', '109, 40, 217')
              .replace('59, 130, 246', '29, 78, 216')
              .replace('236, 72, 153', '190, 24, 74')
              .replace('34, 197, 94', '21, 128, 61');
          }

          ctx.fillStyle = particleColorString + (isDark ? p.baseOpacity : p.baseOpacity * 0.8) + ')';
          ctx.shadowBlur = isDark ? p.z * 6 : 0;
          ctx.shadowColor = particleColorString.replace(', ', ')');
          ctx.fill();
          ctx.shadowBlur = 0; // Reset shadow

          // Constellation connections
          particles.forEach((other) => {
            if (p === other) return;
            const otherFinalX = other.x + (mouse.x * other.z * 0.15);
            const otherFinalY = other.y + (mouse.y * other.z * 0.15);
            const dx = finalX - otherFinalX;
            const dy = finalY - otherFinalY;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < 110 && Math.abs(p.z - other.z) < 0.6) {
              const lineOpacity = (1 - dist / 110) * (isDark ? 0.12 : 0.08) * Math.min(p.baseOpacity, other.baseOpacity);
              ctx.beginPath();
              ctx.moveTo(finalX, finalY);
              ctx.lineTo(otherFinalX, otherFinalY);
              if (isDark) {
                ctx.strokeStyle = `rgba(147, 51, 234, ${lineOpacity})`;
              } else {
                ctx.strokeStyle = `rgba(99, 102, 241, ${lineOpacity})`;
              }
              ctx.lineWidth = 0.5 * p.z;
              ctx.stroke();
            }
          });
        });
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      resizeObserver.disconnect();
      cancelAnimationFrame(animationFrameId);
    };
  }, [mode]); // Re-init when mode changes

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full overflow-hidden -z-10 pointer-events-none"
      id="bg-3d-container"
    >
      <canvas ref={canvasRef} className="absolute inset-0 block w-full h-full" id="bg-3d-canvas" />
    </div>
  );
}
