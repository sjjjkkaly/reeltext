import type { CaptionStyleConfig } from '@/types/caption';
import { applyTextCase, decorateWithEmoji, hexToRgba } from './captionStyleEngine';

interface DrawCaptionOptions {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  words: string[];
  activeWordIndex: number;
  style: CaptionStyleConfig;
  scaleFactor?: number;
}

/**
 * Renders styled captions onto a transparent Canvas2D surface matching the live preview across all 10 templates.
 */
export function drawCaptionFrameOnCanvas({
  ctx,
  width,
  height,
  words,
  activeWordIndex,
  style,
  scaleFactor = height / 1080,
}: DrawCaptionOptions): void {
  ctx.clearRect(0, 0, width, height);
  if (words.length === 0) return;

  const fontSize = Math.max(18, Math.round(style.fontSize * 1.45 * scaleFactor));
  const lineHeight = Math.round(fontSize * style.lineSpacing);
  const padX = Math.round(width * (style.marginHorizontal / 100));
  const maxTextWidth = Math.max(120, width - padX * 2);

  ctx.save();
  ctx.font = `${style.fontWeight} ${fontSize}px ${style.fontFamily}`;
  ctx.textBaseline = 'middle';

  // Wrap words into lines respecting maxTextWidth, wordsPerLine, and maxCharsPerLine
  const lines: { words: { text: string; globalIdx: number; width: number }[] }[] = [];
  let currentLine: { text: string; globalIdx: number; width: number }[] = [];
  let currentWidth = 0;
  let currentChars = 0;
  const spaceWidth = ctx.measureText(' ').width + style.letterSpacing * scaleFactor;

  words.forEach((rawWord, idx) => {
    const wordText = applyTextCase(rawWord, style.textTransform);
    const wordWidth = ctx.measureText(wordText).width;
    const extraSpace = currentLine.length > 0 ? spaceWidth : 0;
    const nextWidth = currentWidth + extraSpace + wordWidth;
    const nextChars = currentChars + (currentLine.length > 0 ? 1 : 0) + wordText.length;

    if (
      currentLine.length > 0 &&
      (nextWidth > maxTextWidth ||
        currentLine.length >= style.wordsPerLine ||
        nextChars > style.maxCharsPerLine)
    ) {
      lines.push({ words: currentLine });
      currentLine = [];
      currentWidth = 0;
      currentChars = 0;
    }

    currentLine.push({ text: wordText, globalIdx: idx, width: wordWidth });
    currentWidth += (currentLine.length > 1 ? spaceWidth : 0) + wordWidth;
    currentChars += (currentLine.length > 1 ? 1 : 0) + wordText.length;
  });

  if (currentLine.length > 0) {
    lines.push({ words: currentLine });
  }

  if (style.showEmojis && lines.length > 0) {
    const lastLine = lines[lines.length - 1];
    const lastWord = lastLine.words[lastLine.words.length - 1];
    const decorated = decorateWithEmoji(words.join(' '), true);
    const emojiPart = decorated.slice(words.join(' ').length).trim();
    if (emojiPart) {
      lastWord.text = `${lastWord.text} ${emojiPart}`;
      lastWord.width = ctx.measureText(lastWord.text).width;
    }
  }

  const totalBlockHeight = lines.length * lineHeight;
  const marginV = Math.round(height * (style.marginVertical / 100));

  let startY: number;
  if (style.position === 'top') {
    startY = marginV + lineHeight / 2;
  } else if (style.position === 'middle') {
    startY = height / 2 - totalBlockHeight / 2 + lineHeight / 2;
  } else {
    startY = height - marginV - totalBlockHeight + lineHeight / 2;
  }

  // Draw optional backdrop box behind caption block
  if (style.backgroundOpacity > 0) {
    const maxLineW = Math.max(
      ...lines.map(
        (line) =>
          line.words.reduce((acc, w) => acc + w.width, 0) +
          Math.max(0, line.words.length - 1) * spaceWidth,
      ),
    );
    const boxPadX = Math.round(fontSize * 0.45);
    const boxPadY = Math.round(fontSize * 0.28);
    const boxW = Math.min(width - padX, maxLineW + boxPadX * 2);
    const boxH = totalBlockHeight + boxPadY * 2;

    let boxX: number;
    if (style.alignment === 'left') {
      boxX = padX - boxPadX;
    } else if (style.alignment === 'right') {
      boxX = width - padX - boxW + boxPadX;
    } else {
      boxX = (width - boxW) / 2;
    }
    const boxY = startY - lineHeight / 2 - boxPadY;

    ctx.fillStyle = hexToRgba(style.backgroundColor, style.backgroundOpacity);
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, Math.round(12 * scaleFactor));
    ctx.fill();
  }

  const isNeon = style.templateId === 'neon';
  const isGradient = style.templateId === 'gradient';
  const isKaraoke = style.templateId === 'karaoke';
  const isPop = style.animation === 'pop';

  lines.forEach((line, lineIdx) => {
    const lineW =
      line.words.reduce((acc, w) => acc + w.width, 0) +
      Math.max(0, line.words.length - 1) * spaceWidth;

    let cursorX: number;
    if (style.alignment === 'left') {
      cursorX = padX;
    } else if (style.alignment === 'right') {
      cursorX = width - padX - lineW;
    } else {
      cursorX = (width - lineW) / 2;
    }

    const lineY = startY + lineIdx * lineHeight;

    for (const w of line.words) {
      const isActive = style.wordHighlight && w.globalIdx === activeWordIndex;

      ctx.save();
      const centerX = cursorX + w.width / 2;

      if (isActive && isPop) {
        ctx.translate(centerX, lineY);
        ctx.scale(1.1, 1.1);
        ctx.translate(-centerX, -lineY);
      }

      if (isActive && isKaraoke) {
        ctx.fillStyle = hexToRgba(style.highlightColor, 0.28);
        ctx.beginPath();
        ctx.roundRect(
          cursorX - 6 * scaleFactor,
          lineY - fontSize * 0.62,
          w.width + 12 * scaleFactor,
          fontSize * 1.24,
          Math.round(8 * scaleFactor),
        );
        ctx.fill();
      }

      if (style.shadowBlur > 0) {
        ctx.shadowColor = isNeon ? 'rgba(147, 51, 234, 0.95)' : style.shadowColor;
        ctx.shadowBlur = style.shadowBlur * scaleFactor;
        ctx.shadowOffsetY = isNeon ? 0 : 2 * scaleFactor;
      }

      if (style.outlineWidth > 0) {
        ctx.strokeStyle = style.outlineColor;
        ctx.lineWidth = style.outlineWidth * 2 * scaleFactor;
        ctx.lineJoin = 'round';
        ctx.strokeText(w.text, cursorX, lineY);
      }

      if (isActive) {
        ctx.fillStyle = style.highlightColor;
      } else if (isGradient) {
        const grad = ctx.createLinearGradient(cursorX, lineY - fontSize / 2, cursorX + w.width, lineY + fontSize / 2);
        grad.addColorStop(0, '#FFFFFF');
        grad.addColorStop(1, '#C4B5FD');
        ctx.fillStyle = grad;
      } else {
        ctx.fillStyle = style.textColor;
      }

      ctx.fillText(w.text, cursorX, lineY);
      ctx.restore();

      cursorX += w.width + spaceWidth;
    }
  });

  ctx.restore();
}
