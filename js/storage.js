/**
 * Local Storage management for the Financial Tracking Dashboard
 */

const Storage = {
    KEYS: {
        STOCKS: 'financial_dashboard_stocks',
        FUNDS: 'financial_dashboard_funds',
        BITCOIN: 'financial_dashboard_bitcoin',
        BTC_PRICE: 'financial_dashboard_btc_price'
    },

    /**
     * Save data to localStorage
     * @param {string} key - Storage key
     * @param {any} data - Data to store
     */
    save(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
        } catch (error) {
            console.error('Error saving to localStorage:', error);
        }
    },

    /**
     * Load data from localStorage
     * @param {string} key - Storage key
     * @param {any} defaultValue - Default value if key doesn't exist
     * @returns {any} Retrieved data or default value
     */
    load(key, defaultValue = null) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : defaultValue;
        } catch (error) {
            console.error('Error loading from localStorage:', error);
            return defaultValue;
        }
    },

    /**
     * Remove data from localStorage
     * @param {string} key - Storage key
     */
    remove(key) {
        try {
            localStorage.removeItem(key);
        } catch (error) {
            console.error('Error removing from localStorage:', error);
        }
    },

    /**
     * Get all stocks
     * @returns {Array} Array of stock holdings
     */
    getStocks() {
        return this.load(this.KEYS.STOCKS, []);
    },

    /**
     * Save all stocks
     * @param {Array} stocks - Array of stock holdings
     */
    saveStocks(stocks) {
        this.save(this.KEYS.STOCKS, stocks);
    },

    /**
     * Get all funds
     * @returns {Array} Array of fund holdings
     */
    getFunds() {
        return this.load(this.KEYS.FUNDS, []);
    },

    /**
     * Save all funds
     * @param {Array} funds - Array of fund holdings
     */
    saveFunds(funds) {
        this.save(this.KEYS.FUNDS, funds);
    },

    /**
     * Get all bitcoin holdings
     * @returns {Array} Array of bitcoin holdings
     */
    getBitcoin() {
        return this.load(this.KEYS.BITCOIN, []);
    },

    /**
     * Save all bitcoin holdings
     * @param {Array} bitcoin - Array of bitcoin holdings
     */
    saveBitcoin(bitcoin) {
        this.save(this.KEYS.BITCOIN, bitcoin);
    },

    /**
     * Get current bitcoin price
     * @returns {number} Current BTC price
     */
    getBtcPrice() {
        return this.load(this.KEYS.BTC_PRICE, 0);
    },

    /**
     * Save current bitcoin price
     * @param {number} price - Current BTC price
     */
    saveBtcPrice(price) {
        this.save(this.KEYS.BTC_PRICE, price);
    }
};
