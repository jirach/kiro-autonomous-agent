/**
 * Bitcoin Management Module
 */

const BitcoinModule = {
    holdings: [],
    currentPrice: 0,

    /**
     * Initialize the bitcoin module
     */
    init() {
        this.holdings = Storage.getBitcoin();
        this.currentPrice = Storage.getBtcPrice() || 0;
        this.bindEvents();
        this.render();
        this.updatePriceInput();
    },

    /**
     * Bind event listeners
     */
    bindEvents() {
        document.getElementById('add-bitcoin-btn').addEventListener('click', () => this.openModal());
        document.getElementById('bitcoin-form').addEventListener('submit', (e) => this.handleSubmit(e));
        document.getElementById('update-btc-price-btn').addEventListener('click', () => this.updatePrice());
        
        // Set default date to today
        document.getElementById('bitcoin-date').value = Utils.getTodayDate();
    },

    /**
     * Update the price input field
     */
    updatePriceInput() {
        document.getElementById('bitcoin-price-input').value = this.currentPrice.toFixed(2);
    },

    /**
     * Update the current bitcoin price
     */
    updatePrice() {
        const priceInput = document.getElementById('bitcoin-price-input');
        const newPrice = parseFloat(priceInput.value);
        
        if (isNaN(newPrice) || newPrice < 0) {
            alert('Please enter a valid price.');
            return;
        }

        this.currentPrice = newPrice;
        Storage.saveBtcPrice(this.currentPrice);
        this.render();
        Dashboard.update();
    },

    /**
     * Open the bitcoin modal for adding/editing
     * @param {string|null} holdingId - ID of holding to edit, or null for new holding
     */
    openModal(holdingId = null) {
        const modal = document.getElementById('bitcoin-modal');
        const title = document.getElementById('bitcoin-modal-title');
        const form = document.getElementById('bitcoin-form');
        
        form.reset();
        document.getElementById('bitcoin-id').value = '';
        document.getElementById('bitcoin-date').value = Utils.getTodayDate();

        if (holdingId) {
            const holding = this.holdings.find(h => h.id === holdingId);
            if (holding) {
                title.textContent = 'Edit Bitcoin Holding';
                document.getElementById('bitcoin-id').value = holding.id;
                document.getElementById('bitcoin-date').value = holding.purchaseDate;
                document.getElementById('bitcoin-amount').value = holding.amount;
                document.getElementById('bitcoin-purchase-price').value = holding.purchasePrice;
            }
        } else {
            title.textContent = 'Add Bitcoin';
        }

        modal.classList.add('active');
    },

    /**
     * Close the bitcoin modal
     */
    closeModal() {
        document.getElementById('bitcoin-modal').classList.remove('active');
    },

    /**
     * Handle form submission
     * @param {Event} event - Form submit event
     */
    handleSubmit(event) {
        event.preventDefault();

        const id = document.getElementById('bitcoin-id').value;
        const holdingData = {
            purchaseDate: document.getElementById('bitcoin-date').value,
            amount: parseFloat(document.getElementById('bitcoin-amount').value),
            purchasePrice: parseFloat(document.getElementById('bitcoin-purchase-price').value)
        };

        if (id) {
            this.updateHolding(id, holdingData);
        } else {
            this.addHolding(holdingData);
        }

        this.closeModal();
        this.render();
        Dashboard.update();
    },

    /**
     * Add a new bitcoin holding
     * @param {object} holdingData - Holding data
     */
    addHolding(holdingData) {
        const newHolding = {
            id: Utils.generateId(),
            ...holdingData,
            createdAt: new Date().toISOString()
        };
        this.holdings.push(newHolding);
        Storage.saveBitcoin(this.holdings);
    },

    /**
     * Update an existing holding
     * @param {string} id - Holding ID
     * @param {object} holdingData - Updated holding data
     */
    updateHolding(id, holdingData) {
        const index = this.holdings.findIndex(h => h.id === id);
        if (index !== -1) {
            this.holdings[index] = {
                ...this.holdings[index],
                ...holdingData,
                updatedAt: new Date().toISOString()
            };
            Storage.saveBitcoin(this.holdings);
        }
    },

    /**
     * Delete a holding
     * @param {string} id - Holding ID
     */
    deleteHolding(id) {
        this.holdings = this.holdings.filter(h => h.id !== id);
        Storage.saveBitcoin(this.holdings);
        this.render();
        Dashboard.update();
    },

    /**
     * Calculate holding metrics
     * @param {object} holding - Holding object
     * @returns {object} Calculated metrics
     */
    calculateMetrics(holding) {
        const costBasis = holding.amount * holding.purchasePrice;
        const currentValue = holding.amount * this.currentPrice;
        const gainLoss = Utils.calculateGainLoss(costBasis, currentValue);

        return {
            costBasis,
            currentValue,
            gainLoss
        };
    },

    /**
     * Get total bitcoin portfolio metrics
     * @returns {object} Portfolio totals
     */
    getTotals() {
        let totalAmount = 0;
        let totalCostBasis = 0;
        let totalCurrentValue = 0;

        this.holdings.forEach(holding => {
            totalAmount += holding.amount;
            const metrics = this.calculateMetrics(holding);
            totalCostBasis += metrics.costBasis;
            totalCurrentValue += metrics.currentValue;
        });

        const gainLoss = Utils.calculateGainLoss(totalCostBasis, totalCurrentValue);

        return {
            count: this.holdings.length,
            totalAmount,
            costBasis: totalCostBasis,
            currentValue: totalCurrentValue,
            gainLoss
        };
    },

    /**
     * Render the bitcoin table
     */
    render() {
        const tbody = document.getElementById('bitcoin-tbody');
        const totals = this.getTotals();

        // Update view totals
        document.getElementById('bitcoin-view-total-btc').textContent = Utils.formatBitcoin(totals.totalAmount);
        document.getElementById('bitcoin-view-total').textContent = Utils.formatCurrency(totals.currentValue);
        const gainLossEl = document.getElementById('bitcoin-view-gain-loss');
        gainLossEl.textContent = Utils.formatGainLoss(totals.gainLoss.amount) + ' (' + Utils.formatPercentage(totals.gainLoss.percent) + ')';
        gainLossEl.className = Utils.getGainLossClass(totals.gainLoss.amount);

        if (this.holdings.length === 0) {
            tbody.innerHTML = `
                <tr class="empty-row">
                    <td colspan="7">No bitcoin holdings added yet. Click "Add Bitcoin" to get started.</td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = this.holdings.map(holding => {
            const metrics = this.calculateMetrics(holding);
            const gainLossClass = Utils.getGainLossClass(metrics.gainLoss.amount);

            return `
                <tr>
                    <td>${Utils.formatDate(holding.purchaseDate)}</td>
                    <td>${Utils.formatBitcoin(holding.amount)}</td>
                    <td>${Utils.formatCurrency(holding.purchasePrice)}</td>
                    <td>${Utils.formatCurrency(metrics.costBasis)}</td>
                    <td>${Utils.formatCurrency(metrics.currentValue)}</td>
                    <td class="${gainLossClass}">
                        ${Utils.formatGainLoss(metrics.gainLoss.amount)}<br>
                        <small>(${Utils.formatPercentage(metrics.gainLoss.percent)})</small>
                    </td>
                    <td>
                        <div class="action-btns">
                            <button class="action-btn edit" onclick="BitcoinModule.openModal('${holding.id}')">Edit</button>
                            <button class="action-btn delete" onclick="App.confirmDelete('bitcoin', '${holding.id}')">Delete</button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    }
};
