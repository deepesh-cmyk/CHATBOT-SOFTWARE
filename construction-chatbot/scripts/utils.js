// Utility functions module
const utils = {
    loadFromStorage: (key) => {
        try {
            return JSON.parse(localStorage.getItem(key));
        } catch (e) {
            return null;
        }
    },
    
    saveToStorage: (key, value) => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (e) {
            console.error('Error saving to storage:', e);
            return false;
        }
    },
    
    removeFromStorage: (key) => {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (e) {
            console.error('Error removing from storage:', e);
            return false;
        }
    },
    
    generateId: () => 'id_' + Date.now() + Math.random().toString(36).substr(2, 9),
    
    showNotification: (msg, type = 'info') => {
        console.log('[' + type.toUpperCase() + ']', msg);
        alert(msg);
    },
    
    formatTime: (date) => {
        return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    },
    
    extractDimensions: (text) => {
        const regex = /(\d+)\s*[x×]\s*(\d+)/;
        const match = text.match(regex);
        return match ? { width: parseInt(match[1]), length: parseInt(match[2]) } : null;
    },
    
    calculateArea: (width, length) => width * length
};