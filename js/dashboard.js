/**
 * Dashboard Module
 */

const Dashboard = {
    /**
     * Initialize the dashboard
     */
    init() {
        this.update();
    },

    /**
     * Update all dashboard metrics
     */
    update() {
        const stocksTotals = StocksModule.getTotals();
        const fundsTotals = FundsModule.getTotals();
        const bitcoinTotals = BitcoinModule.getTotals();

        // Calculate overall totals
        const totalCostBasis = stocksTotals.costBasis + fundsTotals.costBasis + bitcoinTotals.costBasis;
        const totalCurrentValue = stocksTotals.currentValue + fundsTotals.currentValue + bitcoinTotals.currentValue;
        const totalGainLoss = Utils.calculateGainLoss(totalCostBasis, totalCurrentValue);

        // Update main portfolio value
        document.getElementById('total-portfolio-value').textContent = Utils.formatCurrency(totalCurrentValue);
        const totalGainLossEl = document.getElementById('total-gain-loss');
        totalGainLossEl.textContent = Utils.formatGainLoss(totalGainLoss.amount) + ' (' + Utils.formatPercentage(totalGainLoss.percent) + ')';
        totalGainLossEl.className = 'gain-loss ' + Utils.getGainLossClass(totalGainLoss.amount);

        // Update stocks summary card
        document.getElementById('stocks-total-value').textContent = Utils.formatCurrency(stocksTotals.currentValue);
        const stocksGainLossEl = document.getElementById('stocks-gain-loss');
        stocksGainLossEl.textContent = Utils.formatGainLoss(stocksTotals.gainLoss.amount) + ' (' + Utils.formatPercentage(stocksTotals.gainLoss.percent) + ')';
        stocksGainLossEl.className = 'card-gain-loss ' + Utils.getGainLossClass(stocksTotals.gainLoss.amount);
        document.getElementById('stocks-count').textContent = stocksTotals.count + ' holding' + (stocksTotals.count !== 1 ? 's' : '');

        // Update funds summary card
        document.getElementById('funds-total-value').textContent = Utils.formatCurrency(fundsTotals.currentValue);
        const fundsGainLossEl = document.getElementById('funds-gain-loss');
        fundsGainLossEl.textContent = Utils.formatGainLoss(fundsTotals.gainLoss.amount) + ' (' + Utils.formatPercentage(fundsTotals.gainLoss.percent) + ')';
        fundsGainLossEl.className = 'card-gain-loss ' + Utils.getGainLossClass(fundsTotals.gainLoss.amount);
        document.getElementById('funds-count').textContent = fundsTotals.count + ' holding' + (fundsTotals.count !== 1 ? 's' : '');

        // Update bitcoin summary card
        document.getElementById('bitcoin-total-value').textContent = Utils.formatCurrency(bitcoinTotals.currentValue);
        const bitcoinGainLossEl = document.getElementById('bitcoin-gain-loss');
        bitcoinGainLossEl.textContent = Utils.formatGainLoss(bitcoinTotals.gainLoss.amount) + ' (' + Utils.formatPercentage(bitcoinTotals.gainLoss.percent) + ')';
        bitcoinGainLossEl.className = 'card-gain-loss ' + Utils.getGainLossClass(bitcoinTotals.gainLoss.amount);
        document.getElementById('bitcoin-count').textContent = Utils.formatBitcoin(bitcoinTotals.totalAmount);

        // Update allocation chart
        this.updateAllocationChart(stocksTotals.currentValue, fundsTotals.currentValue, bitcoinTotals.currentValue, totalCurrentValue);
    },

    /**
     * Update the portfolio allocation chart
     * @param {number} stocksValue - Stocks total value
     * @param {number} fundsValue - Funds total value
     * @param {number} bitcoinValue - Bitcoin total value
     * @param {number} totalValue - Total portfolio value
     */
    updateAllocationChart(stocksValue, fundsValue, bitcoinValue, totalValue) {
        const chartEl = document.getElementById('allocation-chart');
        const legendEl = document.getElementById('allocation-legend');

        if (totalValue === 0) {
            chartEl.innerHTML = '<div class="chart-placeholder">Add investments to see allocation</div>';
            legendEl.innerHTML = '';
            return;
        }

        const stocksPercent = (stocksValue / totalValue) * 100;
        const fundsPercent = (fundsValue / totalValue) * 100;
        const bitcoinPercent = (bitcoinValue / totalValue) * 100;

        // Create conic gradient for pie chart
        let gradientParts = [];
        let currentAngle = 0;

        const segments = [
            { percent: stocksPercent, color: 'var(--stocks-color)', label: 'Stocks', value: stocksValue },
            { percent: fundsPercent, color: 'var(--funds-color)', label: 'Funds', value: fundsValue },
            { percent: bitcoinPercent, color: 'var(--bitcoin-color)', label: 'Bitcoin', value: bitcoinValue }
        ].filter(s => s.percent > 0);

        segments.forEach((segment, index) => {
            const endAngle = currentAngle + (segment.percent * 3.6);
            gradientParts.push(`${segment.color} ${currentAngle}deg ${endAngle}deg`);
            currentAngle = endAngle;
        });

        if (gradientParts.length > 0) {
            chartEl.style.background = `conic-gradient(${gradientParts.join(', ')})`;
            chartEl.innerHTML = `
                <div style="
                    width: 120px;
                    height: 120px;
                    background: white;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    flex-direction: column;
                ">
                    <span style="font-size: 0.75rem; color: var(--text-secondary);">Total</span>
                    <span style="font-size: 1rem; font-weight: 700;">${Utils.formatCurrency(totalValue)}</span>
                </div>
            `;
        }

        // Update legend
        legendEl.innerHTML = segments.map(segment => `
            <div class="legend-item">
                <div class="legend-color" style="background-color: ${segment.color}"></div>
                <span class="legend-label">${segment.label}</span>
                <span class="legend-value">${segment.percent.toFixed(1)}% (${Utils.formatCurrency(segment.value)})</span>
            </div>
        `).join('');
    }
};
