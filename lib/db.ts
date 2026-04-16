import mysql from 'mysql2/promise';
import { v4 as uuidv4 } from 'uuid';

// Create connection pool
const pool = mysql.createPool({
  connectionLimit: 10,
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'khizana',
  waitForConnections: true,
  enableKeepAlive: true,
  keepAliveInitialDelayMs: 0,
});

export type User = {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  storage_used: number;
  storage_limit: number;
  theme: string;
  notifications_enabled: boolean;
  created_at: Date;
  updated_at: Date;
};

export type FileMetadata = {
  id: string;
  user_id: string;
  name: string;
  size: number;
  mime_type: string | null;
  r2_key: string;
  is_public: boolean;
  created_at: Date;
  updated_at: Date;
};

// User operations
export async function getUserById(id: string): Promise<User | null> {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.query('SELECT * FROM users WHERE id = ?', [id]);
    connection.release();
    return (rows as any[])[0] || null;
  } catch (error) {
    console.error('Error getting user:', error);
    throw error;
  }
}

export async function getUserByEmail(email: string): Promise<User | null> {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.query('SELECT * FROM users WHERE email = ?', [email]);
    connection.release();
    return (rows as any[])[0] || null;
  } catch (error) {
    console.error('Error getting user by email:', error);
    throw error;
  }
}

export async function createUser(email: string, name: string | null = null, image: string | null = null): Promise<User> {
  try {
    const id = uuidv4();
    const connection = await pool.getConnection();
    const storage_limit = 10 * 1024 * 1024 * 1024; // 10 GB default
    
    await connection.query(
      'INSERT INTO users (id, email, name, image, storage_limit) VALUES (?, ?, ?, ?, ?)',
      [id, email, name, image, storage_limit]
    );
    
    const user = await getUserById(id);
    connection.release();
    return user!;
  } catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
}

export async function updateUserStorageUsed(userId: string, newSize: number): Promise<void> {
  try {
    const connection = await pool.getConnection();
    await connection.query('UPDATE users SET storage_used = ? WHERE id = ?', [newSize, userId]);
    connection.release();
  } catch (error) {
    console.error('Error updating user storage:', error);
    throw error;
  }
}

export async function updateUserPreferences(userId: string, theme: string, notificationsEnabled: boolean): Promise<void> {
  try {
    const connection = await pool.getConnection();
    await connection.query(
      'UPDATE users SET theme = ?, notifications_enabled = ? WHERE id = ?',
      [theme, notificationsEnabled, userId]
    );
    connection.release();
  } catch (error) {
    console.error('Error updating user preferences:', error);
    throw error;
  }
}

// File operations
export async function createFile(
  userId: string,
  name: string,
  size: number,
  mimeType: string,
  r2Key: string
): Promise<FileMetadata> {
  try {
    const id = uuidv4();
    const connection = await pool.getConnection();
    
    await connection.query(
      'INSERT INTO files (id, user_id, name, size, mime_type, r2_key) VALUES (?, ?, ?, ?, ?, ?)',
      [id, userId, name, size, mimeType, r2Key]
    );
    
    connection.release();
    return getFileById(id) as Promise<FileMetadata>;
  } catch (error) {
    console.error('Error creating file:', error);
    throw error;
  }
}

export async function getFileById(id: string): Promise<FileMetadata | null> {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.query('SELECT * FROM files WHERE id = ? AND deleted_at IS NULL', [id]);
    connection.release();
    return (rows as any[])[0] || null;
  } catch (error) {
    console.error('Error getting file:', error);
    throw error;
  }
}

export async function getFilesByUserId(userId: string): Promise<FileMetadata[]> {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.query(
      'SELECT * FROM files WHERE user_id = ? AND deleted_at IS NULL ORDER BY created_at DESC',
      [userId]
    );
    connection.release();
    return rows as FileMetadata[];
  } catch (error) {
    console.error('Error getting user files:', error);
    throw error;
  }
}

export async function deleteFile(fileId: string): Promise<void> {
  try {
    const connection = await pool.getConnection();
    await connection.query('UPDATE files SET deleted_at = NOW() WHERE id = ?', [fileId]);
    connection.release();
  } catch (error) {
    console.error('Error deleting file:', error);
    throw error;
  }
}

export async function updateFilePublicStatus(fileId: string, isPublic: boolean): Promise<void> {
  try {
    const connection = await pool.getConnection();
    await connection.query('UPDATE files SET is_public = ? WHERE id = ?', [isPublic, fileId]);
    connection.release();
  } catch (error) {
    console.error('Error updating file public status:', error);
    throw error;
  }
}

// File sharing operations
export async function shareFile(fileId: string, sharedWithEmail: string, permission: string = 'view'): Promise<void> {
  try {
    const id = uuidv4();
    const connection = await pool.getConnection();
    
    await connection.query(
      'INSERT INTO file_shares (id, file_id, shared_with_email, permission) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE permission = ?',
      [id, fileId, sharedWithEmail, permission, permission]
    );
    
    connection.release();
  } catch (error) {
    console.error('Error sharing file:', error);
    throw error;
  }
}

export async function getFileShares(fileId: string): Promise<any[]> {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.query('SELECT * FROM file_shares WHERE file_id = ?', [fileId]);
    connection.release();
    return rows as any[];
  } catch (error) {
    console.error('Error getting file shares:', error);
    throw error;
  }
}
