-- M.M.H Delivery Management System - Database Schema
-- PostgreSQL Database

-- ============================================
-- טבלת משתמשים (Users)
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    role VARCHAR(20) NOT NULL DEFAULT 'user', -- admin, manager, dispatcher, user
    avatar_url TEXT,
    is_active BOOLEAN DEFAULT true,
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- טבלת שליחים (Couriers)
-- ============================================
CREATE TABLE IF NOT EXISTS couriers (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) UNIQUE NOT NULL,
    whatsapp_phone VARCHAR(20),
    email VARCHAR(100),
    vehicle_type VARCHAR(50) NOT NULL, -- motorcycle, car, van, truck
    license_plate VARCHAR(20),
    avatar_url TEXT,
    rating DECIMAL(3,2) DEFAULT 0.00,
    total_deliveries INTEGER DEFAULT 0,
    completed_deliveries INTEGER DEFAULT 0,
    cancelled_deliveries INTEGER DEFAULT 0,
    status VARCHAR(20) DEFAULT 'available', -- available, busy, offline, blocked
    commission_rate DECIMAL(5,2) DEFAULT 0.00, -- אחוז עמלה
    is_blacklisted BOOLEAN DEFAULT false,
    blacklist_reason TEXT,
    notes TEXT,
    join_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- טבלת לקוחות (Customers)
