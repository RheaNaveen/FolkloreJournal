import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const app = express();
app.use(express.json({ limit: '15mb' }));

interface ScannedBillItem {
  name: string;
  qty: number;
  price: number;
}

interface ScannedBillResult {
  restaurantName: string;
  billDate: string;
  address: string;
  city: string;
  items: ScannedBillItem[];
  taxes: number;
  subtotal: number;
  total: number;
}

app.post('/api/scan-bill', async (req: Request, res: Response) => {
  try {
    const { imageBase64, mimeType } = req.body as {
      imageBase64?: string;
      mimeType?: string;
    };

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error:
          'Bill scanning requires GEMINI_API_KEY to be configured in Settings > Secrets.',
      });
      return;
    }

    if (!imageBase64 || typeof imageBase64 !== 'string') {
      res.status(400).json({ error: 'Please provide a receipt image to scan.' });
      return;
    }

    const cleanedBase64 = imageBase64.includes(',')
      ? imageBase64.split(',')[1]
      : imageBase64;
    const resolvedMime =
      typeof mimeType === 'string' && mimeType.startsWith('image/')
        ? mimeType
        : 'image/jpeg';

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: [
        {
          type: 'image',
          mime_type: resolvedMime,
          data: cleanedBase64,
        },
        {
          type: 'text',
          text:
            'Extract all restaurant or cafe bill details from this receipt image. Return structured JSON with restaurantName, billDate (formatted like "14 Dec 2026"), address, city, items (each with name, qty as integer >= 1, price as unit numeric value without currency symbol), taxes (numeric total taxes + service charge), subtotal (numeric), and total (numeric). If a field is unclear, make your best reading or use empty string / 0.',
        },
      ],
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            restaurantName: { type: 'string' },
            billDate: { type: 'string' },
            address: { type: 'string' },
            city: { type: 'string' },
            items: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  qty: { type: 'integer' },
                  price: { type: 'number' },
                },
                required: ['name', 'qty', 'price'],
              },
            },
            taxes: { type: 'number' },
            subtotal: { type: 'number' },
            total: { type: 'number' },
          },
          required: ['restaurantName', 'billDate', 'address', 'city', 'items', 'taxes', 'subtotal', 'total'],
        },
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({
        error: 'Could not read any bill details from this image. Try a clearer photo.',
      });
      return;
    }

    const parsed = JSON.parse(rawText) as ScannedBillResult;
    const items = Array.isArray(parsed.items)
      ? parsed.items
          .filter((item) => item && typeof item.name === 'string' && item.name.trim())
          .map((item) => ({
            name: item.name.trim(),
            qty: Math.max(1, Math.round(Number(item.qty) || 1)),
            price: Math.max(0, Math.round(Number(item.price) || 0)),
          }))
      : [];

    const computedSubtotal = items.reduce((sum, i) => sum + i.qty * i.price, 0);
    const taxes = Math.max(0, Math.round(Number(parsed.taxes) || 0));

    res.json({
      restaurantName: parsed.restaurantName || '',
      billDate: parsed.billDate || '',
      address: parsed.address || '',
      city: parsed.city || '',
      items,
      taxes,
      subtotal: computedSubtotal,
      total: computedSubtotal + taxes,
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Unexpected error while scanning bill.';
    console.error('[scan-bill] Error:', message);
    res.status(500).json({ error: `Bill scan failed: ${message}` });
  }
});

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true });
});

async function start() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Forklore server listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
