-- Trading Simulation Platform Database Schema
-- PostgreSQL 15+ Compatible

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Users and Authentication
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    profile JSONB DEFAULT '{}'::jsonb,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Trading Accounts
CREATE TABLE trading_accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    account_type VARCHAR(20) DEFAULT 'SIMULATION', -- SIMULATION, PAPER, LIVE
    initial_balance DECIMAL(15,2) NOT NULL DEFAULT 1000000.00,
    current_balance DECIMAL(15,2) NOT NULL DEFAULT 1000000.00,
    available_margin DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    used_margin DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    leverage_multiplier DECIMAL(3,1) DEFAULT 2.5,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Stock Universe (Nifty 500)
CREATE TABLE stocks (
    symbol VARCHAR(20) PRIMARY KEY,
    company_name VARCHAR(200) NOT NULL,
    isin VARCHAR(12),
    sector VARCHAR(100),
    industry VARCHAR(100),
    market_cap BIGINT,
    lot_size INTEGER DEFAULT 1,
    tick_size DECIMAL(4,2) DEFAULT 0.05,
    is_active BOOLEAN DEFAULT TRUE,
    listed_date DATE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Orders
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    account_id UUID NOT NULL REFERENCES trading_accounts(id) ON DELETE CASCADE,
    symbol VARCHAR(20) NOT NULL REFERENCES stocks(symbol),
    order_type VARCHAR(20) NOT NULL, -- MARKET, LIMIT, STOP_LOSS, STOP_LIMIT
    side VARCHAR(10) NOT NULL, -- BUY, SELL
    quantity INTEGER NOT NULL,
    price DECIMAL(10,2),
    stop_price DECIMAL(10,2),
    status VARCHAR(20) DEFAULT 'PENDING', -- PENDING, FILLED, PARTIALLY_FILLED, CANCELLED, REJECTED
    filled_quantity INTEGER DEFAULT 0,
    avg_fill_price DECIMAL(10,2),
    time_in_force VARCHAR(10) DEFAULT 'DAY', -- DAY, GTC, IOC, FOK
    is_intraday BOOLEAN DEFAULT FALSE,
    leverage_used DECIMAL(3,1) DEFAULT 1.0,
    margin_required DECIMAL(15,2),
    fees_calculated DECIMAL(10,2) DEFAULT 0.00,
    metadata JSONB DEFAULT '{}'::jsonb,
    placed_at TIMESTAMP DEFAULT NOW(),
    executed_at TIMESTAMP,
    cancelled_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Positions
CREATE TABLE positions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    account_id UUID NOT NULL REFERENCES trading_accounts(id) ON DELETE CASCADE,
    symbol VARCHAR(20) NOT NULL REFERENCES stocks(symbol),
    quantity INTEGER NOT NULL DEFAULT 0,
    avg_price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    market_value DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    unrealized_pnl DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    realized_pnl DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    is_intraday BOOLEAN DEFAULT FALSE,
    leverage_used DECIMAL(3,1) DEFAULT 1.0,
    margin_used DECIMAL(15,2) DEFAULT 0.00,
    last_updated_price DECIMAL(10,2),
    last_updated_at TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(account_id, symbol, is_intraday)
);

-- Trade History
CREATE TABLE trades (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id),
    account_id UUID NOT NULL REFERENCES trading_accounts(id) ON DELETE CASCADE,
    symbol VARCHAR(20) NOT NULL REFERENCES stocks(symbol),
    side VARCHAR(10) NOT NULL,
    quantity INTEGER NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    fees JSONB NOT NULL DEFAULT '{}'::jsonb, -- Breakdown of all fees
    total_fees DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    is_intraday BOOLEAN DEFAULT FALSE,
    leverage_used DECIMAL(3,1) DEFAULT 1.0,
    executed_at TIMESTAMP NOT NULL,
    settlement_date DATE,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Corporate Actions
CREATE TABLE corporate_actions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    symbol VARCHAR(20) NOT NULL REFERENCES stocks(symbol),
    action_type VARCHAR(30) NOT NULL, -- DIVIDEND, STOCK_SPLIT, BONUS, RIGHTS, MERGER
    ratio_from INTEGER,
    ratio_to INTEGER,
    amount DECIMAL(10,2), -- For dividends
    ex_date DATE NOT NULL,
    record_date DATE,
    payment_date DATE,
    description TEXT,
    is_processed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Fee Structure Configuration
