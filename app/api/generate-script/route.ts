import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function POST(req: Request) {
  try {
    const { topic, skillId, ratio } = await req.json();

    let skillInstructions = 'Buat storyboard video pendek yang padat dan menarik.';
    if (skillId) {
      const skillPath = path.join(process.cwd(), 'skills', skillId, 'SKILL.md');
      if (fs.existsSync(skillPath)) {
        // Batasi panjang agar konteks model 7B-8B tetap ringan & cepat
        skillInstructions = fs.readFileSync(skillPath, 'utf-8').slice(0, 2500);
      }
    }

    const systemPrompt = `Anda adalah sutradara video AI profesional.
Ikuti aturan skill berikut:
${skillInstructions}

WAJIB balas HANYA dalam format JSON valid dengan struktur persis seperti ini:
{
  "title": "Judul singkat video",
  "scenes": [
    {
      "id": 1,
      "type": "Hook",
      "duration": 4,
      "caption": "Teks besar di layar (maks 7 kata)",
      "voiceover": "Narasi voiceover lengkap untuk adegan ini"
    }
  ]
}`;

    const ollamaRes = await fetch('http://localhost:11434/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'qwen3:8b',
        stream: false,
        format: 'json',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Buat storyboard rasio ${ratio} untuk topik: "${topic}"` },
        ],
      }),
    });

    const data = await ollamaRes.json();
    const parsed = JSON.parse(data.message.content);
    return NextResponse.json(parsed);
  } catch (err) {
    return NextResponse.json(
      { error: 'Gagal menghubungi Ollama (qwen3:8b). Pastikan Ollama sudah berjalan.' },
      { status: 500 }
    );
  }
}