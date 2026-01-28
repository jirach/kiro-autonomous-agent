/**
 * Fund Management Module
 */

const FundsModule = {
    funds: [],

    /**
     * Initialize the funds module
     */
    init() {
        this.funds = Storage.getFunds();
        this.bindEvents();
        this.render();
    },

    /**
     * Bind event listeners
     */
    bindEvents() {
        document.getElementById('add-fund-btn').addEventListener('click', () => this.openModal());
        document.getElementById('fund-form').addEventListener('submit', (e) => this.handleSubmit(e));
    },

    /**
     * Open the fund modal for adding/editing
     * @param {string|null} fundId - ID of fund to edit, or null for new fund
     */
    openModal(fundId = null) {
        const modal = document.getElementById('fund-modal');
        const title = document.getElementById('fund-modal-title');
        const form = document.getElementById('fund-form');
        
        form.reset();
        document.getElementById('fund-id').value = '';

        if (fundId) {
            const fund = this.funds.find(f => f.id === fundId);
            if (fund) {
                title.textContent = 'Edit Fund';
                document.getElementById('fund-id').value = fund.id;
                document.getElementById('fund-symbol').value = fund.symbol;
                document.getElementById('fund-name').value = fund.name;
                document.getElementById('fund-type').value = fund.type;
                document.getElementById('fund-shares').value = fund.shares;
                document.getElementById('fund-avg-cost').value = fund.avgCost;
                document.getElementById('fund-current-nav').value = fund.currentNav;
            }
        } else {
            title.textContent = 'Add Fund';
        }

        modal.classList.add('active');
    },

    /**
     * Close the fund modal
     */
    closeModal() {
        document.getElementById('fund-modal').classList.remove('active');
    },

    /**
     * Handle form submission
     * @param {Event} event - Form submit event
     */
    handleSubmit(event) {
        event.preventDefault();

        const id = document.getElementById('fund-id').value;
        const fundData = {
            symbol: Utils.sanitizeInput(document.getElementById('fund-symbol').value.toUpperCase().trim()),
            name: Utils.sanitizeInput(document.getElementById('fund-name').value.trim()),
            type: document.getElementById('fund-type').value,
            shares: parseFloat(document.getElementById('fund-shares').value),
            avgCost: parseFloat(document.getElementById('fund-avg-cost').value),
            currentNav: parseFloat(document.getElementById('fund-current-nav').value)
        };

        if (id) {
            this.updateFund(id, fundData);
        } else {
            this.addFund(fundData);
        }

        this.closeModal();
        this.render();
        Dashboard.update();
    },

    /**
     * Add a new fund
     * @param {object} fundData - Fund data
     */
    addFund(fundData) {
        const newFund = {
            id: Utils.generateId(),
            ...fundData,
            createdAt: new Date().toISOString()
        };
        this.funds.push(newFund);
        Storage.saveFunds(this.funds);
    },

    /**
     * Update an existing fund
     * @param {string} id - Fund ID
     * @param {object} fundData - Updated fund data
     */
    updateFund(id, fundData) {
        const index = this.funds.findIndex(f => f.id === id);
        if (index !== -1) {
            this.funds[index] = {
                ...this.funds[index],
                ...fundData,
                updatedAt: new Date().toISOString()
            };
            Storage.saveFunds(this.funds);
        }
    },

    /**
     * Delete a fund
     * @param {string} id - Fund ID
     */
    deleteFund(id) {
        this.funds = this.funds.filter(f => f.id !== id);
        Storage.saveFunds(this.funds);
        this.render();
        Dashboard.update();
    },

    /**
     * Calculate fund metrics
     * @param {object} fund - Fund object
     * @returns {object} Calculated metrics
     */
    calculateMetrics(fund) {
        const costBasis = fund.shares * fund.avgCost;
        const currentValue = fund.shares * fund.currentNav;
        const gainLoss = Utils.calculateGainLoss(costBasis, currentValue);

        return {
            costBasis,
            currentValue,
            gainLoss
        };
    },

    /**
     * Get total fund portfolio metrics
     * @returns {object} Portfolio totals
     */
    getTotals() {
        let totalCostBasis = 0;
        let totalCurrentValue = 0;

        this.funds.forEach(fund => {
            const metrics = this.calculateMetrics(fund);
            totalCostBasis += metrics.costBasis;
            totalCurrentValue += metrics.currentValue;
        });

        const gainLoss = Utils.calculateGainLoss(totalCostBasis, totalCurrentValue);

        return {
            count: this.funds.length,
            costBasis: totalCostBasis,
            currentValue: totalCurrentValue,
            gainLoss
        };
    },

    /**
     * Get fund type label
     * @param {string} type - Fund type
     * @returns {string} Human-readable label
     */
    getFundTypeLabel(type) {
        const labels = {
            'etf': 'ETF',
            'mutual-fund': 'Mutual Fund',
            'index-fund': 'Index Fund'
        };
        return labels[type] || type;
    },

    /**
     * Render the funds table
     */
    render() {
        const tbody = document.getElementById('funds-tbody');
        const totals = this.getTotals();

        // Update view totals
        document.getElementById('funds-view-total').textContent = Utils.formatCurrency(totals.currentValue);
        const gainLossEl = document.getElementById('funds-view-gain-loss');
        gainLossEl.textContent = Utils.formatGainLoss(totals.gainLoss.amount) + ' (' + Utils.formatPercentage(totals.gainLoss.percent) + ')';
        gainLossEl.className = Utils.getGainLossClass(totals.gainLoss.amount);

        if (this.funds.length === 0) {
            tbody.innerHTML = `
                <tr class="empty-row">
                    <td colspan="8">No funds added yet. Click "Add Fund" to get started.</td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = this.funds.map(fund => {
            const metrics = this.calculateMetrics(fund);
            const gainLossClass = Utils.getGainLossClass(metrics.gainLoss.amount);

            return `
                <tr>
                    <td>
                        <strong>${Utils.sanitizeInput(fund.symbol)}</strong>
                        <br><small>${this.getFundTypeLabel(fund.type)}</small>
                    </td>
                    <td>${Utils.sanitizeInput(fund.name)}</td>
                    <td>${fund.shares.toLocaleString()}</td>
                    <td>${Utils.formatCurrency(fund.avgCost)}</td>
                    <td>${Utils.formatCurrency(fund.currentNav)}</td>
                    <td>${Utils.formatCurrency(metrics.currentValue)}</td>
                    <td class="${gainLossClass}">
                        ${Utils.formatGainLoss(metrics.gainLoss.amount)}<br>
                        <small>(${Utils.formatPercentage(metrics.gainLoss.percent)})</small>
                    </td>
                    <td>
                        <div class="action-btns">
                            <button class="action-btn edit" onclick="FundsModule.openModal('${fund.id}')">Edit</button>
                            <button class="action-btn delete" onclick="App.confirmDelete('fund', '${fund.id}')">Delete</button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    }
};
