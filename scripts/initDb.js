require('dotenv').config();
const { pool } = require('../config/database');

const createTables = async () => {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');

    // Create invoices table
    await client.query(`
      CREATE TABLE IF NOT EXISTS invoices (
        id SERIAL PRIMARY KEY,
        invoice_number VARCHAR(100) UNIQUE NOT NULL,
        company_name VARCHAR(255) NOT NULL,
        bank_name VARCHAR(255) NOT NULL,
        bank_account_number VARCHAR(100) NOT NULL,
        bank_account_holder VARCHAR(255) NOT NULL,
        swift_code VARCHAR(20),
        currency VARCHAR(10) DEFAULT 'USD',
        amount DECIMAL(15, 2),
        invoice_date DATE,
        due_date DATE,
        status VARCHAR(50) DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create audit log table for security
    await client.query(`
      CREATE TABLE IF NOT EXISTS audit_logs (
        id SERIAL PRIMARY KEY,
        invoice_number VARCHAR(100),
        action VARCHAR(50) NOT NULL,
        ip_address VARCHAR(45),
        user_agent TEXT,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create indexes for better query performance
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_invoice_number ON invoices(invoice_number);
      CREATE INDEX IF NOT EXISTS idx_invoice_status ON invoices(status);
      CREATE INDEX IF NOT EXISTS idx_audit_timestamp ON audit_logs(timestamp);
    `);

    // Insert sample data
    await client.query(`
      INSERT INTO invoices (
        invoice_number, company_name, bank_name, bank_account_number, 
        bank_account_holder, swift_code, currency, amount, invoice_date, due_date
      ) VALUES 
        ('INV-2024-001', 'Global Trade Corp', 'HSBC Bank', '1234567890', 'Global Trade Corp', 'HSBCUS33', 'USD', 50000.00, '2024-01-15', '2024-02-15'),
        ('INV-2024-002', 'Pacific Imports Ltd', 'Bank of America', '9876543210', 'Pacific Imports Ltd', 'BOFAUS3N', 'USD', 75000.00, '2024-01-20', '2024-02-20'),
        ('INV-2024-003', 'Euro Trading GmbH', 'Deutsche Bank', '1122334455', 'Euro Trading GmbH', 'DEUTDEFF', 'EUR', 60000.00, '2024-01-25', '2024-02-25'),
        ('INV-2024-004', 'Asia Exports Inc', 'Citibank', '5544332211', 'Asia Exports Inc', 'CITIUS33', 'USD', 45000.00, '2024-02-01', '2024-03-01'),
        ('INV-2024-005', 'UK Supplies Ltd', 'Barclays Bank', '6677889900', 'UK Supplies Ltd', 'BARCGB22', 'GBP', 35000.00, '2024-02-05', '2024-03-05')
      ON CONFLICT (invoice_number) DO NOTHING;
    `);

    await client.query('COMMIT');
    console.log('Database tables created and sample data inserted successfully!');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Error creating tables:', err);
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
};

createTables()
  .then(() => {
    console.log('Database initialization completed');
    process.exit(0);
  })
  .catch(err => {
    console.error('Database initialization failed:', err);
    process.exit(1);
  });
