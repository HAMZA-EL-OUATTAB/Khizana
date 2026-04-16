import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getFilesByUserId } from '@/lib/db';

export async function GET(request: NextRequest) {
  const session = await auth();

  if (!session || !session.user?.id) {
    return NextResponse.json(
      { success: false, error: 'Unauthorized' },
      { status: 401 }
    );
  }

  try {
    // Get files from database for authenticated user
    const files = await getFilesByUserId(session.user.id);

    // Map database files to frontend format
    const formattedFiles = files.map(file => ({
      key: file.r2_key,
      name: file.name,
      size: file.size,
      mimeType: file.mime_type,
      lastModified: file.created_at,
      isPublic: file.is_public,
    }));

    return NextResponse.json({
      success: true,
      files: formattedFiles,
      count: formattedFiles.length,
    });
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to list files' },
      { status: 500 }
    );
  }
}
