import type { DishEntry } from '../types';

export async function downloadDishReviewCard(dish: DishEntry): Promise<void> {
  const width = 960;
  const height = 1040;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Card background
  ctx.fillStyle = '#FFF5E9';
  ctx.fillRect(0, 0, width, height);

  // Inner white frame
  ctx.fillStyle = '#FFFFFF';
  roundRect(ctx, 48, 48, width - 96, height - 96, 28);
  ctx.fill();
  ctx.strokeStyle = '#EBE1D5';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Attempt loading dish image (fallback to warm panel if CORS blocks canvas export)
  const imgX = 96;
  const imgY = 96;
  const imgW = width - 192;
  const imgH = 440;
  let drewImg = false;

  try {
    const img = await loadImage(dish.imageUrl);
    ctx.save();
    roundRect(ctx, imgX, imgY, imgW, imgH, 18);
    ctx.clip();
    const scale = Math.max(imgW / img.width, imgH / img.height);
    const drawW = img.width * scale;
    const drawH = img.height * scale;
    ctx.drawImage(img, imgX + (imgW - drawW) / 2, imgY + (imgH - drawH) / 2, drawW, drawH);
    ctx.restore();
    drewImg = true;
  } catch {
    drewImg = false;
  }

  if (!drewImg) {
    ctx.fillStyle = '#F9EFE3';
    roundRect(ctx, imgX, imgY, imgW, imgH, 18);
    ctx.fill();
    ctx.fillStyle = '#F26B55';
    ctx.font = '600 44px "Open Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(dish.name, width / 2, imgY + imgH / 2 + 12);
    ctx.textAlign = 'left';
  }

  // Rating badge pill
  ctx.fillStyle = '#FFEED9';
  const verdictLabel =
    dish.orderAgain === 'Definitely'
      ? 'Definitely again'
      : dish.orderAgain === 'Maybe'
        ? 'Maybe again'
        : 'Never again';
  const badgeText = `${dish.rating.toFixed(1)} ★  ·  ${verdictLabel}`;
  ctx.font = '600 24px "Open Sans", sans-serif';
  const badgeW = ctx.measureText(badgeText).width + 44;
  roundRect(ctx, 96, 578, badgeW, 50, 25);
  ctx.fill();
  ctx.fillStyle = '#281900';
  ctx.fillText(badgeText, 118, 611);

  // Price
  ctx.fillStyle = '#393B48';
  ctx.font = '500 34px "Spline Sans Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`₹${dish.price}`, width - 96, 614);
  ctx.textAlign = 'left';

  // Dish Name
  ctx.fillStyle = '#393B48';
  ctx.font = '700 48px "Open Sans", sans-serif';
  ctx.fillText(dish.name, 96, 696);

  // Place & City
  ctx.fillStyle = '#5C5D6C';
  ctx.font = '400 26px "Open Sans", sans-serif';
  ctx.fillText(`${dish.placeName}  ·  ${dish.city}  ·  ${dish.dateLabel}`, 96, 742);

  // Quote
  ctx.fillStyle = '#393B48';
  ctx.font = '400 30px "Open Sans", sans-serif';
  wrapText(ctx, `"${dish.shortQuote || dish.notes}"`, 96, 804, width - 192, 42, 2);

  // Footer divider
  ctx.strokeStyle = '#EBE1D5';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(96, 902);
  ctx.lineTo(width - 96, 902);
  ctx.stroke();

  // Brand mark
  ctx.fillStyle = '#F26B55';
  ctx.font = '700 30px "Open Sans", sans-serif';
  ctx.fillText('Forklore', 96, 948);

  ctx.fillStyle = '#5C5D6C';
  ctx.font = '400 22px "Open Sans", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('Every bite has a story.', width - 96, 946);

  const link = document.createElement('a');
  link.download = `${dish.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-review.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number
) {
  const words = text.split(' ');
  let line = '';
  let lineCount = 0;
  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + ' ';
    if (ctx.measureText(testLine).width > maxWidth && i > 0) {
      lineCount += 1;
      if (lineCount >= maxLines) {
        ctx.fillText(line.trim() + '…', x, y);
        return;
      }
      ctx.fillText(line.trim(), x, y);
      line = words[i] + ' ';
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line.trim(), x, y);
}
