import fs from 'fs/promises';
import path from 'path';

export async function parseResume(filePath: string): Promise<string> {
  const ext = path.extname(filePath).toLowerCase();
  const absolutePath = path.resolve(filePath);
  
  const buffer = await fs.readFile(absolutePath);

  if (ext === '.pdf') {
    const pdfModule = await import('pdf-parse');
    const pdfParse = (pdfModule as any).default || pdfModule;
    const data = await pdfParse(buffer);
    return data.text.trim();
  }

  if (ext === '.docx') {
    const mammoth = await import('mammoth');
    const result = await mammoth.extractRawText({ buffer });
    return result.value.trim();
  }

  if (ext === '.txt' || ext === '.md') {
    return buffer.toString('utf-8').trim();
  }

  throw new Error(`Unsupported file type: ${ext}. Supported: .pdf, .docx, .txt, .md`);
}