-- ============================================
CREATE TABLE IF NOT EXISTS customers (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    company_name VARCHAR(100),
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(100),
    address TEXT,
    city VARCHAR(50),
    is_vip BOOLEAN DEFAULT false,
    discount_rate DECIMAL(5,2) DEFAULT 0.00,
    total_spent DECIMAL(10,2) DEFAULT 0.00,
    total_deliveries INTEGER DEFAULT 0,
    rating DECIMAL(3,2) DEFAULT 0.00,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- טבלת משלוחים (Deliveries)
-- ============================================
CREATE TABLE IF NOT EXISTS deliveries (
    id SERIAL PRIMARY KEY,
    delivery_number VARCHAR(20) UNIQUE NOT NULL,
    customer_id INTEGER REFERENCES customers(id),
    courier_id INTEGER REFERENCES couriers(id),
    
    -- פרטי איסוף
    pickup_address TEXT NOT NULL,
    pickup_city VARCHAR(50),
    pickup_lat DECIMAL(10,8),
    pickup_lng DECIMAL(11,8),
    pickup_contact_name VARCHAR(100),
    pickup_contact_phone VARCHAR(20),
    pickup_time TIMESTAMP,
    
    -- פרטי מסירה
    delivery_address TEXT NOT NULL,
    delivery_city VARCHAR(50),
    delivery_lat DECIMAL(10,8),
    delivery_lng DECIMAL(11,8),
    delivery_contact_name VARCHAR(100),
    delivery_contact_phone VARCHAR(20),
    delivery_time TIMESTAMP,
    
    -- פרטי חבילה
    package_size VARCHAR(20), -- small, medium, large, xlarge
    package_weight DECIMAL(10,2),
    package_description TEXT,
    package_value DECIMAL(10,2),
    
    -- סוג משלוח
    delivery_type VARCHAR(30) NOT NULL, -- regular, express, legal, distribution
    vehicle_type_required VARCHAR(50),
    urgency VARCHAR(20) DEFAULT 'normal', -- normal, urgent, express
    
    -- מרחק ותזמון
    distance_km DECIMAL(10,2),
    estimated_duration INTEGER, -- בדקות
    scheduled_pickup TIMESTAMP,
    scheduled_delivery TIMESTAMP,
    
    -- פיננסי
    customer_price DECIMAL(10,2) NOT NULL,
    courier_payment DECIMAL(10,2),
    commission DECIMAL(10,2),
    profit DECIMAL(10,2),
    payment_status VARCHAR(20) DEFAULT 'pending', -- pending, paid, cancelled
    
    -- סטטוס ומעקב
    status VARCHAR(30) DEFAULT 'pending', -- pending, assigned, picked_up, in_transit, delivered, cancelled, failed
    assigned_at TIMESTAMP,
    picked_up_at TIMESTAMP,
    delivered_at TIMESTAMP,
    
    -- תיעוד
    pickup_proof_url TEXT, -- תמונה בקבלה
    delivery_proof_url TEXT, -- תמונה במסירה
    signature_url TEXT, -- חתימה דיגיטלית
    
    -- הערות
    notes TEXT,
    special_instructions TEXT,
    cancel_reason TEXT,
    
    -- מטא-דאטה
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- טבלת היסטוריית סטטוסים (Delivery History)
-- ============================================
CREATE TABLE IF NOT EXISTS delivery_history (
    id SERIAL PRIMARY KEY,
    delivery_id INTEGER REFERENCES deliveries(id) ON DELETE CASCADE,
    status VARCHAR(30) NOT NULL,
    location_lat DECIMAL(10,8),
    location_lng DECIMAL(11,8),
    notes TEXT,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- טבלת טיקטים (Tickets/Issues)
-- ============================================
CREATE TABLE IF NOT EXISTS tickets (
    id SERIAL PRIMARY KEY,
    ticket_number VARCHAR(20) UNIQUE NOT NULL,
    delivery_id INTEGER REFERENCES deliveries(id),
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    priority VARCHAR(20) DEFAULT 'medium', -- low, medium, high, urgent
    status VARCHAR(20) DEFAULT 'open', -- open, in_progress, resolved, closed
    category VARCHAR(50), -- damaged_package, delay, lost, customer_complaint, other
    assigned_to INTEGER REFERENCES users(id),
    created_by INTEGER REFERENCES users(id),
    resolved_at TIMESTAMP,
    resolution_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- טבלת תגובות לטיקטים (Ticket Comments)
-- ============================================
CREATE TABLE IF NOT EXISTS ticket_comments (
    id SERIAL PRIMARY KEY,
    ticket_id INTEGER REFERENCES tickets(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id),
    comment TEXT NOT NULL,
    attachment_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- טבלת דירוגים (Ratings)
-- ============================================
CREATE TABLE IF NOT EXISTS ratings (
    id SERIAL PRIMARY KEY,
    delivery_id INTEGER REFERENCES deliveries(id),
    courier_id INTEGER REFERENCES couriers(id),
    customer_id INTEGER REFERENCES customers(id),
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    review TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- טבלת הודעות WhatsApp (WhatsApp Messages)
-- ============================================
CREATE TABLE IF NOT EXISTS whatsapp_messages (
    id SERIAL PRIMARY KEY,
    delivery_id INTEGER REFERENCES deliveries(id),
    courier_id INTEGER REFERENCES couriers(id),
    message_type VARCHAR(30), -- announcement, private, response
    message_text TEXT NOT NULL,
    message_id VARCHAR(100), -- Whapi message ID
    status VARCHAR(20) DEFAULT 'sent', -- sent, delivered, read, failed
    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    delivered_at TIMESTAMP,
    read_at TIMESTAMP
);

-- ============================================
-- טבלת התראות (Notifications)
-- ============================================
CREATE TABLE IF NOT EXISTS notifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(30), -- info, warning, error, success
    link TEXT,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- טבלת הגדרות תמחור (Pricing Rules)
-- ============================================
CREATE TABLE IF NOT EXISTS pricing_rules (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    delivery_type VARCHAR(30),
    vehicle_type VARCHAR(50),
    base_price DECIMAL(10,2) NOT NULL,
    price_per_km DECIMAL(10,2),
    urgency_multiplier DECIMAL(5,2) DEFAULT 1.00,
    min_price DECIMAL(10,2),
    max_price DECIMAL(10,2),
    commission_rate DECIMAL(5,2) DEFAULT 20.00,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- טבלת תבניות הודעות (Message Templates)
-- ============================================
CREATE TABLE IF NOT EXISTS message_templates (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(30), -- announcement, confirmation, reminder
    template_text TEXT NOT NULL,
    variables JSONB, -- {pickup_address}, {delivery_address}, etc.
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- טבלת audit logs (מעקב אחר פעולות)
-- ============================================
CREATE TABLE IF NOT EXISTS audit_logs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    action VARCHAR(50) NOT NULL,
    entity_type VARCHAR(50), -- delivery, courier, customer, etc.
    entity_id INTEGER,
    old_value JSONB,
    new_value JSONB,
    ip_address VARCHAR(45),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- טבלת הגדרות מערכת (System Settings)
-- ============================================
CREATE TABLE IF NOT EXISTS system_settings (
    id SERIAL PRIMARY KEY,
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value TEXT,
    setting_type VARCHAR(20), -- string, number, boolean, json
    description TEXT,
    updated_by INTEGER REFERENCES users(id),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- Indexes לביצועים
-- ============================================
CREATE INDEX idx_deliveries_status ON deliveries(status);
CREATE INDEX idx_deliveries_customer ON deliveries(customer_id);
CREATE INDEX idx_deliveries_courier ON deliveries(courier_id);
CREATE INDEX idx_deliveries_created ON deliveries(created_at);
CREATE INDEX idx_couriers_status ON couriers(status);
CREATE INDEX idx_customers_phone ON customers(phone);
CREATE INDEX idx_tickets_status ON tickets(status);
CREATE INDEX idx_whatsapp_delivery ON whatsapp_messages(delivery_id);
CREATE INDEX idx_notifications_user ON notifications(user_id, is_read);

-- ============================================
-- Triggers לעדכון אוטומטי של updated_at
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_couriers_updated_at BEFORE UPDATE ON couriers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_customers_updated_at BEFORE UPDATE ON customers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_deliveries_updated_at BEFORE UPDATE ON deliveries
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- נתונים ראשוניים (Initial Data)
-- ============================================

-- משתמש Admin ראשוני (סיסמה: admin123)
INSERT INTO users (username, email, password_hash, full_name, role) 
VALUES ('admin', 'admin@mmh.co.il', '$2a$10$YourHashedPasswordHere', 'מנהל מערכת', 'admin')
ON CONFLICT (username) DO NOTHING;

-- הגדרות תמחור בסיסיות
INSERT INTO pricing_rules (name, delivery_type, vehicle_type, base_price, price_per_km, commission_rate)
VALUES 
    ('משלוח רגיל - אופנוע', 'regular', 'motorcycle', 30.00, 2.00, 20.00),
    ('משלוח רגיל - רכב', 'regular', 'car', 50.00, 3.00, 20.00),
    ('משלוח אקספרס - אופנוע', 'express', 'motorcycle', 50.00, 3.00, 20.00),
    ('משלוח משפטי', 'legal', 'car', 80.00, 4.00, 25.00)
ON CONFLICT DO NOTHING;

-- תבניות הודעות
INSERT INTO message_templates (name, type, template_text)
VALUES 
    ('הכרזת משלוח', 'announcement', '🚚 *משלוח חדש!*\n\n📍 מוצא: {pickup_address}\n📍 יעד: {delivery_address}\n📏 מרחק: {distance} ק"מ\n💰 תשלום: ₪{courier_payment}\n⏰ זמן: {scheduled_time}\n\n❓ פרטים נוספים: {notes}'),
    ('אישור הקצאה', 'confirmation', '✅ *המשלוח הוקצה אליך!*\n\nמספר משלוח: {delivery_number}\n\nפרטי איסוף:\n📍 {pickup_address}\n📞 {pickup_contact}\n\nפרטי מסירה:\n📍 {delivery_address}\n📞 {delivery_contact}\n\nבהצלחה! 🚀'),
    ('תזכורת משלוח', 'reminder', '⏰ *תזכורת - משלוח ממתין*\n\nמספר: {delivery_number}\nאיסוף מ: {pickup_address}\nזמן מתוכנן: {scheduled_time}')
ON CONFLICT DO NOTHING;

-- הגדרות מערכת בסיסיות
INSERT INTO system_settings (setting_key, setting_value, setting_type, description)
VALUES 
    ('whatsapp_api_key', '', 'string', 'Whapi.Cloud API Key'),
    ('whatsapp_phone', '', 'string', 'מספר WhatsApp Business'),
    ('whatsapp_group_id', '', 'string', 'Group ID של קבוצת השליחים'),
    ('default_commission_rate', '20', 'number', 'אחוז עמלה ברירת מחדל'),
    ('response_timeout_minutes', '10', 'number', 'זמן המתנה לתגובת שליח בדקות'),
    ('auto_backup_enabled', 'true', 'boolean', 'גיבוי אוטומטי מופעל'),
    ('sms_gateway_enabled', 'false', 'boolean', 'שליחת SMS מופעלת')
ON CONFLICT (setting_key) DO NOTHING;
