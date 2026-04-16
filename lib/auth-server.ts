'use server';

import { getUserByEmail, createUser } from './db';

export async function ensureUserExists(email: string, name: string | null, image: string | null) {
  try {
    // Check if user exists
    let user = await getUserByEmail(email);
    
    // Create if doesn't exist
    if (!user) {
      user = await createUser(email, name || '', image || '');
    }
    
    return user;
  } catch (error) {
    console.error('Error ensuring user exists:', error);
    throw error;
  }
}
