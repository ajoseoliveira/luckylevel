-- Create user documents table for tracking uploaded files
CREATE TABLE IF NOT EXISTS user_documents (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  filename VARCHAR(255) NOT NULL,
  file_url TEXT NOT NULL,
  file_type VARCHAR(100) NOT NULL,
  file_size INTEGER NOT NULL,
  category VARCHAR(50) DEFAULT 'general',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_documents_user_id ON user_documents(user_id);
CREATE INDEX IF NOT EXISTS idx_user_documents_category ON user_documents(category);
CREATE INDEX IF NOT EXISTS idx_user_documents_created_at ON user_documents(created_at DESC);

-- Add file upload tracking to existing tables
ALTER TABLE applications ADD COLUMN IF NOT EXISTS resume_file_url TEXT;
ALTER TABLE applications ADD COLUMN IF NOT EXISTS portfolio_urls TEXT[];

-- Create file upload logs for audit trail
CREATE TABLE IF NOT EXISTS file_upload_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  file_url TEXT NOT NULL,
  action VARCHAR(20) NOT NULL, -- 'upload', 'delete'
  file_size INTEGER,
  file_type VARCHAR(100),
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_file_upload_logs_user_id ON file_upload_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_file_upload_logs_created_at ON file_upload_logs(created_at DESC);
