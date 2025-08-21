-- Lucky Level Platform Migration - Multi-chain Escrow Support
-- Adds support for Polygon and BSC chains, KYC/KYB levels, and enhanced payment processing

-- Add multi-chain support columns to users table
ALTER TABLE users ADD COLUMN IF NOT EXISTS kyc_level INTEGER DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS kyb_level INTEGER DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS preferred_chain VARCHAR(20) DEFAULT 'polygon';
ALTER TABLE users ADD COLUMN IF NOT EXISTS wallet_addresses JSONB DEFAULT '{}';

-- Create escrow contracts table for multi-chain support
CREATE TABLE IF NOT EXISTS escrow_contracts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    contract_id VARCHAR(100) UNIQUE NOT NULL,
    client_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    freelancer_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    amount DECIMAL(18,8) NOT NULL,
    token_address VARCHAR(42) NOT NULL,
    token_symbol VARCHAR(10) NOT NULL,
    chain VARCHAR(20) NOT NULL DEFAULT 'polygon',
    status VARCHAR(20) DEFAULT 'pending',
    dispute_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    funded_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    disputed_at TIMESTAMP WITH TIME ZONE,
    resolved_at TIMESTAMP WITH TIME ZONE,
    metadata JSONB DEFAULT '{}'
);

-- Create payment transactions table
CREATE TABLE IF NOT EXISTS payment_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    escrow_id UUID REFERENCES escrow_contracts(id) ON DELETE SET NULL,
    transaction_hash VARCHAR(66),
    amount DECIMAL(18,8) NOT NULL,
    token_symbol VARCHAR(10) NOT NULL,
    chain VARCHAR(20) NOT NULL,
    transaction_type VARCHAR(20) NOT NULL, -- 'deposit', 'release', 'refund', 'fee'
    status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    confirmed_at TIMESTAMP WITH TIME ZONE,
    metadata JSONB DEFAULT '{}'
);

-- Create KYC/KYB verification table
CREATE TABLE IF NOT EXISTS kyc_verifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    verification_type VARCHAR(10) NOT NULL, -- 'kyc' or 'kyb'
    level INTEGER NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    provider VARCHAR(50),
    provider_id VARCHAR(100),
    documents JSONB DEFAULT '[]',
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    reviewed_at TIMESTAMP WITH TIME ZONE,
    approved_at TIMESTAMP WITH TIME ZONE,
    rejected_at TIMESTAMP WITH TIME ZONE,
    rejection_reason TEXT,
    metadata JSONB DEFAULT '{}'
);

-- Create dispute resolution table
CREATE TABLE IF NOT EXISTS dispute_resolutions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    escrow_id UUID REFERENCES escrow_contracts(id) ON DELETE CASCADE,
    initiated_by UUID REFERENCES profiles(id) ON DELETE CASCADE,
    reason TEXT NOT NULL,
    evidence JSONB DEFAULT '[]',
    status VARCHAR(20) DEFAULT 'open',
    assigned_mediator UUID REFERENCES profiles(id) ON DELETE SET NULL,
    resolution TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    resolved_at TIMESTAMP WITH TIME ZONE,
    metadata JSONB DEFAULT '{}'
);

-- Create platform fees table
CREATE TABLE IF NOT EXISTS platform_fees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    escrow_id UUID REFERENCES escrow_contracts(id) ON DELETE CASCADE,
    fee_type VARCHAR(20) NOT NULL, -- 'platform', 'gas', 'dispute'
    amount DECIMAL(18,8) NOT NULL,
    token_symbol VARCHAR(10) NOT NULL,
    chain VARCHAR(20) NOT NULL,
    collected_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    transaction_hash VARCHAR(66),
    metadata JSONB DEFAULT '{}'
);

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_escrow_contracts_client ON escrow_contracts(client_id);
CREATE INDEX IF NOT EXISTS idx_escrow_contracts_freelancer ON escrow_contracts(freelancer_id);
CREATE INDEX IF NOT EXISTS idx_escrow_contracts_status ON escrow_contracts(status);
CREATE INDEX IF NOT EXISTS idx_escrow_contracts_chain ON escrow_contracts(chain);
CREATE INDEX IF NOT EXISTS idx_payment_transactions_user ON payment_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_payment_transactions_escrow ON payment_transactions(escrow_id);
CREATE INDEX IF NOT EXISTS idx_payment_transactions_hash ON payment_transactions(transaction_hash);
CREATE INDEX IF NOT EXISTS idx_kyc_verifications_user ON kyc_verifications(user_id);
CREATE INDEX IF NOT EXISTS idx_dispute_resolutions_escrow ON dispute_resolutions(escrow_id);

