-- V3: Adicionar colunas de auditoria nas tabelas existentes
-- As tabelas categories, ingredients e products já possuem created_at e updated_at
-- Vamos adicionar created_by e updated_by para auditoria completa

ALTER TABLE categories ADD COLUMN IF NOT EXISTS created_by VARCHAR(50);
ALTER TABLE categories ADD COLUMN IF NOT EXISTS updated_by VARCHAR(50);

ALTER TABLE ingredients ADD COLUMN IF NOT EXISTS created_by VARCHAR(50);
ALTER TABLE ingredients ADD COLUMN IF NOT EXISTS updated_by VARCHAR(50);

ALTER TABLE products ADD COLUMN IF NOT EXISTS created_by VARCHAR(50);
ALTER TABLE products ADD COLUMN IF NOT EXISTS updated_by VARCHAR(50);

ALTER TABLE sales ADD COLUMN IF NOT EXISTS created_by VARCHAR(50);
ALTER TABLE sales ADD COLUMN IF NOT EXISTS updated_by VARCHAR(50);
ALTER TABLE sales ADD COLUMN IF NOT EXISTS canceled_date TIMESTAMP WITH TIME ZONE;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS canceled_by VARCHAR(50);