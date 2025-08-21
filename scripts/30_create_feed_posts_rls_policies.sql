-- Enable RLS on feed_posts table
ALTER TABLE feed_posts ENABLE ROW LEVEL SECURITY;

-- Policy: Allow authenticated users to read all posts
CREATE POLICY "feed_posts_select_policy" ON feed_posts
    FOR SELECT
    USING (true);

-- Policy: Allow authenticated users to insert their own posts
CREATE POLICY "feed_posts_insert_policy" ON feed_posts
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Policy: Allow users to update their own posts
CREATE POLICY "feed_posts_update_policy" ON feed_posts
    FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Policy: Allow users to delete their own posts
CREATE POLICY "feed_posts_delete_policy" ON feed_posts
    FOR DELETE
    USING (auth.uid() = user_id);

-- Also create policies for feed_post_likes table
ALTER TABLE feed_post_likes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "feed_post_likes_select_policy" ON feed_post_likes
    FOR SELECT
    USING (true);

CREATE POLICY "feed_post_likes_insert_policy" ON feed_post_likes
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "feed_post_likes_delete_policy" ON feed_post_likes
    FOR DELETE
    USING (auth.uid() = user_id);

-- And for feed_post_comments table
ALTER TABLE feed_post_comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "feed_post_comments_select_policy" ON feed_post_comments
    FOR SELECT
    USING (true);

CREATE POLICY "feed_post_comments_insert_policy" ON feed_post_comments
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "feed_post_comments_update_policy" ON feed_post_comments
    FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "feed_post_comments_delete_policy" ON feed_post_comments
    FOR DELETE
    USING (auth.uid() = user_id);
