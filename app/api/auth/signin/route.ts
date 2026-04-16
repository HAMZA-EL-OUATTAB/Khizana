import { NextRequest, NextResponse } from 'next/server';
import { ensureUserExists } from '@/lib/auth-server';

export async function POST(request: NextRequest) {
  try {
    const { email, name, image } = await request.json();

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    const user = await ensureUserExists(email, name, image);

    return NextResponse.json({ success: true, user });
  } catch (error) {
    console.error('Sign in error:', error);
    return NextResponse.json(
      { error: 'Failed to sign in' },
      { status: 500 }
    );
  }
}
