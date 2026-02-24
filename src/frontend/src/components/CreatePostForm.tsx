import { useState, useRef } from 'react';
import { useCreatePost } from '../hooks/useQueries';
import { ExternalBlob } from '../backend';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { ImagePlus, Send, X } from 'lucide-react';

export default function CreatePostForm() {
  const [content, setContent] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const createPost = useCreatePost();

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast.error('Image size must be less than 10MB');
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setUploadProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!content.trim()) {
      toast.error('Please write something before posting');
      return;
    }

    try {
      setUploadProgress(0);
      let imageBlob: ExternalBlob | null = null;

      if (imageFile) {
        const arrayBuffer = await imageFile.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        imageBlob = ExternalBlob.fromBytes(uint8Array).withUploadProgress((percentage) => {
          setUploadProgress(percentage);
        });
      }

      const postId = `post-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      await createPost.mutateAsync({
        id: postId,
        content: content.trim(),
        image: imageBlob,
      });

      toast.success('Post shared with your family!');
      setContent('');
      removeImage();
    } catch (error) {
      console.error('Error creating post:', error);
      toast.error('Failed to create post. Please try again.');
    }
  };

  const isSubmitting = createPost.isPending;
  const showProgress = isSubmitting && uploadProgress > 0 && uploadProgress < 100;

  return (
    <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-amber-200 dark:border-amber-800 shadow-lg">
      <CardHeader>
        <CardTitle className="text-amber-900 dark:text-amber-100 flex items-center gap-2">
          <Send className="w-5 h-5" />
          Share a Memory
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="content" className="text-amber-900 dark:text-amber-100">
              What's on your mind?
            </Label>
            <Textarea
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Share a story, update, or memory with your family..."
              rows={4}
              className="resize-none border-amber-300 dark:border-amber-700 focus:border-orange-500 dark:focus:border-orange-500"
              disabled={isSubmitting}
            />
          </div>

          {imagePreview && (
            <div className="relative rounded-lg overflow-hidden border-2 border-amber-200 dark:border-amber-800">
              <img
                src={imagePreview}
                alt="Preview"
                className="w-full h-64 object-cover"
              />
              <Button
                type="button"
                variant="destructive"
                size="icon"
                className="absolute top-2 right-2 shadow-lg"
                onClick={removeImage}
                disabled={isSubmitting}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          )}

          {showProgress && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-amber-700 dark:text-amber-300">
                <span>Uploading image...</span>
                <span>{uploadProgress}%</span>
              </div>
              <Progress value={uploadProgress} className="h-2" />
            </div>
          )}

          <div className="flex gap-2">
            <Input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
              id="image-upload"
              disabled={isSubmitting}
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={isSubmitting}
              className="border-amber-300 dark:border-amber-700 hover:bg-amber-100 dark:hover:bg-amber-900"
            >
              <ImagePlus className="w-4 h-4 mr-2" />
              {imageFile ? 'Change Image' : 'Add Image'}
            </Button>
            <Button
              type="submit"
              disabled={!content.trim() || isSubmitting}
              className="flex-1 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-md"
            >
              {isSubmitting ? 'Posting...' : 'Share Post'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
