-- Lucky Level Platform - Row Level Security Policies
-- Execute this script after creating tables to enable security

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_experience ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_education ENABLE ROW LEVEL SECURITY;
ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE feed_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE feed_post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE feed_post_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_files ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view all profiles" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = user_id);

-- User skills policies
CREATE POLICY "Users can view all skills" ON user_skills FOR SELECT USING (true);
CREATE POLICY "Users can manage own skills" ON user_skills FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = user_skills.profile_id AND profiles.user_id = auth.uid())
);

-- User experience policies
CREATE POLICY "Users can view all experience" ON user_experience FOR SELECT USING (true);
CREATE POLICY "Users can manage own experience" ON user_experience FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = user_experience.profile_id AND profiles.user_id = auth.uid())
);

-- User education policies
CREATE POLICY "Users can view all education" ON user_education FOR SELECT USING (true);
CREATE POLICY "Users can manage own education" ON user_education FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = user_education.profile_id AND profiles.user_id = auth.uid())
);

-- Jobs policies
CREATE POLICY "Users can view active jobs" ON jobs FOR SELECT USING (status = 'active');
CREATE POLICY "Users can manage own jobs" ON jobs FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = jobs.profile_id AND profiles.user_id = auth.uid())
);

-- Applications policies
CREATE POLICY "Job owners can view applications" ON applications FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM jobs 
    JOIN profiles ON profiles.id = jobs.profile_id 
    WHERE jobs.id = applications.job_id AND profiles.user_id = auth.uid()
  )
);
CREATE POLICY "Applicants can view own applications" ON applications FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = applications.profile_id AND profiles.user_id = auth.uid())
);
CREATE POLICY "Users can create applications" ON applications FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = applications.profile_id AND profiles.user_id = auth.uid())
);
CREATE POLICY "Users can update own applications" ON applications FOR UPDATE USING (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = applications.profile_id AND profiles.user_id = auth.uid())
);

-- Feed posts policies
CREATE POLICY "Users can view all posts" ON feed_posts FOR SELECT USING (true);
CREATE POLICY "Users can create posts" ON feed_posts FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = feed_posts.profile_id AND profiles.user_id = auth.uid())
);
CREATE POLICY "Users can update own posts" ON feed_posts FOR UPDATE USING (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = feed_posts.profile_id AND profiles.user_id = auth.uid())
);
CREATE POLICY "Users can delete own posts" ON feed_posts FOR DELETE USING (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = feed_posts.profile_id AND profiles.user_id = auth.uid())
);

-- Feed post likes policies
CREATE POLICY "Users can view all likes" ON feed_post_likes FOR SELECT USING (true);
CREATE POLICY "Users can manage own likes" ON feed_post_likes FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = feed_post_likes.profile_id AND profiles.user_id = auth.uid())
);

-- Feed post comments policies
CREATE POLICY "Users can view all comments" ON feed_post_comments FOR SELECT USING (true);
CREATE POLICY "Users can create comments" ON feed_post_comments FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = feed_post_comments.profile_id AND profiles.user_id = auth.uid())
);
CREATE POLICY "Users can update own comments" ON feed_post_comments FOR UPDATE USING (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = feed_post_comments.profile_id AND profiles.user_id = auth.uid())
);
CREATE POLICY "Users can delete own comments" ON feed_post_comments FOR DELETE USING (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = feed_post_comments.profile_id AND profiles.user_id = auth.uid())
);

-- Notifications policies
CREATE POLICY "Users can view own notifications" ON notifications FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = notifications.profile_id AND profiles.user_id = auth.uid())
);
CREATE POLICY "Users can update own notifications" ON notifications FOR UPDATE USING (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = notifications.profile_id AND profiles.user_id = auth.uid())
);

-- User files policies
CREATE POLICY "Users can view own files" ON user_files FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = user_files.profile_id AND profiles.user_id = auth.uid())
);
CREATE POLICY "Users can manage own files" ON user_files FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = user_files.profile_id AND profiles.user_id = auth.uid())
);
