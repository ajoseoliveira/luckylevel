-- Lucky Level Financial System Schema
-- Based on comprehensive specification for connects, escrow, payments, and accounting

-- Core user and plan management
CREATE TABLE IF NOT EXISTS plans (
    code VARCHAR(10) PRIMARY KEY,
    monthly_connects INTEGER NOT NULL,
    carry_cap INTEGER NOT NULL,
    features_json JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW()
);

-- Insert default plans
INSERT INTO plans (code, monthly_connects, carry_cap, features_json) VALUES
('FREE', 5, 10, '{"job_applications": true, "basic_messaging": true}'),
('PRO', 20, 60, '{"priority_support": true, "advanced_filters": true, "community_creation": true}'),
('ELITE', 50, 150, '{"premium_badge": true, "advanced_analytics": true, "priority_listing": true}'),
('ENT', 100, 300, '{"dedicated_manager": true, "custom_branding": true, "api_access": true}')
ON CONFLICT (code) DO NOTHING;

-- Update users table to include financial fields
ALTER TABLE users ADD COLUMN IF NOT EXISTS plan VARCHAR(10) DEFAULT 'FREE' REFERENCES plans(code);
ALTER TABLE users ADD COLUMN IF NOT EXISTS plan_started_at TIMESTAMP DEFAULT NOW();
ALTER TABLE users ADD COLUMN IF NOT EXISTS kyc_status VARCHAR(20) DEFAULT 'none';
ALTER TABLE users ADD COLUMN IF NOT EXISTS default_wallet VARCHAR(42);
ALTER TABLE users ADD COLUMN IF NOT EXISTS country VARCHAR(3);

