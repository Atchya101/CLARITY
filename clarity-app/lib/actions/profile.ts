'use server';

import { createClient } from '@/lib/supabase/server';
import { getAuthenticatedUser } from '@/lib/auth/helpers';
import { revalidatePath } from 'next/cache';

export async function updateProfile(formData: FormData) {
  const user = await getAuthenticatedUser();
  
  if (!user) {
    return { success: false, error: 'Authentication required' };
  }

  const supabase = await createClient();

  // Helper to parse comma-separated strings into arrays
  const parseArray = (str: string | null) => {
    if (!str) return [];
    return str.split(',').map(s => s.trim()).filter(Boolean);
  };

  const fullName = formData.get('full_name') as string | null;
  const dateOfBirth = formData.get('date_of_birth') as string | null;
  const sex = formData.get('sex') as string | null;
  const dietaryPreference = formData.get('dietary_preference') as string | null;
  const allergies = parseArray(formData.get('allergies') as string | null);
  const medications = parseArray(formData.get('medications') as string | null);
  const conditions = parseArray(formData.get('conditions') as string | null);

  const updates = {
    full_name: fullName,
    date_of_birth: dateOfBirth || null,
    sex: sex || null,
    dietary_preference: dietaryPreference || null,
    allergies,
    medications,
    conditions,
  };

  const { error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', user.id);

  if (error) {
    console.error('Error updating profile:', error);
    return { success: false, error: 'Failed to update profile. Please try again.' };
  }

  revalidatePath('/profile');
  return { success: true };
}
