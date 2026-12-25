/**
 * EMR Smart DOC - Medical Document Annotation & Drawing Engine
 * Handles high-resolution smooth drawing, doctor signatures, text notes, and stamp placement
 */

class AnnotationCanvasEngine {
  constructor(canvasElement, containerElement) {
    this.canvas = canvasElement;
    this.container = containerElement;
    this.ctx = this.canvas.getContext('2d');

    this.currentTool = 'pen'; // 'pen', 'eraser', 'text', 'image'
    this.currentColor = '#0044cc';
    this.lineWidth = 2;
    this.eraserWidth = 20;
    this.eraserOpacity = 1.0;
    this.textFont = 'Sarabun';
    this.textSize = 16;
    this.textColor = '#0f172a';
    this.isDrawing = false;
    this.points = [];

    // Undo / Redo History
    this.history = [];
    this.redoStack = [];
    this.maxHistory = 30;

    this.zoomScale = 1.0;

    this.init();
  }

  init() {
    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());

    // Pointer events for desktop mouse and tablet / iPad Apple Pencil & Touch
    this.canvas.addEventListener('pointerdown', (e) => this.handlePointerDown(e));
    this.canvas.addEventListener('pointermove', (e) => this.handlePointerMove(e));
    this.canvas.addEventListener('pointerup', (e) => this.handlePointerUp(e));
    this.canvas.addEventListener('pointercancel', (e) => this.handlePointerUp(e));

