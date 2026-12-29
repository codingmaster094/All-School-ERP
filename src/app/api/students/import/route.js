import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/permissions';
import { verifyOrigin } from '@/lib/auth';
import { csvImportSchema, createStudentSchema } from '@/validations/student';
import { createStudentWithEnrollment } from '@/server/services/studentService';

export async function POST(req) {
  if (!verifyOrigin(req)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const { user, errorResponse } = await requireRole(['admin']);
  if (errorResponse) return errorResponse;

  const body = await req.json().catch(() => null);
  const parsed = csvImportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Validation failed' }, { status: 400 });
  }

  const lines = parsed.data.csvText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines.length < 2) {
    return NextResponse.json({ error: 'CSV must include header and at least one row' }, { status: 400 });
  }

  const headers = lines[0].split(',').map((h) => h.trim());
  const preview = [];
  const errors = [];
  const validRows = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',').map((c) => c.trim());
    const rowObj = {};
    headers.forEach((h, idx) => {
      rowObj[h] = cols[idx] || '';
    });

    const rowValidation = createStudentSchema.safeParse({
      ...rowObj,
      classId: rowObj.classId || parsed.data.classId,
      section: rowObj.section || parsed.data.section,
    });

    if (!rowValidation.success) {
      errors.push({
        row: i + 1,
        error: rowValidation.error.issues[0]?.message || 'Invalid row',
      });
    } else {
      validRows.push(rowValidation.data);
      preview.push({ row: i + 1, ...rowValidation.data });
    }
  }

  if (parsed.data.previewOnly) {
    return NextResponse.json({ preview, errors, validCount: validRows.length });
  }

  let imported = 0;
  for (const row of validRows) {
    await createStudentWithEnrollment(user.schoolId, row);
    imported++;
  }

  return NextResponse.json({ imported, errors });
}
