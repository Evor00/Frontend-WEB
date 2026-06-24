import { cookies } from 'next/headers';
import { ApiResponse } from '@/types/product';
import { AuthUser } from '@/types/auth';
import NavbarClient from './NavbarClient';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

async function getCurrentUser(): Promise<AuthUser | null> {
  const token = (await cookies()).get('token')?.value;
  if (!token) return null;

  try {
    const res = await fetch(`${API_URL}/auth/me`, {
      headers: { Cookie: `token=${token}` },
      cache: 'no-store',
    });

    if (!res.ok) return null;

    const data: ApiResponse<AuthUser> = await res.json();
    return data.success ? data.data : null;
  } catch {
    return null;
  }
}

export default async function Navbar() {
  const user = await getCurrentUser();
  return <NavbarClient user={user} />;
}
