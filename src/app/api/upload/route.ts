// src/app/api/upload/route.ts
// TODO: File upload is currently disabled for Vercel deployment
// Vercel serverless functions have read-only filesystem
// Need to migrate to external storage (Vercel Blob, Cloudinary, S3, etc.)

import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  return NextResponse.json(
    {
      error: "File upload is temporarily disabled. Please use external storage service.",
      message: "Vercel serverless functions do not support filesystem writes. Migrate to Vercel Blob, Cloudinary, or S3."
    },
    { status: 501 }
  );
}

/* Original implementation - commented out for Vercel deployment
import { prisma } from "@/lib/prisma";
import { randomUUID, createHash } from "crypto";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { Buffer } from "buffer";

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const file = formData.get("file") as File | null;

  if (!file) {
    return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const checksum = createHash("sha256").update(buffer).digest("hex");

  // Check if file with same checksum already exists
  const existingFile = await prisma.file.findUnique({
    where: { checksum },
  });

  if (existingFile) {
    // Return existing file instead of creating duplicate
    return NextResponse.json({
      fileId: existingFile.id,
      url: existingFile.url
    });
  }

  // Create uploads dir if missing
  const uploadDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadDir, { recursive: true });

  const originalName = file.name || "upload";
  const ext = originalName.includes(".")
    ? originalName.split(".").pop()
    : "bin";
  const fileName = `${randomUUID()}.${ext}`;
  const filePath = path.join(uploadDir, fileName);
  const url = `/uploads/${fileName}`;

  await writeFile(filePath, buffer);

  // Save in DB
  const dbFile = await prisma.file.create({
    data: {
      url,
      mimeType: file.type || "application/octet-stream",
      size: buffer.length,
      checksum,
    },
  });

  return NextResponse.json({ fileId: dbFile.id, url: dbFile.url });
}
*/
