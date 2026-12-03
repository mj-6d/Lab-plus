-- ==========================================
-- Lab+ Smart LIMS Database Schema (PostgreSQL)
-- ==========================================

-- 1. جدول المستخدمين والصلاحيات
CREATE TABLE users (
    user_id SERIAL PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) CHECK (role IN ('admin', 'doctor', 'technician', 'receptionist')),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. جدول الأطباء المحيلين وحساباتهم
CREATE TABLE doctors (
    doctor_id SERIAL PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    specialty VARCHAR(100),
    phone VARCHAR(20),
    commission_percentage DECIMAL(5, 2) DEFAULT 0.00
);

-- 3. جدول المرضى
CREATE TABLE patients (
    patient_id SERIAL PRIMARY KEY,
    patient_code VARCHAR(20) UNIQUE NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    gender VARCHAR(10) CHECK (gender IN ('Male', 'Female')),
    date_of_birth DATE NOT NULL,
    phone VARCHAR(20) NOT NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. جدول أقسام المختبر
CREATE TABLE departments (
    department_id SERIAL PRIMARY KEY,
    name_ar VARCHAR(100) NOT NULL,
    name_en VARCHAR(100) NOT NULL
);

-- 5. جدول دليل التحاليل والباقات
CREATE TABLE tests (
    test_id SERIAL PRIMARY KEY,
    department_id INT REFERENCES departments(department_id),
    test_code VARCHAR(30) UNIQUE NOT NULL,
    name_en VARCHAR(150) NOT NULL,
    name_ar VARCHAR(150),
    unit VARCHAR(30),
    sample_type VARCHAR(50),
    price DECIMAL(10, 2) NOT NULL,
    is_package BOOLEAN DEFAULT FALSE
);

-- 6. جدول القيم المرجعية الذكية
CREATE TABLE reference_ranges (
    range_id SERIAL PRIMARY KEY,
    test_id INT REFERENCES tests(test_id) ON DELETE CASCADE,
    gender VARCHAR(10) CHECK (gender IN ('Male', 'Female', 'All')),
    min_age_days INT DEFAULT 0,
    max_age_days INT DEFAULT 36500,
    normal_min DECIMAL(10, 3),
    normal_max DECIMAL(10, 3),
    critical_low DECIMAL(10, 3),
    critical_high DECIMAL(10, 3),
    text_range TEXT
);

-- 7. جدول الزيارات والفواتير
CREATE TABLE visits (
    visit_id SERIAL PRIMARY KEY,
    barcode VARCHAR(50) UNIQUE NOT NULL,
    patient_id INT REFERENCES patients(patient_id),
    doctor_id INT REFERENCES doctors(doctor_id),
    visit_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    total_amount DECIMAL(10, 2) NOT NULL,
    discount DECIMAL(10, 2) DEFAULT 0.00,
    paid_amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(20) DEFAULT 'Pending' CHECK (status IN ('Pending', 'In_Progress', 'Completed', 'Delivered')),
    whatsapp_sent BOOLEAN DEFAULT FALSE,
    created_by INT REFERENCES users(user_id)
);

-- 8. جدول نتائج التحاليل
CREATE TABLE visit_results (
    result_id SERIAL PRIMARY KEY,
    visit_id INT REFERENCES visits(visit_id) ON DELETE CASCADE,
    test_id INT REFERENCES tests(test_id),
    result_value VARCHAR(100),
    flag VARCHAR(15) CHECK (flag IN ('Normal', 'Low', 'High', 'Critical')),
    ai_interpretation TEXT,
    entered_by INT REFERENCES users(user_id),
    verified_by INT REFERENCES users(user_id),
    verified_at TIMESTAMP
);

-- 9. جدول المصاريف اليومية
CREATE TABLE expenses (
    expense_id SERIAL PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    expense_date DATE DEFAULT CURRENT_DATE,
    notes TEXT,
    recorded_by INT REFERENCES users(user_id)
);

-- 10. جدول أصناف المخزون (الكواشف والمواد الاستهلاكية)
CREATE TABLE inventory_items (
    item_id SERIAL PRIMARY KEY,
    item_code VARCHAR(30) UNIQUE NOT NULL,
    name_ar VARCHAR(150) NOT NULL,
    name_en VARCHAR(150) NOT NULL,
    category VARCHAR(30) CHECK (category IN ('Reagent', 'Consumable', 'Calibrator', 'Control')),
    unit VARCHAR(30) NOT NULL,
    minimum_stock_level INT DEFAULT 5,
    storage_temp VARCHAR(30),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 11. جدول التشغيلات والدفعات (Lot Numbers & Expiry)
CREATE TABLE inventory_batches (
    batch_id SERIAL PRIMARY KEY,
    item_id INT REFERENCES inventory_items(item_id) ON DELETE CASCADE,
    lot_number VARCHAR(50) NOT NULL,
    expiry_date DATE NOT NULL,
    initial_quantity DECIMAL(10, 2) NOT NULL,
    current_quantity DECIMAL(10, 2) NOT NULL,
    unit_cost DECIMAL(10, 2),
    received_date DATE DEFAULT CURRENT_DATE,
    status VARCHAR(20) DEFAULT 'Active' CHECK (status IN ('Active', 'Low', 'Expired', 'Depleted'))
);

-- 12. جدول ربط التحاليل بالكواشف (الخصم التلقائي)
CREATE TABLE test_reagent_mapping (
    mapping_id SERIAL PRIMARY KEY,
    test_id INT REFERENCES tests(test_id) ON DELETE CASCADE,
    item_id INT REFERENCES inventory_items(item_id) ON DELETE CASCADE,
    consumption_per_test DECIMAL(10, 4) NOT NULL
);

-- 13. جدول حركات المخزون
CREATE TABLE inventory_transactions (
    transaction_id SERIAL PRIMARY KEY,
    batch_id INT REFERENCES inventory_batches(batch_id),
    transaction_type VARCHAR(20) CHECK (transaction_type IN ('IN', 'OUT_TEST', 'OUT_MANUAL', 'EXPIRED_WASTE')),
    quantity DECIMAL(10, 2) NOT NULL,
    visit_id INT REFERENCES visits(visit_id) NULL,
    notes TEXT,
    performed_by INT REFERENCES users(user_id),
    transaction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
