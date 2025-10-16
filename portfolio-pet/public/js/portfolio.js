// Portfolio page JavaScript

// Simulate portfolio change (for demo purposes)
async function simulatePortfolio() {
    const result = await apiCall('/api/portfolio/simulate', 'POST');
    
    if (result.success) {
        const data = result.data.data;
        
        // Update display
        document.getElementById('totalValue').textContent = data.totalValue.toFixed(2);
        
        const dailyChangeElement = document.getElementById('dailyChange');
        const changeClass = data.dailyChange >= 0 ? 'positive' : 'negative';
        dailyChangeElement.className = 'value ' + changeClass;
        dailyChangeElement.textContent = 
            (data.dailyChange >= 0 ? '+' : '') + '$' + data.dailyChange.toFixed(2) +
            ' (' + (data.dailyChangePercent >= 0 ? '+' : '') + data.dailyChangePercent.toFixed(2) + '%)';
        
        showMessage('portfolioMessage', '🎲 Portfolio simulated successfully!', 'success');
        
        setTimeout(() => {
            window.location.reload();
        }, 2000);
    } else {
        showMessage('portfolioMessage', 'Error simulating portfolio', 'error');
    }
}

// Refresh portfolio
async function refreshPortfolio() {
    const result = await apiCall('/api/portfolio');
    
    if (result.success) {
        showMessage('portfolioMessage', '🔄 Portfolio refreshed!', 'success');
        setTimeout(() => {
            window.location.reload();
        }, 1000);
    } else {
        showMessage('portfolioMessage', 'Error refreshing portfolio', 'error');
    }
}

// Simple chart rendering (if history data exists)
window.addEventListener('load', () => {
    const canvas = document.getElementById('portfolioChart');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        
        // Simple placeholder - in production, use Chart.js or similar
        ctx.fillStyle = '#6366f1';
        ctx.fillRect(10, 10, canvas.width - 20, canvas.height - 20);
        ctx.fillStyle = 'white';
        ctx.font = '16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Chart visualization coming soon', canvas.width / 2, canvas.height / 2);
    }
});

console.log('Portfolio page loaded');
