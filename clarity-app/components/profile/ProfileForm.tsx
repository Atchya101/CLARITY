'use client';

import { useState } from 'react';
import { updateProfile } from '@/lib/actions/profile';
import { Loader2 } from 'lucide-react';

export default function ProfileForm({ profile, email }: { profile: any; email: string }) {
  const [isPending, setIsPending] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsPending(true);
    setMessage(null);

    const formData = new FormData(e.currentTarget);
    const result = await updateProfile(formData);

    if (result.success) {
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
      setIsEditing(false);
    } else {
      setMessage({ type: 'error', text: result.error || 'Something went wrong.' });
    }
    
    setIsPending(false);
  }

  if (!isEditing) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-medium text-gray-900">Personal Information</h2>
          <button
            onClick={() => setIsEditing(true)}
            className="px-4 py-2 text-sm font-medium text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors"
          >
            Edit Profile
          </button>
        </div>
        
        {message && (
          <div className={`p-4 rounded-lg text-sm ${message.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
            {message.text}
          </div>
        )}

        <div className="pb-6 border-b border-gray-100">
          <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-4">Account Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-gray-500 mb-1">Email</p>
              <p className="text-gray-900 font-medium">{email}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">Full Name</p>
              <p className="text-gray-900 font-medium">{profile?.full_name || 'Not provided'}</p>
            </div>
          </div>
        </div>

        <div className="pb-6 border-b border-gray-100">
          <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-4">Health Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-gray-500 mb-1">Date of Birth</p>
              <p className="text-gray-900">{profile?.date_of_birth ? new Date(profile.date_of_birth).toLocaleDateString() : 'Not provided'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">Sex</p>
              <p className="text-gray-900 capitalize">{profile?.sex?.replace(/_/g, ' ') || 'Not provided'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">Dietary Preference</p>
              <p className="text-gray-900 capitalize">{profile?.dietary_preference || 'Not provided'}</p>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-4">Medical History</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-gray-500 mb-1">Allergies</p>
              <ul className="list-disc pl-4 text-gray-900">
                {profile?.allergies?.length > 0 
                  ? profile.allergies.map((a: string, i: number) => <li key={i}>{a}</li>) 
                  : <li className="text-gray-400 list-none -ml-4">None listed</li>}
              </ul>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">Medications</p>
              <ul className="list-disc pl-4 text-gray-900">
                {profile?.medications?.length > 0 
                  ? profile.medications.map((m: string, i: number) => <li key={i}>{m}</li>) 
                  : <li className="text-gray-400 list-none -ml-4">None listed</li>}
              </ul>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">Conditions</p>
              <ul className="list-disc pl-4 text-gray-900">
                {profile?.conditions?.length > 0 
                  ? profile.conditions.map((c: string, i: number) => <li key={i}>{c}</li>) 
                  : <li className="text-gray-400 list-none -ml-4">None listed</li>}
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-medium text-gray-900">Edit Profile</h2>
        <div className="space-x-3 flex">
          <button
            type="button"
            onClick={() => setIsEditing(false)}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 flex items-center"
          >
            {isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
            Save Changes
          </button>
        </div>
      </div>

      {message && (
        <div className={`p-4 rounded-lg text-sm ${message.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
          {message.text}
        </div>
      )}

      <div className="space-y-4 pb-6 border-b border-gray-100">
        <h3 className="text-sm font-medium text-gray-700">Account Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="email" id="email" value={email} disabled className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-500" />
          </div>
          <div>
            <label htmlFor="full_name" className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <input type="text" id="full_name" name="full_name" defaultValue={profile?.full_name || ''} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-shadow" />
          </div>
        </div>
      </div>

      <div className="space-y-4 pb-6 border-b border-gray-100">
        <h3 className="text-sm font-medium text-gray-700">Health Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="date_of_birth" className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
            <input type="date" id="date_of_birth" name="date_of_birth" defaultValue={profile?.date_of_birth || ''} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-shadow" />
          </div>
          <div>
            <label htmlFor="sex" className="block text-sm font-medium text-gray-700 mb-1">Sex</label>
            <select id="sex" name="sex" defaultValue={profile?.sex || ''} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-shadow bg-white">
              <option value="">Prefer not to say</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label htmlFor="dietary_preference" className="block text-sm font-medium text-gray-700 mb-1">Dietary Preference</label>
            <select id="dietary_preference" name="dietary_preference" defaultValue={profile?.dietary_preference || ''} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-shadow bg-white">
              <option value="">None specified</option>
              <option value="omnivore">Omnivore</option>
              <option value="vegetarian">Vegetarian</option>
              <option value="vegan">Vegan</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-medium text-gray-700">Medical History <span className="text-xs font-normal text-gray-500">(comma-separated)</span></h3>
        <div className="grid grid-cols-1 gap-4">
          <div>
            <label htmlFor="allergies" className="block text-sm font-medium text-gray-700 mb-1">Allergies</label>
            <input type="text" id="allergies" name="allergies" defaultValue={profile?.allergies?.join(', ') || ''} placeholder="e.g. Peanuts, Penicillin" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-shadow" />
          </div>
          <div>
            <label htmlFor="medications" className="block text-sm font-medium text-gray-700 mb-1">Current Medications</label>
            <input type="text" id="medications" name="medications" defaultValue={profile?.medications?.join(', ') || ''} placeholder="e.g. Lisinopril, Metformin" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-shadow" />
          </div>
          <div>
            <label htmlFor="conditions" className="block text-sm font-medium text-gray-700 mb-1">Medical Conditions</label>
            <input type="text" id="conditions" name="conditions" defaultValue={profile?.conditions?.join(', ') || ''} placeholder="e.g. Type 2 Diabetes, Hypertension" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-shadow" />
          </div>
        </div>
      </div>
    </form>
  );
}
