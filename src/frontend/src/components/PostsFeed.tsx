import { useGetAllPosts } from '../hooks/useQueries';
import PostCard from './PostCard';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, Heart } from 'lucide-react';

export default function PostsFeed() {
  const { data: posts, isLoading, error } = useGetAllPosts();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
      </div>
    );
  }

  if (error) {
    return (
      <Card className="bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800">
        <CardContent className="py-8 text-center text-red-700 dark:text-red-300">
          Failed to load posts. Please try again.
        </CardContent>
      </Card>
    );
  }

  if (!posts || posts.length === 0) {
    return (
      <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-amber-200 dark:border-amber-800">
        <CardContent className="py-12 text-center">
          <div className="mx-auto w-16 h-16 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center mb-4 shadow-lg">
            <Heart className="w-8 h-8 text-white fill-white" />
          </div>
          <h3 className="text-xl font-semibold text-amber-900 dark:text-amber-100 mb-2">
            No posts yet
          </h3>
          <p className="text-amber-700 dark:text-amber-300">
            Be the first to share a memory with your family!
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-amber-900 dark:text-amber-100">
        Family Updates
      </h2>
      <div className="space-y-4">
        {posts.map((post) => (
          <PostCard key={`${post.author.toString()}-${post.timestamp}`} post={post} />
        ))}
      </div>
    </div>
  );
}
