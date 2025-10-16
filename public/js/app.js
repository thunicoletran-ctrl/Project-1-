// DOM elements
const searchForm = document.getElementById('searchForm');
const invoiceNumberInput = document.getElementById('invoiceNumber');
const searchBtn = document.getElementById('searchBtn');
const loadingState = document.getElementById('loadingState');
const errorState = document.getElementById('errorState');
const errorMessage = document.getElementById('errorMessage');
const resultsSection = document.getElementById('resultsSection');

// Form submission handler
searchForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const invoiceNumber = invoiceNumberInput.value.trim();
    
    if (!invoiceNumber) {
        showError('Please enter an invoice number');
        return;
    }

    // Validate format
    if (!/^[A-Za-z0-9\-]+$/.test(invoiceNumber)) {
        showError('Invoice number can only contain letters, numbers, and hyphens');
        return;
    }

    await searchInvoice(invoiceNumber);
});

// Search invoice function
async function searchInvoice(invoiceNumber) {
    // Hide previous states
    hideAllStates();
    
    // Show loading state
    loadingState.style.display = 'block';
    searchBtn.disabled = true;

    try {
        const response = await fetch('/api/invoices/search', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ invoiceNumber })
        });

        const data = await response.json();

        if (response.ok && data.success) {
            displayResults(data.data);
        } else {
            showError(data.message || 'Invoice not found. Please check the invoice number and try again.');
        }
    } catch (error) {
        console.error('Search error:', error);
        showError('Unable to connect to the server. Please check your internet connection and try again.');
    } finally {
        loadingState.style.display = 'none';
        searchBtn.disabled = false;
    }
}

// Display results
function displayResults(data) {
    document.getElementById('resultInvoiceNumber').textContent = data.invoiceNumber;
    document.getElementById('resultCompanyName').textContent = data.companyName;
    document.getElementById('resultBankName').textContent = data.bankName;
    document.getElementById('resultAccountNumber').textContent = data.bankAccountNumber;
    document.getElementById('resultAccountHolder').textContent = data.bankAccountHolder;
    document.getElementById('resultSwiftCode').textContent = data.swiftCode || 'N/A';
    document.getElementById('resultCurrency').textContent = data.currency;
    
    // Format amount
    const amount = parseFloat(data.amount);
    document.getElementById('resultAmount').textContent = 
        new Intl.NumberFormat('en-US', { 
            style: 'currency', 
            currency: data.currency 
        }).format(amount);
    
    // Format dates
    document.getElementById('resultInvoiceDate').textContent = 
        formatDate(data.invoiceDate);
    document.getElementById('resultDueDate').textContent = 
        formatDate(data.dueDate);
    
    resultsSection.style.display = 'block';
}

// Show error message
function showError(message) {
    errorMessage.textContent = message;
    errorState.style.display = 'flex';
}

// Hide all states
function hideAllStates() {
    loadingState.style.display = 'none';
    errorState.style.display = 'none';
    resultsSection.style.display = 'none';
}

// Reset search
function resetSearch() {
    hideAllStates();
    searchForm.reset();
    invoiceNumberInput.focus();
}

// Format date helper
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
}

// Input validation on keyup
invoiceNumberInput.addEventListener('input', (e) => {
    const value = e.target.value;
    const isValid = /^[A-Za-z0-9\-]*$/.test(value);
    
    if (!isValid) {
        e.target.value = value.replace(/[^A-Za-z0-9\-]/g, '');
    }
});

// Auto-focus on invoice number input
window.addEventListener('load', () => {
    invoiceNumberInput.focus();
});
