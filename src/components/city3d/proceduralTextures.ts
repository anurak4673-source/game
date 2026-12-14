import * as THREE from 'three';

/**
 * สร้าง Procedural CanvasTexture ภายในเครื่อง (ออฟไลน์ 100% ไม่ใช้ CDN)
 * เพื่อเพิ่มพื้นผิวสมจริงให้ถนน กระจกอาคาร แผงโซลาร์เซลล์ ผืนดิน และลานจอดเฮลิคอปเตอร์
 */
class ProceduralTextureCache {
  private cache = new Map<string, THREE.CanvasTexture>();

  private getOrCreate(
    key: string,
    width: number,
    height: number,
    draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
    repeat?: [number, number],
  ): THREE.CanvasTexture {
    const existing = this.cache.get(key);
    if (existing) return existing;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      draw(ctx, width, height);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    if (repeat) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeat[0], repeat[1]);
    }
    tex.needsUpdate = true;
    this.cache.set(key, tex);
    return tex;
  }

  public getAsphaltTexture(repeatX = 6, repeatY = 1): THREE.CanvasTexture {
    return this.getOrCreate(
      `asphalt-${repeatX}-${repeatY}`,
      128,
      128,
      (ctx, w, h) => {
        ctx.fillStyle = '#2b3544';
        ctx.fillRect(0, 0, w, h);
        // Subtle mineral aggregate speckles
        for (let i = 0; i < 900; i++) {
          const x = (i * 47) % w;
          const y = (i * 83) % h;
          const shade = i % 3 === 0 ? '#3b4759' : i % 3 === 1 ? '#1e2633' : '#475569';
          ctx.fillStyle = shade;
          ctx.fillRect(x, y, 2, 2);
        }
        // Subtle curb edge highlights
        ctx.fillStyle = 'rgba(203, 213, 225, 0.25)';
        ctx.fillRect(0, 0, w, 4);
        ctx.fillRect(0, h - 4, w, 4);
      },
      [repeatX, repeatY],
    );
  }

  public getWindowFacadeTexture(variant: 'residential' | 'office' | 'hospital' | 'dark'): THREE.CanvasTexture {
    return this.getOrCreate(`facade-${variant}`, 128, 128, (ctx, w, h) => {
      const bg =
        variant === 'office'
          ? '#0f2942'
          : variant === 'hospital'
            ? '#f1f5f9'
            : variant === 'dark'
              ? '#0b1324'
              : '#cbd5e1';
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const cols = 4;
      const rows = 4;
      const padX = 6;
      const padY = 6;
      const cellW = (w - padX * (cols + 1)) / cols;
      const cellH = (h - padY * (rows + 1)) / rows;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = padX + c * (cellW + padX);
          const y = padY + r * (cellH + padY);
          const seed = (r * 7 + c * 13) % 5;

          const grad = ctx.createLinearGradient(x, y, x, y + cellH);
          if (variant === 'office') {
            grad.addColorStop(0, seed === 0 ? '#7dd3fc' : '#38bdf8');
            grad.addColorStop(1, '#0369a1');
          } else if (variant === 'hospital') {
            grad.addColorStop(0, '#bae6fd');
            grad.addColorStop(1, '#60a5fa');
          } else if (variant === 'dark') {
            grad.addColorStop(0, seed < 2 ? '#6366f1' : '#1e293b');
            grad.addColorStop(1, seed < 2 ? '#38bdf8' : '#0f172a');
          } else {
            grad.addColorStop(0, seed === 1 ? '#fef08a' : '#bae6fd');
            grad.addColorStop(1, seed === 1 ? '#f59e0b' : '#38bdf8');
          }
          ctx.fillStyle = grad;
          ctx.fillRect(x, y, cellW, cellH);

          // Diagonal glass specular reflection
          ctx.fillStyle = 'rgba(255,255,255,0.22)';
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + cellW * 0.55, y);
          ctx.lineTo(x, y + cellH * 0.55);
          ctx.closePath();
          ctx.fill();

          // Window frame border
          ctx.strokeStyle = variant === 'office' ? '#1e3a5f' : '#64748b';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x, y, cellW, cellH);
        }
      }
    });
  }

  public getSolarPanelTexture(): THREE.CanvasTexture {
    return this.getOrCreate('solar-cells', 128, 128, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#1e3a8a');
      grad.addColorStop(0.5, '#1d4ed8');
      grad.addColorStop(1, '#172554');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Silicon cell grid
      ctx.strokeStyle = 'rgba(191, 219, 254, 0.72)';
      ctx.lineWidth = 2;
      for (let x = 0; x <= w; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y <= h; y += 21.3) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      // Fine silver busbars
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.35)';
      ctx.lineWidth = 1;
      for (let x = 16; x < w; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      // Metallic frame
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 5;
      ctx.strokeRect(2.5, 2.5, w - 5, h - 5);
    });
  }

  public getCorrugatedMetalTexture(): THREE.CanvasTexture {
    return this.getOrCreate(
      'corrugated-metal',
      64,
      64,
      (ctx, w, h) => {
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(0, 0, w, h);
        for (let x = 0; x < w; x += 8) {
          ctx.fillStyle = '#cbd5e1';
          ctx.fillRect(x, 0, 3, h);
          ctx.fillStyle = '#64748b';
          ctx.fillRect(x + 4, 0, 2, h);
        }
      },
      [4, 2],
    );
  }

  public getPlazaTileTexture(): THREE.CanvasTexture {
    return this.getOrCreate(
      'plaza-tiles',
      128,
      128,
      (ctx, w, h) => {
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(0, 0, w, h);
        for (let r = 0; r < 4; r++) {
          for (let c = 0; c < 4; c++) {
            ctx.fillStyle = (r + c) % 2 === 0 ? '#e2e8f0' : '#d5dde7';
            ctx.fillRect(c * 32 + 1, r * 32 + 1, 30, 30);
          }
        }
      },
      [4, 4],
    );
  }

  public getHelipadTexture(): THREE.CanvasTexture {
    return this.getOrCreate('helipad-h', 128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, 0, w, h);
      // Outer safety ring
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 52, 0, Math.PI * 2);
      ctx.stroke();
      // White H marking
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(38, 34, 12, 60);
      ctx.fillRect(78, 34, 12, 60);
      ctx.fillRect(38, 58, 52, 12);
    });
  }

  public getSoilFurrowsTexture(): THREE.CanvasTexture {
    return this.getOrCreate(
      'soil-furrows',
      128,
      128,
      (ctx, w, h) => {
        ctx.fillStyle = '#5c3f2e';
        ctx.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 16) {
          ctx.fillStyle = '#74503c';
          ctx.fillRect(0, y, w, 7);
          ctx.fillStyle = '#472f21';
          ctx.fillRect(0, y + 10, w, 4);
        }
      },
      [3, 3],
    );
  }

  public getWaterRippleTexture(): THREE.CanvasTexture {
    return this.getOrCreate(
      'water-ripples',
      128,
      128,
      (ctx, w, h) => {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
        for (let y = 10; y < h; y += 22) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
          ctx.fillRect((y * 3) % w, y, 36, 3);
          ctx.fillRect(((y * 7) + 48) % w, y + 9, 24, 2);
        }
      },
      [8, 2],
    );
  }
}

export const cityTextures = new ProceduralTextureCache();
