import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getFileById, deleteFile as dbDeleteFile } from '@/lib/db';
import { deleteFile as r2DeleteFile } from '@/lib/r2';

export async function DELETE(request: NextRequest) {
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

    // Verify file ownership
    const file = await getFileById(fileId);
    if (!file || file.user_id !== session.user.id) {
      return NextResponse.json(
        { success: false, error: 'File not found or unauthorized' },
        { status: 404 }
      );
    }

    // Delete from R2
    await r2DeleteFile(file.r2_key);

    // Mark as deleted in database (soft delete)
    await dbDeleteFile(fileId);

    return NextResponse.json({
      success: true,
      message: 'File deleted successfully',
    });
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete file' },
      { status: 500 }
    );
  }
}
