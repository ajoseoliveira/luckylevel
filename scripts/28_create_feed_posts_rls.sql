-- Enable RLS on feed_posts table
ALTER TABLE feed_posts ENABLE ROW LEVEL SECURITY;

-- Policy to allow users to read all posts (public feed)
CREATE POLICY "Users can view all feed posts" ON feed_posts
    FOR SELECT USING (true);

-- Policy to allow users to insert their own posts
CREATE POLICY "Users can insert their own posts" ON feed_posts
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE profiles.id = feed_posts.user_id 
            AND profiles.user_id = auth.uid()
        )
    );

-- Policy to allow users to update their own posts
CREATE POLICY "Users can update their own posts" ON feed_posts
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE profiles.id = feed_posts.user_id 
            AND profiles.user_id = auth.uid()
        )
    );

-- Policy to allow users to delete their own posts
CREATE POLICY "Users can delete their own posts" ON feed_posts
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE profiles.id = feed_posts.user_id 
            AND profiles.user_id = auth.uid()
        )
    );

-- Enable RLS on related tables if not already enabled
ALTER TABLE feed_post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE feed_post_comments ENABLE ROW LEVEL SECURITY;

-- Policies for feed_post_likes
CREATE POLICY "Users can view all likes" ON feed_post_likes
    FOR SELECT USING (true);

CREATE POLICY "Users can manage their own likes" ON feed_post_likes
    FOR ALL USING (auth.uid() = user_id);

-- Policies for feed_post_comments  
CREATE POLICY "Users can view all comments" ON feed_post_comments
    FOR SELECT USING (true);

CREATE POLICY "Users can manage their own comments" ON feed_post_comments
    FOR ALL USING (auth.uid() = user_id);
