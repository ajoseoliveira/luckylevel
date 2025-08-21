-- Fix feed_posts to reference profiles.id instead of users.id
-- This aligns with the application logic that's already using profile IDs

-- First, update any existing feed_posts to use profile IDs
UPDATE feed_posts 
SET user_id = profiles.id 
FROM profiles 
WHERE feed_posts.user_id = profiles.user_id;

-- Drop the old foreign key constraint if it exists
ALTER TABLE feed_posts DROP CONSTRAINT IF EXISTS feed_posts_user_id_fkey;

-- Add the correct foreign key constraint to profiles.id
ALTER TABLE feed_posts 
ADD CONSTRAINT feed_posts_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;

-- Update feed_post_likes to also reference profiles.id for consistency
UPDATE feed_post_likes 
SET user_id = profiles.id 
FROM profiles 
WHERE feed_post_likes.user_id = profiles.user_id;

-- Drop and recreate the foreign key for likes
ALTER TABLE feed_post_likes DROP CONSTRAINT IF EXISTS feed_post_likes_user_id_fkey;
ALTER TABLE feed_post_likes 
ADD CONSTRAINT feed_post_likes_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;

-- Update feed_post_comments to also reference profiles.id for consistency
UPDATE feed_post_comments 
SET user_id = profiles.id 
FROM profiles 
WHERE feed_post_comments.user_id = profiles.user_id;

-- Drop and recreate the foreign key for comments
ALTER TABLE feed_post_comments DROP CONSTRAINT IF EXISTS feed_post_comments_user_id_fkey;
ALTER TABLE feed_post_comments 
ADD CONSTRAINT feed_post_comments_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;

-- Update RLS policies to work with the new relationship
DROP POLICY IF EXISTS "Users can view all feed posts" ON feed_posts;
DROP POLICY IF EXISTS "Users can create their own feed posts" ON feed_posts;
DROP POLICY IF EXISTS "Users can update their own feed posts" ON feed_posts;
DROP POLICY IF EXISTS "Users can delete their own feed posts" ON feed_posts;

-- Create new RLS policies for feed_posts
CREATE POLICY "Users can view all feed posts" ON feed_posts
  FOR SELECT USING (true);

CREATE POLICY "Users can create their own feed posts" ON feed_posts
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = feed_posts.user_id 
      AND profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their own feed posts" ON feed_posts
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = feed_posts.user_id 
      AND profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete their own feed posts" ON feed_posts
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = feed_posts.user_id 
      AND profiles.user_id = auth.uid()
    )
  );

-- Update RLS policies for likes and comments
DROP POLICY IF EXISTS "Users can view all likes" ON feed_post_likes;
DROP POLICY IF EXISTS "Users can manage their own likes" ON feed_post_likes;

CREATE POLICY "Users can view all likes" ON feed_post_likes
  FOR SELECT USING (true);

CREATE POLICY "Users can manage their own likes" ON feed_post_likes
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = feed_post_likes.user_id 
      AND profiles.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can view all comments" ON feed_post_comments;
DROP POLICY IF EXISTS "Users can manage their own comments" ON feed_post_comments;

CREATE POLICY "Users can view all comments" ON feed_post_comments
  FOR SELECT USING (true);

CREATE POLICY "Users can manage their own comments" ON feed_post_comments
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = feed_post_comments.user_id 
      AND profiles.user_id = auth.uid()
    )
  );
