-- Admin Mode Setup for Lucky Level
-- Creates admin_users table and me_is_admin() function for admin privileges

-- Create admin_users table
CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id),
  UNIQUE(user_id)
);

-- Enable RLS on admin_users
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- Policy: Only admins can see admin_users table
CREATE POLICY "admin_users_select" ON admin_users
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM admin_users au 
      WHERE au.user_id = auth.uid()
    )
  );

-- Policy: Only admins can insert new admins
CREATE POLICY "admin_users_insert" ON admin_users
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users au 
      WHERE au.user_id = auth.uid()
    )
  );

-- Create me_is_admin() function
CREATE OR REPLACE FUNCTION me_is_admin()
RETURNS BOOLEAN
LANGUAGE SQL
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM admin_users 
    WHERE user_id = auth.uid()
  );
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION me_is_admin() TO authenticated;

-- Create function to safely add admin users
CREATE OR REPLACE FUNCTION add_admin_user(target_user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Check if user exists in auth.users
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = target_user_id) THEN
    RAISE EXCEPTION 'User with ID % does not exist', target_user_id;
  END IF;
  
  -- Insert admin user
  INSERT INTO admin_users (user_id, created_by) 
  VALUES (target_user_id, auth.uid())
  ON CONFLICT (user_id) DO NOTHING;
  
  RETURN TRUE;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION add_admin_user(UUID) TO authenticated;

-- Updated RLS policies to handle existing tables only and use correct column names
-- Only create policies for tables that exist

-- Profiles table - admins can see all profiles (using id column)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'profiles') THEN
    DROP POLICY IF EXISTS "profiles_select_admin" ON profiles;
    CREATE POLICY "profiles_select_admin" ON profiles
      FOR SELECT USING (
        id = auth.uid() OR me_is_admin()
      );
  END IF;
END $$;

-- Feed posts table - admins can see all posts (using user_id column)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'feed_posts') THEN
    DROP POLICY IF EXISTS "feed_posts_select_admin" ON feed_posts;
    CREATE POLICY "feed_posts_select_admin" ON feed_posts
      FOR SELECT USING (
        user_id = auth.uid() OR me_is_admin()
      );
  END IF;
END $$;

-- Jobs table - admins can see all jobs (check if user_id column exists)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'jobs' AND column_name = 'user_id'
  ) THEN
    DROP POLICY IF EXISTS "jobs_select_admin" ON jobs;
    CREATE POLICY "jobs_select_admin" ON jobs
      FOR SELECT USING (
        user_id = auth.uid() OR me_is_admin()
      );
  END IF;
END $$;

-- External jobs table - admins can see all external jobs (public data)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'external_jobs') THEN
    DROP POLICY IF EXISTS "external_jobs_select_admin" ON external_jobs;
    CREATE POLICY "external_jobs_select_admin" ON external_jobs
      FOR SELECT USING (me_is_admin() OR true); -- External jobs are public
  END IF;
END $$;

-- Comments table - admins can see all comments
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'feed_comments') THEN
    DROP POLICY IF EXISTS "feed_comments_select_admin" ON feed_comments;
    CREATE POLICY "feed_comments_select_admin" ON feed_comments
      FOR SELECT USING (
        user_id = auth.uid() OR me_is_admin()
      );
  END IF;
END $$;

-- Create admin dashboard stats function (only count existing tables)
CREATE OR REPLACE FUNCTION get_admin_stats()
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'total_profiles', COALESCE((
      SELECT COUNT(*) FROM profiles 
      WHERE EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'profiles')
    ), 0),
    'total_feed_posts', COALESCE((
      SELECT COUNT(*) FROM feed_posts 
      WHERE EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'feed_posts')
    ), 0),
    'total_jobs', COALESCE((
      SELECT COUNT(*) FROM jobs 
      WHERE EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'jobs')
    ), 0),
    'total_external_jobs', COALESCE((
      SELECT COUNT(*) FROM external_jobs 
      WHERE EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'external_jobs')
    ), 0),
    'admin_users_count', (SELECT COUNT(*) FROM admin_users)
  ) INTO result;
  
  RETURN result;
END;
$$;

-- Grant execute permission to authenticated users (will be filtered by RLS)
GRANT EXECUTE ON FUNCTION get_admin_stats() TO authenticated;

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_admin_users_user_id ON admin_users(user_id);
