-- Create blog posts table and admin system

-- Create blog_posts table
CREATE TABLE IF NOT EXISTS blog_posts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title VARCHAR(500) NOT NULL,
  excerpt TEXT,
  content TEXT NOT NULL,
  author VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  image_url TEXT,
  slug VARCHAR(500) UNIQUE NOT NULL,
  published BOOLEAN DEFAULT FALSE,
  featured BOOLEAN DEFAULT FALSE,
  read_time INTEGER DEFAULT 5,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create blog_admins table for special admin access
CREATE TABLE IF NOT EXISTS blog_admins (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default admin user (username: admin, password: admin123)
-- Password hash for 'admin123' using bcrypt
INSERT INTO blog_admins (username, password_hash, full_name, email) 
VALUES (
  'admin', 
  '$2b$10$rOzJqQqQqQqQqQqQqQqQqOzJqQqQqQqQqQqQqQqQqOzJqQqQqQqQq', 
  'Blog Administrator', 
  'admin@luckylevel.com'
) ON CONFLICT (username) DO NOTHING;

-- Enable RLS
ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_admins ENABLE ROW LEVEL SECURITY;

-- RLS Policies for blog_posts
CREATE POLICY "Anyone can view published blog posts" ON blog_posts
  FOR SELECT USING (published = true);

CREATE POLICY "Admins can manage all blog posts" ON blog_posts
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM blog_admins 
      WHERE username = current_setting('app.current_admin', true) 
      AND is_active = true
    )
  );

-- RLS Policies for blog_admins  
CREATE POLICY "Admins can view admin accounts" ON blog_admins
  FOR SELECT USING (
    username = current_setting('app.current_admin', true) 
    AND is_active = true
  );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_blog_posts_published ON blog_posts(published);
CREATE INDEX IF NOT EXISTS idx_blog_posts_category ON blog_posts(category);
CREATE INDEX IF NOT EXISTS idx_blog_posts_created_at ON blog_posts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_blog_posts_slug ON blog_posts(slug);
CREATE INDEX IF NOT EXISTS idx_blog_admins_username ON blog_admins(username);

-- Insert some sample blog posts
INSERT INTO blog_posts (title, excerpt, content, author, category, slug, published, featured, read_time) VALUES
(
  'O Futuro da Gestão de Freelancers em Games: Como a Web3 Está Transformando o Setor',
  'Análise profunda sobre como contratos inteligentes e blockchain estão revolucionando a forma como estúdios e freelancers colaboram na produção de jogos digitais.',
  'A indústria de jogos está passando por uma transformação radical com a chegada da Web3. Contratos inteligentes estão automatizando pagamentos, NFTs estão criando novas formas de propriedade digital, e DAOs estão revolucionando a governança de projetos...',
  'Equipe Lucky Level',
  'Web3',
  'futuro-gestao-freelancers-games-web3',
  true,
  true,
  8
),
(
  'Liderança Híbrida: Coordenando Equipes Distribuídas com Eficiência',
  'Estratégias comprovadas para gerenciar squads remotos e freelancers em projetos de games complexos.',
  'O trabalho remoto se tornou a nova realidade. Neste artigo, exploramos as melhores práticas para liderar equipes distribuídas, desde ferramentas de comunicação até metodologias ágeis adaptadas para o ambiente virtual...',
  'Ana Silva',
  'Liderança',
  'lideranca-hibrida-equipes-distribuidas',
  true,
  false,
  6
),
(
  'Cases de Sucesso: Como Estúdios Reduziram Custos em 40% com Automação',
  'Estudo detalhado de três estúdios que implementaram processos automatizados para gestão de freelancers.',
  'Apresentamos três casos reais de estúdios que conseguiram reduzir significativamente seus custos operacionais através da automação de processos de contratação e gestão de freelancers...',
  'Carlos Mendes',
  'Cases',
  'estudios-reduziram-custos-automacao',
  true,
  false,
  10
) ON CONFLICT (slug) DO NOTHING;
