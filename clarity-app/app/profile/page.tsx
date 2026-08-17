import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getAuthenticatedUser } from '@/lib/auth/helpers';
import ProfileForm from '@/components/profile/ProfileForm';
import Link from 'next/link';
import { FileText, ChevronRight } from 'lucide-react';

export const metadata = {
  description: 'Your Clarity user profile.',
};

export default async function ProfilePage() {
  const user = await getAuthenticatedUser();
  
  if (!user) {
    redirect('/auth');
  }

  const supabase = await createClient();
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  const { data: reports } = await supabase
    .from('reports')
    .select('*')
    .eq('user_id', user.id)
    .order('uploaded_at', { ascending: false });

  return (
    <main className="max-w-4xl mx-auto px-6 py-12 space-y-8">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <h1 className="text-3xl font-display font-semibold mb-2 text-gray-900">Your Profile</h1>
        <p className="text-gray-500 mb-8">Manage your personal information and health details.</p>
        
        <ProfileForm profile={profile} email={user.email || ''} />
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <h2 className="text-xl font-medium text-gray-900 mb-6">Upload History</h2>
        
        {reports && reports.length > 0 ? (
          <div className="divide-y divide-gray-100">
            {reports.map((report) => (
              <div key={report.id} className="py-4 flex items-center justify-between group">
                <div className="flex items-start space-x-4">
                  <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-900">{report.original_filename}</h3>
                    <div className="flex items-center space-x-2 mt-1">
                      <p className="text-xs text-gray-500">
                        {new Date(report.uploaded_at).toLocaleDateString(undefined, { 
                          year: 'numeric', month: 'short', day: 'numeric', 
                          hour: '2-digit', minute: '2-digit' 
                        })}
                      </p>
                      <span className="text-gray-300">•</span>
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                        report.status === 'completed' ? 'bg-green-50 text-green-700' :
                        report.status === 'processing' ? 'bg-amber-50 text-amber-700' :
                        report.status === 'failed' ? 'bg-red-50 text-red-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                      </span>
                    </div>
                  </div>
                </div>
                
                {report.status === 'completed' && (
                  <Link 
                    href={`/report/${report.id}`}
                    className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </Link>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-200">
            <FileText className="w-8 h-8 text-gray-300 mx-auto mb-3" />
            <h3 className="text-sm font-medium text-gray-900 mb-1">No uploads yet</h3>
            <p className="text-sm text-gray-500 mb-4">You haven't uploaded any medical reports.</p>
            <Link 
              href="/upload" 
              className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Upload your first report
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
