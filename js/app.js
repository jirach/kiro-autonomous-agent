/**
 * Main Application Module
 */

const App = {
    currentView: 'dashboard',
    deleteContext: {
        type: null,
        id: null
    },

    /**
     * Initialize the application
     */
    init() {
        this.bindEvents();
        this.initModules();
        this.showView('dashboard');
    },

    /**
     * Initialize all modules
     */
    initModules() {
        StocksModule.init();
        FundsModule.init();
        BitcoinModule.init();
        Dashboard.init();
    },

    /**
     * Bind event listeners
     */
    bindEvents() {
        // Navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const view = e.target.dataset.view;
                this.showView(view);
            });
        });

        // Modal close buttons
        document.querySelectorAll('.modal-close, [data-modal]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modalId = e.target.dataset.modal;
                if (modalId) {
                    this.closeModal(modalId);
                }
            });
        });

        // Close modals on backdrop click
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.remove('active');
                }
            });
        });

        // Confirm delete button
        document.getElementById('confirm-delete-btn').addEventListener('click', () => {
            this.executeDelete();
        });

        // Close modals on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.querySelectorAll('.modal.active').forEach(modal => {
                    modal.classList.remove('active');
                });
            }
        });
    },

    /**
     * Show a specific view
     * @param {string} viewName - Name of the view to show
     */
    showView(viewName) {
        this.currentView = viewName;

        // Update navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.view === viewName);
        });

        // Update views
        document.querySelectorAll('.view').forEach(view => {
            view.classList.toggle('active', view.id === `${viewName}-view`);
        });

        // Update dashboard when switching to it
        if (viewName === 'dashboard') {
            Dashboard.update();
        }
    },

    /**
     * Close a modal
     * @param {string} modalId - ID of the modal to close
     */
    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
        }
    },

    /**
     * Show confirmation dialog for delete
     * @param {string} type - Type of item (stock, fund, bitcoin)
     * @param {string} id - ID of item to delete
     */
    confirmDelete(type, id) {
        this.deleteContext = { type, id };
        
        const typeLabels = {
            stock: 'stock holding',
            fund: 'fund holding',
            bitcoin: 'bitcoin holding'
        };

        document.getElementById('confirm-message').textContent = 
            `Are you sure you want to delete this ${typeLabels[type]}? This action cannot be undone.`;
        
        document.getElementById('confirm-modal').classList.add('active');
    },

    /**
     * Execute the delete operation
     */
    executeDelete() {
        const { type, id } = this.deleteContext;

        switch (type) {
            case 'stock':
                StocksModule.deleteStock(id);
                break;
            case 'fund':
                FundsModule.deleteFund(id);
                break;
            case 'bitcoin':
                BitcoinModule.deleteHolding(id);
                break;
        }

        this.closeModal('confirm-modal');
        this.deleteContext = { type: null, id: null };
    }
};

// Initialize the application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
