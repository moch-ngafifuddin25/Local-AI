import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const SKILLS_DIR = path.join(process.cwd(), 'skills');

export async function GET() {
  try {
    if (!fs.existsSync(SKILLS_DIR)) {
      fs.mkdirSync(SKILLS_DIR, { recursive: true });
    }
    const entries = fs.readdirSync(SKILLS_DIR, { withFileTypes: true });
    const skills = entries
      .filter((entry) => entry.isDirectory())
      .map((entry) => {
        const skillFile = path.join(SKILLS_DIR, entry.name, 'SKILL.md');
        return {
          id: entry.name,
          name: entry.name.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
          hasFile: fs.existsSync(skillFile),
        };
      })
      .filter((s) => s.hasFile);

    return NextResponse.json({ skills });
  } catch (err) {
    return NextResponse.json({ error: 'Gagal membaca folder skills' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { name, url } = await req.json();
    if (!name || !url) {
      return NextResponse.json({ error: 'Nama dan URL raw GitHub wajib diisi' }, { status: 400 });
    }

    const res = await fetch(url);
    if (!res.ok) throw new Error('Gagal mengunduh SKILL.md dari URL');
    const content = await res.text();

    const safeName = name.toLowerCase().replace(/[^a-z0-9-]/g, '-');
    const targetDir = path.join(SKILLS_DIR, safeName);
    fs.mkdirSync(targetDir, { recursive: true });
    fs.writeFileSync(path.join(targetDir, 'SKILL.md'), content, 'utf-8');

    return NextResponse.json({ success: true, id: safeName });
  } catch (err) {
    return NextResponse.json({ error: 'Gagal mengimpor skill dari GitHub' }, { status: 500 });
  }
}