    this.saveState();
  }

  resizeCanvas() {
    const logicalW = this.container.offsetWidth;
    const logicalH = this.container.offsetHeight;
    if (logicalW === 0 || logicalH === 0) return;

    const dpr = window.devicePixelRatio || 1;
    const targetW = Math.round(logicalW * dpr);
    const targetH = Math.round(logicalH * dpr);

    // Skip if already matched to prevent unnecessary redraw/blur
    if (this.canvas.width === targetW && this.canvas.height === targetH) return;

    // Save previous drawing if exists
    let tempCanvas = null;
    if (this.canvas.width > 0 && this.canvas.height > 0) {
      tempCanvas = document.createElement('canvas');
      tempCanvas.width = this.canvas.width;
      tempCanvas.height = this.canvas.height;
      tempCanvas.getContext('2d').drawImage(this.canvas, 0, 0);
    }

    this.canvas.width = targetW;
    this.canvas.height = targetH;
    this.canvas.style.width = `${logicalW}px`;
    this.canvas.style.height = `${logicalH}px`;

    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (tempCanvas) {
      this.ctx.drawImage(tempCanvas, 0, 0, logicalW, logicalH);
    }
  }

  getCoordinates(e) {
    const rect = this.canvas.getBoundingClientRect();
    const logicalW = this.canvas.offsetWidth || rect.width || 1;
    const logicalH = this.canvas.offsetHeight || rect.height || 1;
    const scaleX = rect.width ? (logicalW / rect.width) : 1;
    const scaleY = rect.height ? (logicalH / rect.height) : 1;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  }

  setTool(tool) {
    this.currentTool = tool;
  }

  setColor(color) {
    this.currentColor = color;
  }

  setLineWidth(width) {
    this.lineWidth = width;
  }

  setEraserSize(sizeName) {
    if (sizeName === 'small') this.eraserWidth = 12;
    else if (sizeName === 'medium') this.eraserWidth = 26;
    else if (sizeName === 'large') this.eraserWidth = 55;
  }

  setEraserOpacity(opacity) {
    this.eraserOpacity = opacity;
  }

  setTextProperties(font, size, color) {
    if (font) this.textFont = font;
    if (size) this.textSize = size;
    if (color) this.textColor = color;
  }

  handlePointerDown(e) {
    e.preventDefault();
    const pos = this.getCoordinates(e);

    if (this.currentTool === 'text') {
      if (typeof window.openDocTextModal === 'function') {
        window.openDocTextModal(pos.x, pos.y);
      } else {
        this.promptAndAddText(pos.x, pos.y);
      }
      return;
    }

    this.isDrawing = true;
    this.points = [pos];

    this.ctx.beginPath();
    this.ctx.moveTo(pos.x, pos.y);

    if (this.currentTool === 'eraser') {
      this.ctx.globalCompositeOperation = 'destination-out';
      this.ctx.globalAlpha = this.eraserOpacity;
      this.ctx.lineWidth = this.eraserWidth;
      this.ctx.lineCap = 'round';
      this.ctx.lineJoin = 'round';
    } else {
      this.ctx.globalCompositeOperation = 'source-over';
      this.ctx.globalAlpha = 1.0;
      this.ctx.strokeStyle = this.currentColor;
      this.ctx.lineWidth = this.lineWidth;
      this.ctx.lineCap = 'round';
      this.ctx.lineJoin = 'round';
    }
  }

  handlePointerMove(e) {
    if (!this.isDrawing) return;
    e.preventDefault();

    const pos = this.getCoordinates(e);
    this.points.push(pos);

    if (this.points.length > 2) {
      const p1 = this.points[this.points.length - 2];
      const p2 = this.points[this.points.length - 1];
      const midPoint = {
        x: (p1.x + p2.x) / 2,
        y: (p1.y + p2.y) / 2
      };
      this.ctx.quadraticCurveTo(p1.x, p1.y, midPoint.x, midPoint.y);
      this.ctx.stroke();
    }
  }

  handlePointerUp(e) {
    if (!this.isDrawing) return;
    if (this.points.length <= 2 && this.points[0]) {
      const p = this.points[0];
      this.ctx.lineTo(p.x + 0.1, p.y + 0.1);
      this.ctx.stroke();
    }
    this.isDrawing = false;
    this.ctx.closePath();
    this.ctx.globalCompositeOperation = 'source-over';
    this.ctx.globalAlpha = 1.0;
    this.saveState();
  }

  promptAndAddText(x, y) {
    const text = prompt('พิมพ์ข้อความ/หมายเหตุทางการแพทย์:', 'ผลการตรวจปกติ');
    if (!text) return;

    this.ctx.save();
    this.ctx.font = `600 ${this.textSize}px ${this.textFont}, Sarabun, Prompt, sans-serif`;
    this.ctx.fillStyle = this.textColor;
    this.ctx.fillText(text, x, y);
    this.ctx.restore();

    this.saveState();
  }

  stampDoctorApproval(x, y) {
    this.ctx.save();
    this.ctx.translate(x, y);
    this.ctx.rotate(-4 * Math.PI / 180);

    // Outer Rectangle Box
    this.ctx.strokeStyle = '#0044cc';
    this.ctx.lineWidth = 2.5;
    this.ctx.fillStyle = 'rgba(0, 68, 204, 0.06)';
    this.ctx.fillRect(-85, -35, 170, 70);
    this.ctx.strokeRect(-85, -35, 170, 70);

    // Inner Stamp Border
    this.ctx.setLineDash([4, 2]);
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(-80, -30, 160, 60);
    this.ctx.setLineDash([]);

    // Stamp Texts
    this.ctx.fillStyle = '#0044cc';
    this.ctx.font = 'bold 10px Sarabun, sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('EMR Smart DOC CLINICAL SYSTEM', 0, -14);

    this.ctx.font = 'bold 16px Prompt, sans-serif';
    this.ctx.fillText('แพทย์ตรวจแล้ว ✓', 0, 8);

    const now = new Date();
    const dateStr = `${now.getDate().toString().padStart(2, '0')}/${(now.getMonth() + 1).toString().padStart(2, '0')}/2569`;
    this.ctx.font = '10px Sarabun, sans-serif';
    this.ctx.fillText(`ว.45892 • ${dateStr}`, 0, 22);

    this.ctx.restore();
  }

  insertDoctorSignature(dataUrl, targetX = null, targetY = null) {
    const img = new Image();
    img.onload = () => {
      this.ctx.save();
      const x = targetX || (this.canvas.width / (2 * (window.devicePixelRatio || 1)) + 120);
      const y = targetY || (this.canvas.height / (window.devicePixelRatio || 1) - 180);
      this.ctx.drawImage(img, x, y, 140, 60);
      this.ctx.restore();
      this.saveState();
    };
    img.src = dataUrl;
  }

  saveState() {
    if (this.history.length >= this.maxHistory) {
      this.history.shift();
    }
    this.history.push(this.canvas.toDataURL());
    this.redoStack = [];
  }

  undo() {
    if (this.history.length <= 1) return;
    const current = this.history.pop();
    this.redoStack.push(current);

    const prevStateUrl = this.history[this.history.length - 1];
    this.restoreImage(prevStateUrl);
  }

  redo() {
    if (this.redoStack.length === 0) return;
    const nextStateUrl = this.redoStack.pop();
    this.history.push(nextStateUrl);
    this.restoreImage(nextStateUrl);
  }

  restoreImage(dataUrl) {
    const img = new Image();
    img.onload = () => {
      const dpr = window.devicePixelRatio || 1;
      this.ctx.clearRect(0, 0, this.canvas.width / dpr, this.canvas.height / dpr);
      this.ctx.drawImage(img, 0, 0, this.canvas.width / dpr, this.canvas.height / dpr);
    };
    img.src = dataUrl;
  }

  clear() {
    const dpr = window.devicePixelRatio || 1;
    this.ctx.clearRect(0, 0, this.canvas.width / dpr, this.canvas.height / dpr);
    this.saveState();
  }
}