-- Connects balance and ledger
CREATE TABLE IF NOT EXISTS connects_balance (
    user_id UUID PRIMARY KEY REFERENCES users(id),
    balance INTEGER DEFAULT 0,
    carry_cap INTEGER DEFAULT 10,
    renew_day INTEGER DEFAULT 1,
    last_grant_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS connects_ledger (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    type VARCHAR(20) NOT NULL CHECK (type IN ('grant', 'purchase', 'consume', 'bonus', 'revoke', 'refund')),
    qty INTEGER NOT NULL,
    ref_id UUID,
    ref_type VARCHAR(50),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Payment system
CREATE TABLE IF NOT EXISTS payment_intents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    purpose VARCHAR(20) NOT NULL CHECK (purpose IN ('connects', 'escrow_fund')),
    method VARCHAR(20) NOT NULL CHECK (method IN ('fiat_transak', 'crypto')),
    amount_fiat DECIMAL(10,2),
    fiat_ccy VARCHAR(3),
    amount_crypto DECIMAL(18,8),
    crypto_ccy VARCHAR(10),
    state VARCHAR(20) DEFAULT 'CREATED' CHECK (state IN ('CREATED', 'AWAITING_PAYMENT', 'PROCESSING', 'SETTLED', 'FAILED', 'EXPIRED', 'CANCELED')),
    expires_at TIMESTAMP,
    idempotency_key VARCHAR(100) UNIQUE,
    metadata_json JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS transak_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    payment_intent_id UUID NOT NULL REFERENCES payment_intents(id),
    transak_order_id VARCHAR(100) UNIQUE NOT NULL,
    state VARCHAR(20) DEFAULT 'CREATED',
    raw_payload_json JSONB,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS crypto_deposits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    payment_intent_id UUID NOT NULL REFERENCES payment_intents(id),
    tx_hash VARCHAR(66) UNIQUE NOT NULL,
    network VARCHAR(20) NOT NULL,
    confirmations INTEGER DEFAULT 0,
    state VARCHAR(20) DEFAULT 'PENDING' CHECK (state IN ('PENDING', 'CONFIRMED', 'FAILED')),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Enhanced job system for financial integration
ALTER TABLE job_posts ADD COLUMN IF NOT EXISTS price DECIMAL(10,2);
ALTER TABLE job_posts ADD COLUMN IF NOT EXISTS currency VARCHAR(10) DEFAULT 'USD';
ALTER TABLE job_posts ADD COLUMN IF NOT EXISTS network VARCHAR(20);
ALTER TABLE job_posts ADD COLUMN IF NOT EXISTS token_ccy VARCHAR(10);

-- Proposals system
CREATE TABLE IF NOT EXISTS proposals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id UUID NOT NULL REFERENCES job_posts(id),
    dev_id UUID NOT NULL REFERENCES users(id),
    price DECIMAL(10,2) NOT NULL,
    milestones_json JSONB DEFAULT '[]',
    state VARCHAR(20) DEFAULT 'submitted' CHECK (state IN ('submitted', 'approved', 'rejected')),
    message TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Escrow system
CREATE TABLE IF NOT EXISTS escrows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id UUID NOT NULL REFERENCES job_posts(id),
    proposal_id UUID NOT NULL REFERENCES proposals(id),
    studio_id UUID NOT NULL REFERENCES users(id),
    dev_id UUID NOT NULL REFERENCES users(id),
    amount DECIMAL(18,8) NOT NULL,
    token_ccy VARCHAR(10) NOT NULL,
    network VARCHAR(20) NOT NULL,
    state VARCHAR(30) DEFAULT 'CREATED' CHECK (state IN ('CREATED', 'FUNDING_PENDING', 'FUNDED', 'IN_PROGRESS', 'DELIVERY_SUBMITTED', 'APPROVAL_PENDING', 'RELEASED', 'DISPUTED', 'REFUNDED', 'CLOSED')),
    contract_addr VARCHAR(42),
    studio_approved BOOLEAN DEFAULT FALSE,
    dev_approved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS escrow_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    escrow_id UUID NOT NULL REFERENCES escrows(id),
    type VARCHAR(30) NOT NULL,
    by_user UUID REFERENCES users(id),
    data_json JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW()
);

-- Milestones
CREATE TABLE IF NOT EXISTS milestones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    escrow_id UUID NOT NULL REFERENCES escrows(id),
    idx INTEGER NOT NULL,
    title VARCHAR(200) NOT NULL,
    amount DECIMAL(18,8) NOT NULL,
    state VARCHAR(20) DEFAULT 'pending' CHECK (state IN ('pending', 'submitted', 'approved', 'rejected')),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Disputes
CREATE TABLE IF NOT EXISTS disputes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    escrow_id UUID NOT NULL REFERENCES escrows(id),
    opened_by UUID NOT NULL REFERENCES users(id),
    reason TEXT NOT NULL,
    state VARCHAR(30) DEFAULT 'open' CHECK (state IN ('open', 'mediation', 'resolved_release', 'resolved_refund', 'closed')),
    resolution_json JSONB,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Payouts
CREATE TABLE IF NOT EXISTS payouts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    escrow_id UUID NOT NULL REFERENCES escrows(id),
    to_user UUID NOT NULL REFERENCES users(id),
    amount DECIMAL(18,8) NOT NULL,
    token_ccy VARCHAR(10) NOT NULL,
    tx_hash VARCHAR(66),
    state VARCHAR(20) DEFAULT 'pending' CHECK (state IN ('pending', 'sent', 'confirmed', 'failed')),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Fee tracking
CREATE TABLE IF NOT EXISTS fee_ledger (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_type VARCHAR(20) NOT NULL CHECK (source_type IN ('payment', 'escrow_release')),
    source_id UUID NOT NULL,
    kind VARCHAR(20) NOT NULL CHECK (kind IN ('platform_fee', 'network_fee', 'transak_fee')),
    amount DECIMAL(18,8) NOT NULL,
    ccy VARCHAR(10) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Double-entry accounting ledger
CREATE TABLE IF NOT EXISTS accounting_ledger (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entry_type VARCHAR(10) NOT NULL CHECK (entry_type IN ('debit', 'credit')),
    account VARCHAR(50) NOT NULL,
    amount DECIMAL(18,8) NOT NULL,
    ccy VARCHAR(10) NOT NULL,
    ref_type VARCHAR(50),
    ref_id UUID,
    note TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_connects_ledger_user_created ON connects_ledger(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_payment_intents_user_state ON payment_intents(user_id, state);
CREATE INDEX IF NOT EXISTS idx_escrows_studio_state ON escrows(studio_id, state);
CREATE INDEX IF NOT EXISTS idx_escrows_dev_state ON escrows(dev_id, state);
CREATE INDEX IF NOT EXISTS idx_accounting_ledger_ref ON accounting_ledger(ref_type, ref_id);

-- Initialize connects balance for existing users
INSERT INTO connects_balance (user_id, balance, carry_cap)
SELECT id, 5, 10 FROM users 
WHERE id NOT IN (SELECT user_id FROM connects_balance)
ON CONFLICT (user_id) DO NOTHING;
