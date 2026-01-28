/**
 * Utility functions for the Financial Tracking Dashboard
 */

const Utils = {
    /**
     * Format a number as currency (USD)
     * @param {number} value - The value to format
     * @returns {string} Formatted currency string
     */
    formatCurrency(value) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(value);
    },

    /**
     * Format a number as percentage
     * @param {number} value - The percentage value
     * @returns {string} Formatted percentage string
     */
    formatPercentage(value) {
        const sign = value >= 0 ? '+' : '';
        return `${sign}${value.toFixed(2)}%`;
    },

    /**
     * Format gain/loss with sign
     * @param {number} value - The gain/loss value
     * @returns {string} Formatted string with sign
     */
    formatGainLoss(value) {
        const sign = value >= 0 ? '+' : '';
        return `${sign}${this.formatCurrency(value)}`;
    },

    /**
     * Calculate gain/loss from cost basis and current value
     * @param {number} costBasis - Total cost basis
     * @param {number} currentValue - Current market value
     * @returns {object} Object containing gain/loss amount and percentage
     */
    calculateGainLoss(costBasis, currentValue) {
        const gainLossAmount = currentValue - costBasis;
        const gainLossPercent = costBasis > 0 ? (gainLossAmount / costBasis) * 100 : 0;
        return {
            amount: gainLossAmount,
            percent: gainLossPercent
        };
    },

    /**
     * Get CSS class based on gain/loss value
     * @param {number} value - The gain/loss value
     * @returns {string} CSS class name
     */
    getGainLossClass(value) {
        if (value > 0) return 'positive';
        if (value < 0) return 'negative';
        return 'neutral';
    },

    /**
     * Generate a unique ID
     * @returns {string} Unique identifier
     */
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },

    /**
     * Format Bitcoin amount with 8 decimal places
     * @param {number} amount - Bitcoin amount
     * @returns {string} Formatted BTC amount
     */
    formatBitcoin(amount) {
        return amount.toFixed(8) + ' BTC';
    },

    /**
     * Format a date string
     * @param {string} dateString - ISO date string
     * @returns {string} Formatted date
     */
    formatDate(dateString) {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        }).format(date);
    },

    /**
     * Get today's date in YYYY-MM-DD format
     * @returns {string} Today's date
     */
    getTodayDate() {
        return new Date().toISOString().split('T')[0];
    },

    /**
     * Sanitize input string
     * @param {string} input - Input string to sanitize
     * @returns {string} Sanitized string
     */
    sanitizeInput(input) {
        const div = document.createElement('div');
        div.textContent = input;
        return div.innerHTML;
    },

    /**
     * Debounce function
     * @param {Function} func - Function to debounce
     * @param {number} wait - Wait time in milliseconds
     * @returns {Function} Debounced function
     */
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
};
