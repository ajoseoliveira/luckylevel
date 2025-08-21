-- Create contracts and milestones system for complete hiring flow

-- Create contracts table
CREATE TABLE IF NOT EXISTS contracts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  proposal_id UUID REFERENCES proposals(id) ON DELETE CASCADE,
  total_amount INTEGER NOT NULL,
  currency VARCHAR(3) DEFAULT 'USD',
  status VARCHAR(50) DEFAULT 'active', -- active, completed, cancelled, disputed
  created_by UUID REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create contract milestones table
CREATE TABLE IF NOT EXISTS contract_milestones (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  contract_id UUID REFERENCES contracts(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  amount INTEGER NOT NULL,
  due_date TIMESTAMP WITH TIME ZONE,
  status VARCHAR(50) DEFAULT 'pending', -- pending, in_progress, submitted, approved, paid
  deliverables TEXT[],
  submission_note TEXT,
  submitted_at TIMESTAMP WITH TIME ZONE,
  approved_at TIMESTAMP WITH TIME ZONE,
  paid_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create escrow transactions table for payment tracking
CREATE TABLE IF NOT EXISTS escrow_transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  contract_id UUID REFERENCES contracts(id) ON DELETE CASCADE,
  milestone_id UUID REFERENCES contract_milestones(id) ON DELETE CASCADE,
  transaction_hash VARCHAR(255),
  amount INTEGER NOT NULL,
  currency VARCHAR(3) DEFAULT 'USD',
  transaction_type VARCHAR(50), -- deposit, release, refund
  status VARCHAR(50) DEFAULT 'pending', -- pending, confirmed, failed
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE contract_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE escrow_transactions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for contracts
CREATE POLICY "Users can view contracts they're involved in" ON contracts
  FOR SELECT USING (
    auth.uid() = created_by OR 
    auth.uid() IN (
      SELECT from_user_id FROM proposals WHERE id = proposal_id
      UNION
      SELECT to_user_id FROM proposals WHERE id = proposal_id
    )
  );

CREATE POLICY "Users can create contracts" ON contracts
  FOR INSERT WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Contract parties can update contracts" ON contracts
  FOR UPDATE USING (
    auth.uid() = created_by OR 
    auth.uid() IN (
      SELECT from_user_id FROM proposals WHERE id = proposal_id
      UNION
      SELECT to_user_id FROM proposals WHERE id = proposal_id
    )
  );

-- RLS Policies for contract_milestones
CREATE POLICY "Users can view milestones for their contracts" ON contract_milestones
  FOR SELECT USING (
    contract_id IN (
      SELECT id FROM contracts WHERE 
        auth.uid() = created_by OR 
        auth.uid() IN (
          SELECT from_user_id FROM proposals WHERE id = proposal_id
          UNION
          SELECT to_user_id FROM proposals WHERE id = proposal_id
        )
    )
  );

CREATE POLICY "Contract parties can update milestones" ON contract_milestones
  FOR UPDATE USING (
    contract_id IN (
      SELECT id FROM contracts WHERE 
        auth.uid() = created_by OR 
        auth.uid() IN (
          SELECT from_user_id FROM proposals WHERE id = proposal_id
          UNION
          SELECT to_user_id FROM proposals WHERE id = proposal_id
        )
    )
  );

-- RLS Policies for escrow_transactions
CREATE POLICY "Users can view their escrow transactions" ON escrow_transactions
  FOR SELECT USING (
    contract_id IN (
      SELECT id FROM contracts WHERE 
        auth.uid() = created_by OR 
        auth.uid() IN (
          SELECT from_user_id FROM proposals WHERE id = proposal_id
          UNION
          SELECT to_user_id FROM proposals WHERE id = proposal_id
        )
    )
  );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_contracts_proposal_id ON contracts(proposal_id);
CREATE INDEX IF NOT EXISTS idx_contracts_created_by ON contracts(created_by);
CREATE INDEX IF NOT EXISTS idx_contract_milestones_contract_id ON contract_milestones(contract_id);
CREATE INDEX IF NOT EXISTS idx_contract_milestones_status ON contract_milestones(status);
CREATE INDEX IF NOT EXISTS idx_escrow_transactions_contract_id ON escrow_transactions(contract_id);
CREATE INDEX IF NOT EXISTS idx_escrow_transactions_milestone_id ON escrow_transactions(milestone_id);

-- Create function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_contracts_updated_at BEFORE UPDATE ON contracts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_contract_milestones_updated_at BEFORE UPDATE ON contract_milestones
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_escrow_transactions_updated_at BEFORE UPDATE ON escrow_transactions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
