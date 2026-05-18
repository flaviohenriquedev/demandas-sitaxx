import { getPool } from "@/lib/db/pool";

export type AdminUser = {
  id: string;
  email: string;
  password_hash: string;
  display_name: string;
  is_active: boolean;
};

export async function findActiveUserByEmail(
  email: string,
): Promise<AdminUser | null> {
  const pool = getPool();
  const result = await pool.query<AdminUser>(
    `SELECT id, email, password_hash, display_name, is_active
     FROM admin_users
     WHERE email = $1
       AND is_active = true
       AND deleted_at IS NULL
     LIMIT 1`,
    [email.toLowerCase().trim()],
  );
  return result.rows[0] ?? null;
}

export async function findActiveUserById(id: string): Promise<AdminUser | null> {
  const pool = getPool();
  const result = await pool.query<AdminUser>(
    `SELECT id, email, password_hash, display_name, is_active
     FROM admin_users
     WHERE id = $1
       AND is_active = true
       AND deleted_at IS NULL
     LIMIT 1`,
    [id],
  );
  return result.rows[0] ?? null;
}
