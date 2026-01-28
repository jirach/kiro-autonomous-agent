/**
 * Stock Management Module
 */

const StocksModule = {
    stocks: [],

    /**
     * Initialize the stocks module
     */
    init() {
        this.stocks = Storage.getStocks();
        this.bindEvents();
        this.render();
    },

    /**
     * Bind event listeners
     */
    bindEvents() {
        document.getElementById('add-stock-btn').addEventListener('click', () => this.openModal());
        document.getElementById('stock-form').addEventListener('submit', (e) => this.handleSubmit(e));
    },

    /**
     * Open the stock modal for adding/editing
     * @param {string|null} stockId - ID of stock to edit, or null for new stock
     */
    openModal(stockId = null) {
        const modal = document.getElementById('stock-modal');
        const title = document.getElementById('stock-modal-title');
        const form = document.getElementById('stock-form');
        
        form.reset();
        document.getElementById('stock-id').value = '';

        if (stockId) {
            const stock = this.stocks.find(s => s.id === stockId);
            if (stock) {
                title.textContent = 'Edit Stock';
                document.getElementById('stock-id').value = stock.id;
                document.getElementById('stock-symbol').value = stock.symbol;
                document.getElementById('stock-name').value = stock.name;
                document.getElementById('stock-shares').value = stock.shares;
                document.getElementById('stock-avg-cost').value = stock.avgCost;
                document.getElementById('stock-current-price').value = stock.currentPrice;
            }
        } else {
            title.textContent = 'Add Stock';
        }

        modal.classList.add('active');
    },

    /**
     * Close the stock modal
     */
    closeModal() {
        document.getElementById('stock-modal').classList.remove('active');
    },

    /**
     * Handle form submission
     * @param {Event} event - Form submit event
     */
    handleSubmit(event) {
        event.preventDefault();

        const id = document.getElementById('stock-id').value;
        const stockData = {
            symbol: Utils.sanitizeInput(document.getElementById('stock-symbol').value.toUpperCase().trim()),
            name: Utils.sanitizeInput(document.getElementById('stock-name').value.trim()),
            shares: parseFloat(document.getElementById('stock-shares').value),
            avgCost: parseFloat(document.getElementById('stock-avg-cost').value),
            currentPrice: parseFloat(document.getElementById('stock-current-price').value)
        };

        if (id) {
            this.updateStock(id, stockData);
        } else {
            this.addStock(stockData);
        }

        this.closeModal();
        this.render();
        Dashboard.update();
    },

    /**
     * Add a new stock
     * @param {object} stockData - Stock data
     */
    addStock(stockData) {
        const newStock = {
            id: Utils.generateId(),
            ...stockData,
            createdAt: new Date().toISOString()
        };
        this.stocks.push(newStock);
        Storage.saveStocks(this.stocks);
    },

    /**
     * Update an existing stock
     * @param {string} id - Stock ID
     * @param {object} stockData - Updated stock data
     */
    updateStock(id, stockData) {
        const index = this.stocks.findIndex(s => s.id === id);
        if (index !== -1) {
            this.stocks[index] = {
                ...this.stocks[index],
                ...stockData,
                updatedAt: new Date().toISOString()
            };
            Storage.saveStocks(this.stocks);
        }
    },

    /**
     * Delete a stock
     * @param {string} id - Stock ID
     */
    deleteStock(id) {
        this.stocks = this.stocks.filter(s => s.id !== id);
        Storage.saveStocks(this.stocks);
        this.render();
        Dashboard.update();
    },

    /**
     * Calculate stock metrics
     * @param {object} stock - Stock object
     * @returns {object} Calculated metrics
     */
    calculateMetrics(stock) {
        const costBasis = stock.shares * stock.avgCost;
        const currentValue = stock.shares * stock.currentPrice;
        const gainLoss = Utils.calculateGainLoss(costBasis, currentValue);

        return {
            costBasis,
            currentValue,
            gainLoss
        };
    },

    /**
     * Get total stock portfolio metrics
     * @returns {object} Portfolio totals
     */
    getTotals() {
        let totalCostBasis = 0;
        let totalCurrentValue = 0;

        this.stocks.forEach(stock => {
            const metrics = this.calculateMetrics(stock);
            totalCostBasis += metrics.costBasis;
            totalCurrentValue += metrics.currentValue;
        });

        const gainLoss = Utils.calculateGainLoss(totalCostBasis, totalCurrentValue);

        return {
            count: this.stocks.length,
            costBasis: totalCostBasis,
            currentValue: totalCurrentValue,
            gainLoss
        };
    },

    /**
     * Render the stocks table
     */
    render() {
        const tbody = document.getElementById('stocks-tbody');
        const totals = this.getTotals();

        // Update view totals
        document.getElementById('stocks-view-total').textContent = Utils.formatCurrency(totals.currentValue);
        const gainLossEl = document.getElementById('stocks-view-gain-loss');
        gainLossEl.textContent = Utils.formatGainLoss(totals.gainLoss.amount) + ' (' + Utils.formatPercentage(totals.gainLoss.percent) + ')';
        gainLossEl.className = Utils.getGainLossClass(totals.gainLoss.amount);

        if (this.stocks.length === 0) {
            tbody.innerHTML = `
                <tr class="empty-row">
                    <td colspan="8">No stocks added yet. Click "Add Stock" to get started.</td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = this.stocks.map(stock => {
            const metrics = this.calculateMetrics(stock);
            const gainLossClass = Utils.getGainLossClass(metrics.gainLoss.amount);

            return `
                <tr>
                    <td><strong>${Utils.sanitizeInput(stock.symbol)}</strong></td>
                    <td>${Utils.sanitizeInput(stock.name)}</td>
                    <td>${stock.shares.toLocaleString()}</td>
                    <td>${Utils.formatCurrency(stock.avgCost)}</td>
                    <td>${Utils.formatCurrency(stock.currentPrice)}</td>
                    <td>${Utils.formatCurrency(metrics.currentValue)}</td>
                    <td class="${gainLossClass}">
                        ${Utils.formatGainLoss(metrics.gainLoss.amount)}<br>
                        <small>(${Utils.formatPercentage(metrics.gainLoss.percent)})</small>
                    </td>
                    <td>
                        <div class="action-btns">
                            <button class="action-btn edit" onclick="StocksModule.openModal('${stock.id}')">Edit</button>
                            <button class="action-btn delete" onclick="App.confirmDelete('stock', '${stock.id}')">Delete</button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    }
};
