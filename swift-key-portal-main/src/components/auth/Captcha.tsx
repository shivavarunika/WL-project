import React, { useState, useEffect, useRef } from 'react';
import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CaptchaProps {
  onChange: (value: string) => void;
  disabled?: boolean;
}

export const Captcha: React.FC<CaptchaProps> = ({ onChange, disabled = false }) => {
  const [captchaText, setCaptchaText] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const generateRandomText = (): string => {
    const characters = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return result;
  };

  const drawCaptcha = (text: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas dimensions
    canvas.width = 200;
    canvas.height = 60;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Background with gradient
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, '#f8f9fa');
    gradient.addColorStop(1, '#e9ecef');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Add noise lines
    ctx.strokeStyle = '#dee2e6';
    ctx.lineWidth = 1;
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.stroke();
    }

    // Add noise dots
    ctx.fillStyle = '#adb5bd';
    for (let i = 0; i < 30; i++) {
      ctx.beginPath();
      ctx.arc(
        Math.random() * canvas.width,
        Math.random() * canvas.height,
        Math.random() * 2,
        0,
        2 * Math.PI
      );
      ctx.fill();
    }

    // Draw text with variations
    ctx.font = 'bold 24px Arial, sans-serif';
    ctx.textBaseline = 'middle';
    
    const colors = ['#FF6B35', '#FF8C42', '#6B7280', '#374151', '#1F2937'];
    
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const x = 20 + i * 28;
      const y = 30 + (Math.random() - 0.5) * 10; // Random vertical offset
      const rotation = (Math.random() - 0.5) * 0.4; // Random rotation
      
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      
      // Random color
      ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
      ctx.fillText(char, 0, 0);
      
      ctx.restore();
    }

    // Add border
    ctx.strokeStyle = '#dee2e6';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, canvas.width, canvas.height);
  };

  const refreshCaptcha = () => {
    const newText = generateRandomText();
    setCaptchaText(newText);
    onChange(newText);
    setTimeout(() => drawCaptcha(newText), 100);
  };

  useEffect(() => {
    refreshCaptcha();
  }, []);

  return (
    <div className="captcha-container">
      <div className="flex items-center justify-between">
        <canvas
          ref={canvasRef}
          className="border border-ash-300 rounded bg-surface"
          style={{ 
            filter: disabled ? 'grayscale(100%) opacity(50%)' : 'none',
            cursor: disabled ? 'not-allowed' : 'default'
          }}
        />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={refreshCaptcha}
          disabled={disabled}
          className="captcha-refresh"
          title="Generate new captcha"
        >
          <RefreshCw className="w-4 h-4" />
        </Button>
      </div>
      <p className="text-xs text-muted-foreground mt-2 text-center">
        Click the refresh icon to generate a new captcha
      </p>
    </div>
  );
};