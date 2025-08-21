-- Create missing tables for user profile data

-- User Experience Table
CREATE TABLE IF NOT EXISTS public.user_experience (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    company TEXT NOT NULL,
    position TEXT NOT NULL,
    description TEXT,
    start_date DATE NOT NULL,
    end_date DATE,
    is_current BOOLEAN DEFAULT false,
    location TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User Education Table
CREATE TABLE IF NOT EXISTS public.user_education (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    institution TEXT NOT NULL,
    degree TEXT NOT NULL,
    field_of_study TEXT,
    start_year INTEGER NOT NULL,
    end_year INTEGER,
    is_current BOOLEAN DEFAULT false,
    description TEXT,
    gpa DECIMAL(3,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User Skills Table
CREATE TABLE IF NOT EXISTS public.user_skills (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    skill_name TEXT NOT NULL,
    proficiency_level TEXT CHECK (proficiency_level IN ('Beginner', 'Intermediate', 'Advanced', 'Expert')),
    years_of_experience INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, skill_name)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_experience_user_id ON public.user_experience(user_id);
CREATE INDEX IF NOT EXISTS idx_user_experience_start_date ON public.user_experience(start_date DESC);

CREATE INDEX IF NOT EXISTS idx_user_education_user_id ON public.user_education(user_id);
CREATE INDEX IF NOT EXISTS idx_user_education_start_year ON public.user_education(start_year DESC);

CREATE INDEX IF NOT EXISTS idx_user_skills_user_id ON public.user_skills(user_id);
CREATE INDEX IF NOT EXISTS idx_user_skills_skill_name ON public.user_skills(skill_name);

-- Enable Row Level Security
ALTER TABLE public.user_experience ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_education ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_skills ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for user_experience
CREATE POLICY "Users can view their own experience" ON public.user_experience
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own experience" ON public.user_experience
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own experience" ON public.user_experience
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own experience" ON public.user_experience
    FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for user_education
CREATE POLICY "Users can view their own education" ON public.user_education
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own education" ON public.user_education
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own education" ON public.user_education
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own education" ON public.user_education
    FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for user_skills
CREATE POLICY "Users can view their own skills" ON public.user_skills
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own skills" ON public.user_skills
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own skills" ON public.user_skills
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own skills" ON public.user_skills
    FOR DELETE USING (auth.uid() = user_id);
