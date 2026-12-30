import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { storyboard, accentColor, ratio } = await req.json();

    const prompt = `Buatkan komponen React Remotion sederhana (TypeScript) bernama VideoComposition untuk rasio ${ratio} dengan warna aksen ${accentColor}.
Gunakan Sequence dan AbsoluteFill dari 'remotion'.
Data storyboard:
${JSON.stringify(storyboard, null, 2)}

Balas HANYA dengan kode TSX bersih tanpa penjelasan tambahan.`;

    const ollamaRes = await fetch('http://localhost:11434/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'qwen2.5-coder:7b',
        prompt,
        stream: false,
      }),
    });

    const data = await ollamaRes.json();
    return NextResponse.json({ code: data.response });
  } catch (err) {
    return NextResponse.json(
      { error: 'Gagal menghubungi Ollama (qwen2.5-coder:7b).' },
      { status: 500 }
    );
  }
}