CREATE TABLE fee_structure (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    fee_type VARCHAR(30) NOT NULL, -- BROKERAGE, STT, EXCHANGE_TXN, GST, STAMP_DUTY
    calculation_method VARCHAR(20) NOT NULL, -- PERCENTAGE, FLAT, SLAB
    rate DECIMAL(8,6), -- Percentage or flat amount
    min_amount DECIMAL(10,2) DEFAULT 0.00,
    max_amount DECIMAL(10,2),
    applicable_for VARCHAR(20) DEFAULT 'ALL', -- BUY, SELL, ALL
    is_intraday_specific BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    effective_from DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Simulation Sessions
CREATE TABLE simulation_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    account_id UUID NOT NULL REFERENCES trading_accounts(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    start_date DATE NOT NULL,
    current_date DATE NOT NULL,
    end_date DATE,
    time_acceleration INTEGER DEFAULT 1, -- 1x, 2x, 5x, etc.
    is_active BOOLEAN DEFAULT TRUE,
    strategy_description TEXT,
    performance_metrics JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Performance Metrics (Pre-calculated for faster queries)
CREATE TABLE portfolio_snapshots (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    account_id UUID NOT NULL REFERENCES trading_accounts(id) ON DELETE CASCADE,
    snapshot_date DATE NOT NULL,
    total_value DECIMAL(15,2) NOT NULL,
    cash_balance DECIMAL(15,2) NOT NULL,
    invested_value DECIMAL(15,2) NOT NULL,
    unrealized_pnl DECIMAL(15,2) NOT NULL,
    realized_pnl DECIMAL(15,2) NOT NULL,
    total_pnl DECIMAL(15,2) NOT NULL,
    day_change DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    day_change_percent DECIMAL(8,4) NOT NULL DEFAULT 0.00,
    total_return_percent DECIMAL(8,4) NOT NULL DEFAULT 0.00,
    metrics JSONB DEFAULT '{}'::jsonb, -- Additional metrics like Sharpe ratio, max drawdown, etc.
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(account_id, snapshot_date)
);

-- Indexes for Performance
CREATE INDEX idx_orders_account_status ON orders(account_id, status);
CREATE INDEX idx_orders_symbol_placed ON orders(symbol, placed_at);
CREATE INDEX idx_positions_account_symbol ON positions(account_id, symbol);
CREATE INDEX idx_trades_account_executed ON trades(account_id, executed_at);
CREATE INDEX idx_trades_symbol_executed ON trades(symbol, executed_at);
CREATE INDEX idx_stocks_active ON stocks(is_active) WHERE is_active = TRUE;
CREATE INDEX idx_corporate_actions_symbol_date ON corporate_actions(symbol, ex_date);
CREATE INDEX idx_portfolio_snapshots_account_date ON portfolio_snapshots(account_id, snapshot_date);

-- Insert default fee structure (SEBI compliant rates as of 2024)
INSERT INTO fee_structure (fee_type, calculation_method, rate, min_amount, max_amount, applicable_for, is_intraday_specific, is_active) VALUES
-- Brokerage
('BROKERAGE', 'PERCENTAGE', 0.0003, 0.00, 20.00, 'ALL', FALSE, TRUE), -- 0.03% or ₹20 whichever is lower
('BROKERAGE', 'FLAT', 20.00, 20.00, 20.00, 'ALL', TRUE, TRUE), -- Flat ₹20 for intraday

-- STT (Securities Transaction Tax)
('STT', 'PERCENTAGE', 0.001, 0.00, NULL, 'SELL', FALSE, TRUE), -- 0.1% on sell side for delivery
('STT', 'PERCENTAGE', 0.00025, 0.00, NULL, 'ALL', TRUE, TRUE), -- 0.025% on both sides for intraday

-- Exchange Transaction Charges
('EXCHANGE_TXN', 'PERCENTAGE', 0.0000345, 0.00, NULL, 'ALL', FALSE, TRUE), -- NSE: 0.00345%

-- GST on brokerage and exchange charges
('GST', 'PERCENTAGE', 0.18, 0.00, NULL, 'ALL', FALSE, TRUE), -- 18% GST

-- Stamp Duty
('STAMP_DUTY', 'PERCENTAGE', 0.00015, 0.00, 1500.00, 'BUY', FALSE, TRUE); -- 0.015% or ₹1500 whichever is lower

-- Insert sample Nifty 500 stocks (first 50 for testing)
INSERT INTO stocks (symbol, company_name, sector, industry, lot_size, is_active) VALUES
('RELIANCE', 'Reliance Industries Limited', 'Energy', 'Oil & Gas Refining', 1, TRUE),
('TCS', 'Tata Consultancy Services Limited', 'Information Technology', 'IT Services', 1, TRUE),
('HDFCBANK', 'HDFC Bank Limited', 'Financial Services', 'Private Sector Bank', 1, TRUE),
('ICICIBANK', 'ICICI Bank Limited', 'Financial Services', 'Private Sector Bank', 1, TRUE),
('HINDUNILVR', 'Hindustan Unilever Limited', 'FMCG', 'Personal Care', 1, TRUE),
('INFY', 'Infosys Limited', 'Information Technology', 'IT Services', 1, TRUE),
('ITC', 'ITC Limited', 'FMCG', 'Tobacco', 1, TRUE),
('SBIN', 'State Bank of India', 'Financial Services', 'Public Sector Bank', 1, TRUE),
('BHARTIARTL', 'Bharti Airtel Limited', 'Telecom', 'Telecom Services', 1, TRUE),
('KOTAKBANK', 'Kotak Mahindra Bank Limited', 'Financial Services', 'Private Sector Bank', 1, TRUE);

-- Create default admin user (password: admin123)
INSERT INTO users (email, password_hash, first_name, last_name, is_active) VALUES
('admin@trading-sim.com', crypt('admin123', gen_salt('bf')), 'Admin', 'User', TRUE);

-- Create default trading account for admin
INSERT INTO trading_accounts (user_id, name, initial_balance, current_balance) 
SELECT id, 'Default Simulation Account', 1000000.00, 1000000.00 
FROM users WHERE email = 'admin@trading-sim.com';
