-- =============================================
-- BANCO DE DADOS: HelpCode
-- Sistema de Solicitação de Apoio de Emergência
-- =============================================

-- Tabela de Categorias de Apoio
CREATE TABLE support_categories (
    id VARCHAR(24) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    color_hex VARCHAR(7),
    icon_name VARCHAR(50),
    is_active BOOLEAN DEFAULT TRUE,
    display_order INTEGER DEFAULT 0,
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Usuários
CREATE TABLE users (
    id VARCHAR(24) PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role ENUM('admin', 'user') DEFAULT 'user',
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Atendentes
CREATE TABLE attendants (
    id VARCHAR(24) PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    specialties JSON,
    is_available BOOLEAN DEFAULT TRUE,
    current_cases INTEGER DEFAULT 0,
    max_cases INTEGER DEFAULT 10,
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Solicitações de Apoio
CREATE TABLE support_requests (
    id VARCHAR(24) PRIMARY KEY,
    support_type ENUM('medical', 'psychological', 'security', 'social', 'other') NOT NULL,
    requester_name VARCHAR(255) NOT NULL,
    requester_phone VARCHAR(20) NOT NULL,
    requester_email VARCHAR(255),
    location_text VARCHAR(500),
    location_gps VARCHAR(50),
    urgency_level ENUM('low', 'medium', 'high', 'critical') DEFAULT 'medium',
    status ENUM('pending', 'in_progress', 'resolved', 'cancelled') DEFAULT 'pending',
    description TEXT,
    assigned_to VARCHAR(24),
    created_by VARCHAR(24),
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (assigned_to) REFERENCES attendants(id),
    FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Índices para Performance
CREATE INDEX idx_requests_status ON support_requests(status);
CREATE INDEX idx_requests_urgency ON support_requests(urgency_level);
CREATE INDEX idx_requests_created ON support_requests(created_date DESC);

-- DADOS INICIAIS
INSERT INTO support_categories (id, name, description, color_hex, icon_name, display_order) VALUES
('cat_001', 'Apoio Médico', 'Emergências de saúde', '#EF4444', 'HeartPulse', 1),
('cat_002', 'Apoio Psicológico', 'Suporte emocional', '#8B5CF6', 'Brain', 2),
('cat_003', 'Apoio de Segurança', 'Situações de risco', '#3B82F6', 'Shield', 3),
('cat_004', 'Apoio Social', 'Assistência social', '#10B981', 'Users', 4),
('cat_005', 'Outro Tipo', 'Outras situações', '#F97316', 'HelpCircle', 5);