import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile } from './hooks/useQueries';
import Layout from './components/Layout';
import ProfileSetup from './components/ProfileSetup';
import AuthGuard from './components/AuthGuard';
import CreatePostForm from './components/CreatePostForm';
import PostsFeed from './components/PostsFeed';
import { Toaster } from '@/components/ui/sonner';

export default function App() {
  const { identity } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();

  const isAuthenticated = !!identity;
  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  return (
    <Layout>
      <Toaster />
      {showProfileSetup && <ProfileSetup />}
      
      <AuthGuard>
        <div className="space-y-8">
          <CreatePostForm />
          <PostsFeed />
        </div>
      </AuthGuard>
    </Layout>
  );
}
