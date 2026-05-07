-- V4: Índices de performance
CREATE INDEX IF NOT EXISTS idx_sale_sale_date ON sales(sale_date);
CREATE INDEX IF NOT EXISTS idx_sale_status ON sales(status);
CREATE INDEX IF NOT EXISTS idx_product_ingredient_product_id ON product_ingredient(product_id);
CREATE INDEX IF NOT EXISTS idx_product_ingredient_ingredient_id ON product_ingredient(ingredient_id);
CREATE INDEX IF NOT EXISTS idx_sale_items_product_id ON sale_items(product_id);
CREATE INDEX IF NOT EXISTS idx_sale_items_sale_id ON sale_items(sale_id);
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_active ON products(active);