-- Enable RLS on new tables
ALTER TABLE escrow_contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE kyc_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE dispute_resolutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_fees ENABLE ROW LEVEL SECURITY;

-- RLS Policies for escrow_contracts
CREATE POLICY "Users can view their own escrow contracts" ON escrow_contracts
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE profiles.id = client_id AND profiles.user_id = auth.uid()
        ) OR EXISTS (
            SELECT 1 FROM profiles 
            WHERE profiles.id = freelancer_id AND profiles.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can create escrow contracts" ON escrow_contracts
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE profiles.id = client_id AND profiles.user_id = auth.uid()
        )
    );

-- RLS Policies for payment_transactions
CREATE POLICY "Users can view their own transactions" ON payment_transactions
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE profiles.id = user_id AND profiles.user_id = auth.uid()
        )
    );

-- RLS Policies for kyc_verifications
CREATE POLICY "Users can view their own KYC verifications" ON kyc_verifications
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE profiles.id = user_id AND profiles.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can create their own KYC verifications" ON kyc_verifications
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE profiles.id = user_id AND profiles.user_id = auth.uid()
        )
    );

-- RLS Policies for dispute_resolutions
CREATE POLICY "Users can view disputes they're involved in" ON dispute_resolutions
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM escrow_contracts ec
            JOIN profiles p1 ON ec.client_id = p1.id
            JOIN profiles p2 ON ec.freelancer_id = p2.id
            WHERE ec.id = escrow_id 
            AND (p1.user_id = auth.uid() OR p2.user_id = auth.uid())
        )
    );

-- Update users table with new plan structure
ALTER TABLE users ADD COLUMN IF NOT EXISTS connects_balance INTEGER DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS monthly_connects_used INTEGER DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS connects_reset_date TIMESTAMP WITH TIME ZONE;

-- Create connects usage tracking table
CREATE TABLE IF NOT EXISTS connects_usage (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    action_type VARCHAR(50) NOT NULL, -- 'job_application', 'direct_message', 'proposal_submission'
    connects_used INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'
);

-- Enable RLS on connects_usage
ALTER TABLE connects_usage ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own connects usage" ON connects_usage
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE profiles.id = user_id AND profiles.user_id = auth.uid()
        )
    );

-- Add chain configuration
CREATE TABLE IF NOT EXISTS chain_configs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    chain_name VARCHAR(20) UNIQUE NOT NULL,
    chain_id INTEGER NOT NULL,
    rpc_url TEXT NOT NULL,
    explorer_url TEXT NOT NULL,
    native_token VARCHAR(10) NOT NULL,
    escrow_contract_address VARCHAR(42) NOT NULL,
    supported_tokens JSONB DEFAULT '[]',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default chain configurations
INSERT INTO chain_configs (chain_name, chain_id, rpc_url, explorer_url, native_token, escrow_contract_address, supported_tokens) VALUES
('polygon', 137, 'https://polygon-rpc.com', 'https://polygonscan.com', 'MATIC', '0x1234567890123456789012345678901234567890', '[{"symbol":"USDC","address":"0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174","decimals":6},{"symbol":"USDT","address":"0xc2132D05D31c914a87C6611C10748AEb04B58e8F","decimals":6}]'),
('bsc', 56, 'https://bsc-dataseed.binance.org', 'https://bscscan.com', 'BNB', '0x1234567890123456789012345678901234567890', '[{"symbol":"USDC","address":"0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d","decimals":18},{"symbol":"USDT","address":"0x55d398326f99059fF775485246999027B3197955","decimals":18}]')
ON CONFLICT (chain_name) DO NOTHING;

COMMENT ON TABLE escrow_contracts IS 'Multi-chain escrow contracts for secure payments';
COMMENT ON TABLE payment_transactions IS 'Blockchain transaction tracking';
COMMENT ON TABLE kyc_verifications IS 'KYC/KYB verification records';
COMMENT ON TABLE dispute_resolutions IS 'Escrow dispute resolution system';
COMMENT ON TABLE connects_usage IS 'Tracking of connects usage for different actions';
COMMENT ON TABLE chain_configs IS 'Supported blockchain configurations';
