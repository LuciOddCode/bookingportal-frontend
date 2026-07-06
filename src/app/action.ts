'use server'

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import apiClient from '@/lib/apiClient';

export async function registerUser(formData: FormData) {
  const name = formData.get('name') as string || '';
  const email = formData.get('email') as string || '';
  const password = formData.get('password') as string || '';

  const nameParts = name.trim().split(/\s+/);
  const firstName = nameParts[0] || '';
  const lastName = nameParts.slice(1).join(' ') || '';

  let success = false;
  try {
    const response = await apiClient.post('/api/public/register', {
      firstName,
      lastName,
      email,
      password,
    });

    if (response.data.success) {
      const { accessToken } = response.data.data;
      const cookieStore = await cookies();
      cookieStore.set('accessToken', accessToken, {
        path: '/',
        maxAge: 3600 * 24, // 1 day
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
      });
      success = true;
    } else {
      throw new Error(response.data.error || 'Registration failed');
    }
  } catch (error: any) {
    const errorMsg = error.response?.data?.error || error.message || 'Registration failed';
    throw new Error(errorMsg);
  }

  if (success) {
    redirect('/');
  }
}