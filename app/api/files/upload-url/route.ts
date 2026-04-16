import { getUploadUrl } from '@/lib/r2';
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getUserById } from '@/lib/db';

export async function POST(request: NextRequest) {
  const session = await auth();

  if (!session || !session.user?.id) {
    return NextResponse.json(
      { success: false, error: 'Unauthorized' },
      { status: 401 }
    );
  }

  try {
    const { fileName, contentType, fileSize } = await request.json();

    if (!fileName || !contentType) {
      return NextResponse.json(
        { success: false, error: 'Missing fileName or contentType' },
        { status: 400 }
      );
    }

    // Check storage quota
    const user = await getUserById(session.user.id);
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    const availableStorage = user.storage_limit - user.storage_used;
    if (fileSize && fileSize > availableStorage) {
      return NextResponse.json(
        { success: false, error: 'Insufficient storage quota' },
        { status: 413 }
      );
    }

    const timestamp = Date.now();
    const userId = session.user.id.substring(0, 8); // First 8 chars of user ID for path
    const key = `users/${userId}/${timestamp}-${fileName}`;
    const uploadUrl = await getUploadUrl(key, contentType);

    return NextResponse.json({
      success: true,
      uploadUrl,
      key,
      fileName,
    });
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to generate upload URL' },
      { status: 500 }
    );
  }
}
