-- Create feed_posts table for social feed functionality
CREATE TABLE IF NOT EXISTS public.feed_posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    type VARCHAR(20) NOT NULL CHECK (type IN ('text', 'job', 'service')),
    content TEXT NOT NULL,
    
    -- Job-specific fields
    job_title TEXT,
    job_company TEXT,
    job_location TEXT,
    job_salary_min NUMERIC,
    job_salary_max NUMERIC,
    job_currency VARCHAR(10),
    job_type VARCHAR(20),
    job_requirements TEXT[],
    
    -- Service-specific fields
    service_title TEXT,
    service_category TEXT,
    service_price_from NUMERIC,
    service_currency VARCHAR(10),
    service_delivery_time VARCHAR(50),
    
    -- Engagement metrics
    likes_count INTEGER DEFAULT 0,
    comments_count INTEGER DEFAULT 0,
    views_count INTEGER DEFAULT 0,
    
    -- Metadata
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_feed_posts_user_id ON public.feed_posts(user_id);
CREATE INDEX IF NOT EXISTS idx_feed_posts_type ON public.feed_posts(type);
CREATE INDEX IF NOT EXISTS idx_feed_posts_created_at ON public.feed_posts(created_at DESC);

-- Create likes table for tracking post likes
CREATE TABLE IF NOT EXISTS public.feed_post_likes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES public.feed_posts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(post_id, user_id)
);

-- Create comments table for post comments
CREATE TABLE IF NOT EXISTS public.feed_post_comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES public.feed_posts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for likes and comments
CREATE INDEX IF NOT EXISTS idx_feed_post_likes_post_id ON public.feed_post_likes(post_id);
CREATE INDEX IF NOT EXISTS idx_feed_post_likes_user_id ON public.feed_post_likes(user_id);
CREATE INDEX IF NOT EXISTS idx_feed_post_comments_post_id ON public.feed_post_comments(post_id);
CREATE INDEX IF NOT EXISTS idx_feed_post_comments_created_at ON public.feed_post_comments(created_at DESC);

-- Enable Row Level Security
ALTER TABLE public.feed_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feed_post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feed_post_comments ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for feed_posts
CREATE POLICY "Users can view all feed posts" ON public.feed_posts
    FOR SELECT USING (true);

CREATE POLICY "Users can insert their own feed posts" ON public.feed_posts
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own feed posts" ON public.feed_posts
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own feed posts" ON public.feed_posts
    FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for feed_post_likes
CREATE POLICY "Users can view all likes" ON public.feed_post_likes
    FOR SELECT USING (true);

CREATE POLICY "Users can manage their own likes" ON public.feed_post_likes
    FOR ALL USING (auth.uid() = user_id);

-- Create RLS policies for feed_post_comments
CREATE POLICY "Users can view all comments" ON public.feed_post_comments
    FOR SELECT USING (true);

CREATE POLICY "Users can insert their own comments" ON public.feed_post_comments
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own comments" ON public.feed_post_comments
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own comments" ON public.feed_post_comments
    FOR DELETE USING (auth.uid() = user_id);
