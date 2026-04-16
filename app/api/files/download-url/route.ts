import { getDownloadUrl } from '@/lib/r2';
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getFileById } from '@/lib/db';

export async function POST(request: NextRequest) {
  const session = await auth();

  if (!session || !session.user?.id) {
    return NextResponse.json(
      { success: false, error: 'Unauthorized' },
      { status: 401 }
    );
  }

  try {
    const { fileId } = await request.json();

    if (!fileId) {
      return NextResponse.json(
        { success: false, error: 'Missing fileId' },
        { status: 400 }
      );
    }

    // Verify file ownership or public access
    const file = await getFileById(fileId);
    if (!file || (file.user_id !== session.user.id && !file.is_public)) {
      return NextResponse.json(
        { success: false, error: 'File not found or unauthorized' },
        { status: 404 }
      );
    }

    const downloadUrl = await getDownloadUrl(file.r2_key);

    return NextResponse.json({
      success: true,
      downloadUrl,
    });
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to generate download URL' },
      { status: 500 }
    );
  }
}
