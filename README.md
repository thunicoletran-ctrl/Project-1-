# Invoice Bank Verification System

A secure web application for verifying bank account details associated with international trade invoices. This system helps prevent fraud by allowing users to search for invoices and verify the registered bank account information before making wire transfers.

## 🎯 Features

- **Invoice Search**: Search by invoice number to retrieve verified bank account details
- **Security**: Rate limiting, input validation, and audit logging
- **User-Friendly Interface**: Clean, responsive design with real-time validation
- **Audit Trail**: All searches are logged for security purposes
- **Error Handling**: Comprehensive error states and user feedback

## 🛠️ Tech Stack

- **Backend**: Node.js with Express
- **Database**: PostgreSQL
- **Frontend**: EJS templates + Vanilla JavaScript
- **Security**: Helmet, express-validator, rate limiting
- **Deployment**: Railway (backend + database) and Vercel (frontend)

## 📋 Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Project-1-
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Configuration

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
PORT=3000
NODE_ENV=development
DATABASE_URL=postgresql://username:password@localhost:5432/invoice_verification
SESSION_SECRET=your-secret-key-here
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### 4. Database Setup

Initialize the database tables and sample data:

```bash
npm run init-db
```

This will create:
- `invoices` table with sample invoice data
- `audit_logs` table for tracking searches
- Necessary indexes for performance

### 5. Run the Application

**Development mode:**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The application will be available at `http://localhost:3000`

## 📊 Database Schema

### Invoices Table
- `id`: Serial primary key
- `invoice_number`: Unique invoice identifier
- `company_name`: Company name
- `bank_name`: Bank name
- `bank_account_number`: Bank account number
- `bank_account_holder`: Account holder name
- `swift_code`: SWIFT/BIC code
- `currency`: Currency code (USD, EUR, GBP, etc.)
- `amount`: Invoice amount
- `invoice_date`: Invoice date
- `due_date`: Payment due date
- `status`: Invoice status (active/inactive)
- `created_at`: Record creation timestamp
- `updated_at`: Record update timestamp

### Audit Logs Table
- `id`: Serial primary key
- `invoice_number`: Searched invoice number
- `action`: Action type (search)
- `ip_address`: User IP address
- `user_agent`: User browser/client info
- `timestamp`: Search timestamp

## 🔒 Security Features

1. **Input Validation**: All inputs are validated and sanitized
2. **Rate Limiting**: Prevents abuse with configurable rate limits
3. **SQL Injection Prevention**: Parameterized queries
4. **Helmet.js**: Security headers
5. **Audit Logging**: All searches are logged
6. **CORS Configuration**: Controlled cross-origin access

## 📡 API Endpoints

### POST /api/invoices/search
Search for an invoice by invoice number.

**Request Body:**
```json
{
  "invoiceNumber": "INV-2024-001"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "invoiceNumber": "INV-2024-001",
    "companyName": "Global Trade Corp",
    "bankName": "HSBC Bank",
    "bankAccountNumber": "1234567890",
    "bankAccountHolder": "Global Trade Corp",
    "swiftCode": "HSBCUS33",
    "currency": "USD",
    "amount": "50000.00",
    "invoiceDate": "2024-01-15",
    "dueDate": "2024-02-15"
  }
}
```

**Error Response (404):**
```json
{
  "success": false,
  "message": "Invoice not found. Please verify the invoice number and try again."
}
```

### GET /api/invoices/:invoiceNumber
Get invoice details by invoice number (alternative method).

## 🌐 Deployment

### Railway Deployment (Backend + Database)

1. Create a new project on [Railway](https://railway.app)
2. Add a PostgreSQL database service
3. Connect your GitHub repository
4. Set environment variables in Railway dashboard
5. Deploy!

Railway will automatically:
- Detect Node.js application
- Install dependencies
- Run the start command

### Vercel Deployment (Alternative Frontend)

1. Install Vercel CLI: `npm i -g vercel`
2. Run: `vercel`
3. Follow the prompts
4. Set environment variables in Vercel dashboard

## 📝 Sample Data

The application comes with 5 sample invoices:

1. **INV-2024-001** - Global Trade Corp (HSBC Bank)
2. **INV-2024-002** - Pacific Imports Ltd (Bank of America)
3. **INV-2024-003** - Euro Trading GmbH (Deutsche Bank)
4. **INV-2024-004** - Asia Exports Inc (Citibank)
5. **INV-2024-005** - UK Supplies Ltd (Barclays Bank)

## 🧪 Testing

Test the search functionality with sample invoice numbers:
- Try searching for `INV-2024-001`
- Try an invalid invoice number to see error handling
- Test input validation with special characters

## 🔧 Development

### Project Structure
```
Project-1-/
├── config/
│   └── database.js          # Database configuration
├── controllers/
│   └── invoiceController.js # Business logic
├── public/
│   ├── css/
│   │   └── styles.css       # Styles
│   └── js/
│       └── app.js           # Client-side JavaScript
├── routes/
│   └── invoiceRoutes.js     # API routes
├── scripts/
│   └── initDb.js            # Database initialization
├── views/
│   ├── index.ejs            # Main page
│   └── error.ejs            # Error page
├── .env.example             # Environment template
├── .gitignore
├── package.json
├── railway.json             # Railway config
├── vercel.json              # Vercel config
├── server.js                # Application entry point
└── README.md
```

## 🚨 Troubleshooting

### Database Connection Issues
- Verify PostgreSQL is running
- Check DATABASE_URL in .env
- Ensure database exists

### Port Already in Use
- Change PORT in .env
- Kill process using the port: `lsof -ti:3000 | xargs kill`

### Module Not Found
- Run `npm install` again
- Delete `node_modules` and reinstall

## 📈 Future Enhancements

- User authentication and authorization
- Multi-language support
- Export functionality (PDF/CSV)
- Email notifications
- Advanced search filters
- Invoice management dashboard
- Two-factor authentication
- Integration with payment gateways

## 📄 License

MIT License - feel free to use this project for your needs.

## 👥 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📞 Support

For issues or questions, please open an issue on GitHub.

---

**Security Notice**: This application handles sensitive financial information. Always use HTTPS in production and follow security best practices.
