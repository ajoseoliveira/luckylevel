-- Create external_jobs table for ATS integration
CREATE TABLE IF NOT EXISTS external_jobs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  external_id TEXT NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('greenhouse', 'lever')),
  title TEXT NOT NULL,
  company TEXT NOT NULL,
  location TEXT,
  description TEXT,
  requirements TEXT[],
  salary_min INTEGER,
  salary_max INTEGER,
  remote BOOLEAN DEFAULT false,
  posted_date TIMESTAMPTZ,
  external_url TEXT,
  is_active BOOLEAN DEFAULT true,
  last_synced TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Unique constraint for external_id + source combination
  UNIQUE(external_id, source)
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_external_jobs_source ON external_jobs(source);
CREATE INDEX IF NOT EXISTS idx_external_jobs_company ON external_jobs(company);
CREATE INDEX IF NOT EXISTS idx_external_jobs_location ON external_jobs(location);
CREATE INDEX IF NOT EXISTS idx_external_jobs_active ON external_jobs(is_active);
CREATE INDEX IF NOT EXISTS idx_external_jobs_posted_date ON external_jobs(posted_date DESC);
CREATE INDEX IF NOT EXISTS idx_external_jobs_last_synced ON external_jobs(last_synced DESC);

-- Enable RLS
ALTER TABLE external_jobs ENABLE ROW LEVEL SECURITY;

-- Create RLS policies (external jobs are public for reading)
CREATE POLICY "External jobs are viewable by everyone" ON external_jobs
  FOR SELECT USING (is_active = true);

-- Only admins can insert/update external jobs (handled by sync API)
CREATE POLICY "Only system can manage external jobs" ON external_jobs
  FOR ALL USING (false);

-- Create API endpoint for external jobs
CREATE OR REPLACE FUNCTION get_external_jobs()
RETURNS TABLE (
  id UUID,
  external_id TEXT,
  source TEXT,
  title TEXT,
  company TEXT,
  location TEXT,
  description TEXT,
  requirements TEXT[],
  salary_min INTEGER,
  salary_max INTEGER,
  remote BOOLEAN,
  posted_date TIMESTAMPTZ,
  external_url TEXT
) 
LANGUAGE sql SECURITY DEFINER
AS $$
  SELECT 
    id, external_id, source, title, company, location, 
    description, requirements, salary_min, salary_max, 
    remote, posted_date, external_url
  FROM external_jobs 
  WHERE is_active = true 
  ORDER BY posted_date DESC;
$$;

-- Update trigger for updated_at
CREATE OR REPLACE FUNCTION update_external_jobs_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_external_jobs_updated_at
  BEFORE UPDATE ON external_jobs
  FOR EACH ROW
  EXECUTE FUNCTION update_external_jobs_updated_at();
