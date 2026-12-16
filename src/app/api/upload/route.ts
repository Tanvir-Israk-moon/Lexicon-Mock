import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { newId } from "@/lib/ids";
import { ALLOWED, UPLOAD_DIR } from "@/lib/uploads";

const MAX_BYTES = 60 * 1024 * 1024;

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") return NextResponse.json({ error: "Only admins can upload files." }, { status: 403 });
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file received." }, { status: 400 });
  const ext = path.extname(file.name).toLowerCase();
  if (!ALLOWED[ext]) return NextResponse.json({ error: "Upload MP3, M4A, WAV, OGG, PNG, JPG, GIF or WEBP files only." }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "Files must be smaller than 60 MB." }, { status: 400 });
  await mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${newId()}${ext}`;
  await writeFile(path.join(UPLOAD_DIR, name), Buffer.from(await file.arrayBuffer()));
  return NextResponse.json({ url: `/api/files/${name}` });
}
