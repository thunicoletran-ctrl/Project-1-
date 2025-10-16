// Pet page JavaScript

// Create pet
async function createPet(event) {
    event.preventDefault();
    
    const nameInput = document.getElementById('petName');
    const name = nameInput.value.trim();
    
    if (!name) {
        showMessage('createMessage', 'Please enter a pet name', 'error');
        return;
    }

    const result = await apiCall('/api/pet/create', 'POST', { name });
    
    if (result.success) {
        showMessage('createMessage', 'Pet created successfully! Redirecting...', 'success');
        setTimeout(() => {
            window.location.reload();
        }, 1500);
    } else {
        showMessage('createMessage', result.data?.message || 'Error creating pet', 'error');
    }
}

// Feed pet
async function feedPet() {
    const result = await apiCall('/api/pet/feed', 'POST');
    
    if (result.success) {
        showMessage('petMessage', '🍖 ' + result.data.message, 'success');
        setTimeout(() => {
            window.location.reload();
        }, 1500);
    } else {
        showMessage('petMessage', result.data?.message || 'Error feeding pet', 'error');
    }
}

// Play with pet
async function playWithPet() {
    const result = await apiCall('/api/pet/play', 'POST');
    
    if (result.success) {
        showMessage('petMessage', '🎮 ' + result.data.message, 'success');
        
        // Animate pet
        const petEmoji = document.getElementById('petEmoji');
        if (petEmoji) {
            petEmoji.style.animation = 'none';
            setTimeout(() => {
                petEmoji.style.animation = 'float 3s ease-in-out infinite';
            }, 10);
        }
        
        setTimeout(() => {
            window.location.reload();
        }, 1500);
    } else {
        showMessage('petMessage', result.data?.message || 'Error playing with pet', 'error');
    }
}

// Update pet from portfolio
async function updateFromPortfolio() {
    const result = await apiCall('/api/pet/update', 'POST');
    
    if (result.success) {
        showMessage('petMessage', '📊 ' + result.data.message, 'success');
        setTimeout(() => {
            window.location.reload();
        }, 1500);
    } else {
        showMessage('petMessage', result.data?.message || 'Error updating pet', 'error');
    }
}

// Update stat bars dynamically
function updateStatBar(barId, valueId, value) {
    const bar = document.getElementById(barId);
    const valueElement = document.getElementById(valueId);
    
    if (bar) {
        bar.style.width = value + '%';
    }
    if (valueElement) {
        valueElement.textContent = value + '%';
    }
}

console.log('Pet page loaded');
