-- Implementing consistent pattern: FK to profiles.id + EXISTS policies + server using profileId
-- Drop existing tables and recreate with proper FK relationships
DROP TABLE IF EXISTS user_skills CASCADE;
DROP TABLE IF EXISTS user_experience CASCADE;
DROP TABLE IF EXISTS user_education CASCADE;

-- Create tables with FK to profiles.id
CREATE TABLE user_skills (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  skill TEXT NOT NULL,
  level INTEGER CHECK (level >= 1 AND level <= 5) DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE user_experience (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  position TEXT NOT NULL,
  company TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE,
  is_current BOOLEAN DEFAULT FALSE,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE user_education (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  institution TEXT NOT NULL,
  degree TEXT NOT NULL,
  field_of_study TEXT,
  start_year INTEGER,
  end_year INTEGER,
  is_current BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE user_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_experience ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_education ENABLE ROW LEVEL SECURITY;

-- Create policies using EXISTS pattern
CREATE POLICY "Users can view own skills" ON user_skills
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = user_skills.profile_id 
      AND profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own skills" ON user_skills
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = user_skills.profile_id 
      AND profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own skills" ON user_skills
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = user_skills.profile_id 
      AND profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own skills" ON user_skills
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = user_skills.profile_id 
      AND profiles.user_id = auth.uid()
    )
  );

-- Same pattern for experience
CREATE POLICY "Users can view own experience" ON user_experience
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = user_experience.profile_id 
      AND profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own experience" ON user_experience
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = user_experience.profile_id 
      AND profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own experience" ON user_experience
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = user_experience.profile_id 
      AND profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own experience" ON user_experience
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = user_experience.profile_id 
      AND profiles.user_id = auth.uid()
    )
  );

-- Same pattern for education
CREATE POLICY "Users can view own education" ON user_education
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = user_education.profile_id 
      AND profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own education" ON user_education
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = user_education.profile_id 
      AND profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own education" ON user_education
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = user_education.profile_id 
      AND profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own education" ON user_education
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = user_education.profile_id 
      AND profiles.user_id = auth.uid()
    )
  );

-- Create indexes for performance
CREATE INDEX idx_user_skills_profile_id ON user_skills(profile_id);
CREATE INDEX idx_user_experience_profile_id ON user_experience(profile_id);
CREATE INDEX idx_user_education_profile_id ON user_education(profile_id);
