
'use client';

import { useEffect, useRef, useState } from 'react';

interface BubbleData {
  address: string;
  balance: string;
  percentage: number;
  value: number;
  label: string;
}

interface BubbleChartProps {
  data: BubbleData[];
  tokenSymbol: string;
}

interface Bubble {
  x: number;
  y: number;
  radius: number;
  data: BubbleData;
  vx: number;
  vy: number;
  color: string;
}

export default function BubbleChart({ data, tokenSymbol }: BubbleChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hoveredBubble, setHoveredBubble] = useState<BubbleData | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const bubblesRef = useRef<Bubble[]>([]);
  const animationFrameRef = useRef<number>();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Color palette
    const colors = [
      '#3b82f6', '#06b6d4', '#8b5cf6', '#ec4899', 
      '#f59e0b', '#10b981', '#6366f1', '#14b8a6'
    ];

    // Initialize bubbles
    const maxPercentage = Math.max(...data.map(d => d.percentage));
    const minRadius = 20;
    const maxRadius = Math.min(canvas.width, canvas.height) * 0.15;

    bubblesRef.current = data.map((item, index) => {
      // Size based on percentage (logarithmic scale for better visualization)
      const normalizedSize = Math.log(item.percentage + 1) / Math.log(maxPercentage + 1);
      const radius = minRadius + (maxRadius - minRadius) * normalizedSize;

      return {
        x: Math.random() * (canvas.width - radius * 2) + radius,
        y: Math.random() * (canvas.height - radius * 2) + radius,
        radius,
        data: item,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        color: colors[index % colors.length]
      };
    });

    // Animation loop
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Update bubble positions
      bubblesRef.current.forEach(bubble => {
        bubble.x += bubble.vx;
        bubble.y += bubble.vy;

        // Bounce off walls
        if (bubble.x - bubble.radius < 0 || bubble.x + bubble.radius > canvas.width) {
          bubble.vx *= -1;
          bubble.x = Math.max(bubble.radius, Math.min(canvas.width - bubble.radius, bubble.x));
        }
        if (bubble.y - bubble.radius < 0 || bubble.y + bubble.radius > canvas.height) {
          bubble.vy *= -1;
          bubble.y = Math.max(bubble.radius, Math.min(canvas.height - bubble.radius, bubble.y));
        }

        // Bubble collision
        bubblesRef.current.forEach(otherBubble => {
          if (bubble === otherBubble) return;

          const dx = otherBubble.x - bubble.x;
          const dy = otherBubble.y - bubble.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          const minDist = bubble.radius + otherBubble.radius;

          if (distance < minDist) {
            const angle = Math.atan2(dy, dx);
            const targetX = bubble.x + Math.cos(angle) * minDist;
            const targetY = bubble.y + Math.sin(angle) * minDist;
            const ax = (targetX - otherBubble.x) * 0.05;
            const ay = (targetY - otherBubble.y) * 0.05;

            bubble.vx -= ax;
            bubble.vy -= ay;
            otherBubble.vx += ax;
            otherBubble.vy += ay;
          }
        });

        // Apply friction
        bubble.vx *= 0.99;
        bubble.vy *= 0.99;
      });

      // Draw bubbles
      bubblesRef.current.forEach(bubble => {
        // Shadow
        ctx.shadowColor = 'rgba(0, 0, 0, 0.1)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 4;

        // Draw bubble
        ctx.beginPath();
        ctx.arc(bubble.x, bubble.y, bubble.radius, 0, Math.PI * 2);
        ctx.fillStyle = bubble.color;
        ctx.fill();

        // Reset shadow
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;

        // Draw border
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Draw percentage text
        ctx.fillStyle = 'white';
        ctx.font = `bold ${Math.max(12, bubble.radius / 3)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const text = `${bubble.data.percentage.toFixed(1)}%`;
        ctx.fillText(text, bubble.x, bubble.y);
      });

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animate();

    // Mouse interaction
    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      setMousePos({ x: e.clientX, y: e.clientY });

      // Check if hovering over a bubble
      let found = false;
      for (const bubble of bubblesRef.current) {
        const dx = x - bubble.x;
        const dy = y - bubble.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < bubble.radius) {
          setHoveredBubble(bubble.data);
          canvas.style.cursor = 'pointer';
          found = true;
          break;
        }
      }

      if (!found) {
        setHoveredBubble(null);
        canvas.style.cursor = 'default';
      }
    };

    canvas.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      canvas.removeEventListener('mousemove', handleMouseMove);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [data]);

  return (
    <div className="relative w-full h-full">
      <canvas ref={canvasRef} className="w-full h-full" />
      
      {/* Tooltip */}
      {hoveredBubble && (
        <div
          className="fixed z-50 pointer-events-none"
          style={{
            left: mousePos.x + 15,
            top: mousePos.y + 15
          }}
        >
          <div className="bg-popover border border-border rounded-lg shadow-lg p-3 min-w-[200px]">
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Address</p>
              <p className="font-mono text-sm font-semibold break-all">
                {hoveredBubble.address.slice(0, 6)}...{hoveredBubble.address.slice(-4)}
              </p>
              <div className="pt-2 space-y-1">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">Balance</span>
                  <span className="font-mono text-sm font-semibold">
                    {parseFloat(hoveredBubble.balance).toLocaleString()} {tokenSymbol}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">Percentage</span>
                  <span className="text-sm font-bold text-blue-600">
                    {hoveredBubble.percentage.toFixed(4)}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
