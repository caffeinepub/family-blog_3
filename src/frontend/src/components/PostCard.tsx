import { BlogPost } from '../backend';
import { useGetUserProfile } from '../hooks/useQueries';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDistanceToNow } from 'date-fns';
import { User } from 'lucide-react';

interface PostCardProps {
  post: BlogPost;
}

export default function PostCard({ post }: PostCardProps) {
  const { data: authorProfile, isLoading: profileLoading } = useGetUserProfile(post.author);

  const timestamp = Number(post.timestamp) / 1_000_000; // Convert nanoseconds to milliseconds
  const timeAgo = formatDistanceToNow(new Date(timestamp), { addSuffix: true });

  const authorName = authorProfile?.name || 'Family Member';
  const authorInitials = authorName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-amber-200 dark:border-amber-800 shadow-md hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-center gap-3">
          <Avatar className="w-12 h-12 border-2 border-amber-300 dark:border-amber-700">
            <AvatarFallback className="bg-gradient-to-br from-amber-400 to-orange-500 text-white font-semibold">
              {profileLoading ? <User className="w-5 h-5" /> : authorInitials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            {profileLoading ? (
              <Skeleton className="h-5 w-32 mb-1" />
            ) : (
              <h3 className="font-semibold text-amber-900 dark:text-amber-100">
                {authorName}
              </h3>
            )}
            <p className="text-sm text-amber-600 dark:text-amber-400">{timeAgo}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-gray-800 dark:text-gray-200 whitespace-pre-wrap leading-relaxed">
          {post.content}
        </p>
        {post.image && (
          <div className="rounded-lg overflow-hidden border-2 border-amber-200 dark:border-amber-800">
            <img
              src={post.image.getDirectURL()}
              alt="Post image"
              className="w-full h-auto object-cover"
              loading="lazy"
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
