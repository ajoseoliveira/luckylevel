-- Creating comprehensive RLS policies for feed_posts table
ALTER TABLE feed_posts ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "select_feed_posts" ON feed_posts;
DROP POLICY IF EXISTS "insert_feed_posts" ON feed_posts;
DROP POLICY IF EXISTS "update_own_feed_posts" ON feed_posts;
DROP POLICY IF EXISTS "delete_own_feed_posts" ON feed_posts;

-- Create new policies
CREATE POLICY "select_feed_posts" ON feed_posts FOR SELECT USING (true);
CREATE POLICY "insert_feed_posts" ON feed_posts FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "update_own_feed_posts" ON feed_posts FOR UPDATE USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "delete_own_feed_posts" ON feed_posts FOR DELETE USING (user_id = auth.uid());
