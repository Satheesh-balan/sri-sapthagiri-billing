/**
 * app.js - System Logic Controller
 * Manages SPA Routing, Dynamic Invoicing Calculations, Pricing Rules,
 * Column Hiding, DQL Analytics Charts, and Admin CRUD Settings.
 */

document.addEventListener('DOMContentLoaded', function () {
    
    // ==========================================================================
    // 1. STATE VARIABLES
    // ==========================================================================
    let currentView = 'dashboard';
    let activeBillingType = 'Customer'; // 'Customer' | 'Projects' | 'Shops'
    let billingItems = []; // Active quotation items
    let activeCatFilter    = 'all'; // category id or 'all'
    let activeSubCatFilter = 'all'; // sub-category id or 'all'
    let adminUnlocked = false;
    let dqlChartInstance = null; // Chart.js ref
    
    // Theme switching state
    let isDarkTheme = true;

    // ==========================================================================
    // 2. DOM ELEMENT CACHE
    // ==========================================================================
    const views = {
        dashboard: document.getElementById('view-dashboard'),
        'billing-customer': document.getElementById('view-billing'),
        'billing-project': document.getElementById('view-billing'),
        'billing-shop': document.getElementById('view-billing'),
        dql: document.getElementById('view-dql'),
        settings: document.getElementById('view-settings')
    };

    const sidebarLinks = document.querySelectorAll('.sidebar-nav .nav-item');
    const pageTitle = document.getElementById('page-title');
    const headerDateString = document.getElementById('header-date-string');
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    
    // Switchboard elements
    const switchboardCards = document.querySelectorAll('.tally-card');
    const dqlBtn = document.querySelector('.dql-btn');
    const settingsBtn = document.querySelector('.settings-btn');
    const backToDashBtn = document.querySelector('.back-to-dash-btn');

    // Billing DOM Elements
    const billingViewElement = document.getElementById('view-billing');
    const billingModuleTitle = document.getElementById('billing-module-title');
    const catGridElement = document.getElementById('billing-cat-grid');
    const billingTableBody = document.getElementById('billing-table-body');
    const addRowBtn = document.getElementById('add-row-btn');
    const clearBillBtn = document.getElementById('clear-bill-btn');
    const saveBillBtn = document.getElementById('save-bill-btn');
    const printBillBtn = document.getElementById('print-bill-btn');
    
    const custNameInput = document.getElementById('cust-name') || { value: 'Walk-in Client' };
    const custContactInput = document.getElementById('cust-contact') || { value: 'N/A' };
    const custAddressInput = document.getElementById('cust-address') || { value: 'Counter Delivery' };
    const billValiditySelect = document.getElementById('bill-validity') || { value: '30 Days' };
    const billPaymentSelect = document.getElementById('bill-payment') || { value: 'Immediate Cash' };
    const billNotesInput = document.getElementById('bill-notes') || { value: '' };
    
    const subTotalVal = document.getElementById('summary-sub-total');
    const cgsVal = document.getElementById('summary-cgs');
    const grandTotalVal = document.getElementById('summary-grand-total');

    const paymentExtraBlock = document.getElementById('payment-extra-block');
    const paymentExtraMsg = document.getElementById('payment-extra-msg');

    // DQL DOM Elements
    const dqlMonthSelect = document.getElementById('dql-month-select');
    const dqlQueryBtn = document.getElementById('dql-query-btn');
    const dqlTotalRevenue = document.getElementById('dql-total-revenue');
    const dqlInvoicesCount = document.getElementById('dql-invoices-count');
    const dqlProductsCount = document.getElementById('dql-products-count');
    const dqlRevenueShare = document.getElementById('dql-revenue-share');
    const dqlInvoiceTypes = document.getElementById('dql-invoice-types');
    const dqlBestsellerText = document.getElementById('dql-bestseller-text');
    const dqlBreakdownBody = document.getElementById('dql-breakdown-body');

    // Settings DOM Elements
    const settingsGate = document.getElementById('settings-gate');
    const settingsContent = document.getElementById('settings-content');
    const adminPasscodeInput = document.getElementById('admin-passcode-input');
    const adminLoginBtn = document.getElementById('admin-login-btn');
    const gateErrorMsg = document.getElementById('gate-error-msg');
    const lockSettingsBtn = document.getElementById('lock-settings-btn');
    const categoryAccordion = document.getElementById('category-accordion');
    
    const openProductModalBtn = document.getElementById('open-product-modal-btn');
    const productModal = document.getElementById('product-modal');
    const productModalTitle = document.getElementById('product-modal-title');
    const closeProductModalBtn = document.getElementById('close-product-modal-btn');
    const cancelProductModalBtn = document.getElementById('cancel-product-modal-btn');
    const productModelForm = document.getElementById('product-model-form');
    
    // Product Modal inputs
    const editProductId      = document.getElementById('edit-product-id');
    const prodCategorySelect = document.getElementById('prod-category');
    const prodSubCatSelect   = document.getElementById('prod-subcategory');
    const prodNameInput      = document.getElementById('prod-name');
    const prodCatcodeInput   = document.getElementById('prod-catcode');
    const prodUomSelect      = document.getElementById('prod-uom');
    const prodMrpInput       = document.getElementById('prod-mrp');
    const prodBasicInput     = document.getElementById('prod-basic');

    // Sub-category discount modal
    const scDiscountModal = document.getElementById('sc-discount-modal');
    const scEditId        = document.getElementById('sc-edit-id');
    const scModalTitle    = document.getElementById('sc-modal-title');
    const scModalDesc     = document.getElementById('sc-modal-desc');
    const scCustDisc      = document.getElementById('sc-cust-disc');
    const scProjDisc      = document.getElementById('sc-proj-disc');
    const scShopDisc      = document.getElementById('sc-shop-disc');
    const scDiscountForm  = document.getElementById('sc-discount-form');
    const closeScModalBtn = document.getElementById('close-sc-modal-btn');
    const cancelScModalBtn= document.getElementById('cancel-sc-modal-btn');

    const updatePasscodeBtn = document.getElementById('update-passcode-btn');
    const newPasscodeInput = document.getElementById('new-passcode');
    const confirmPasscodeInput = document.getElementById('confirm-passcode');
    const passcodeChangeMsg = document.getElementById('passcode-change-msg');

    const resetDatabaseBtn = document.getElementById('reset-database-btn');
    const dbResetMsg = document.getElementById('db-reset-msg');

    // Print Overlay DOM
    const printOverlay = document.getElementById('print-invoice-overlay');
    const printDocumentContent = document.getElementById('print-document-content');
    const cancelPrintBtn = document.getElementById('cancel-print-btn');
    const executePrintBtn = document.getElementById('execute-print-btn');

    // Dashboard Quick Metrics
    const statMonthlySales = document.getElementById('stat-monthly-sales');
    const statQuotationsCount = document.getElementById('stat-quotations-count');
    const statModelsCount = document.getElementById('stat-models-count');


    // ==========================================================================
    // 3. INITIALIZATION & ROUTING
    // ==========================================================================
    function init() {
        // Set Header Date
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        headerDateString.innerText = new Date().toLocaleDateString('en-US', options);

        // Theme Setup
        themeToggleBtn.addEventListener('click', toggleTheme);

        // Sidebar Navigation
        sidebarLinks.forEach(link => {
            link.addEventListener('click', function (e) {
                e.preventDefault();
                const target = this.getAttribute('data-target');
                navigateTo(target);
            });
        });

        // Dashboard Switchboard Actions
        switchboardCards.forEach(card => {
            card.addEventListener('click', function () {
                const action = this.getAttribute('data-action');
                navigateTo(action);
            });
        });

        dqlBtn.addEventListener('click', () => navigateTo('dql'));
        settingsBtn.addEventListener('click', () => navigateTo('settings'));
        backToDashBtn.addEventListener('click', () => navigateTo('dashboard'));

        // Initialize DQL Dropdown
        setupDQLMonthDropdown();

        // Setup Event Listeners for Billing
        addRowBtn.addEventListener('click', () => addNewBillingRow());
        clearBillBtn.addEventListener('click', resetBillingForm);
        saveBillBtn.addEventListener('click', saveQuotationToDatabase);
        printBillBtn.addEventListener('click', openPrintPreview);
        
        if (billPaymentSelect && billPaymentSelect.addEventListener) {
            billPaymentSelect.addEventListener('change', handlePaymentMethodChange);
        }

        // HIDE / UN HIDE Column Toggles
        document.querySelectorAll('.col-visibility-toggle').forEach(btn => {
            btn.addEventListener('click', function (e) {
                e.stopPropagation();
                const colType = this.getAttribute('data-column');
                toggleColumnVisibility(colType);
            });
        });

        // Admin Security Gate
        adminLoginBtn.addEventListener('click', unlockSettingsPanel);
        adminPasscodeInput.addEventListener('keyup', (e) => {
            if (e.key === 'Enter') unlockSettingsPanel();
        });
        lockSettingsBtn.addEventListener('click', lockSettingsPanel);

        // Product CRUD Modal Listeners
        openProductModalBtn.addEventListener('click', () => showProductModal());
        closeProductModalBtn.addEventListener('click', hideProductModal);
        cancelProductModalBtn.addEventListener('click', hideProductModal);
        productModelForm.addEventListener('submit', handleProductFormSubmit);
        // Sub-cat discount modal
        closeScModalBtn.addEventListener('click',  () => scDiscountModal.classList.remove('active'));
        cancelScModalBtn.addEventListener('click', () => scDiscountModal.classList.remove('active'));
        scDiscountForm.addEventListener('submit', handleScDiscountSubmit);
        // Category dropdown chains sub-category list
        prodCategorySelect.addEventListener('change', () => populateSubCatDropdown(prodCategorySelect.value));
        
        // Security Settings Listeners
        updatePasscodeBtn.addEventListener('click', changeAdminPasscode);
        resetDatabaseBtn.addEventListener('click', hardResetSystemDatabase);

        // Print Overlay actions
        cancelPrintBtn.addEventListener('click', closePrintPreview);
        executePrintBtn.addEventListener('click', () => window.print());

        // Initial Load calculations
        updateDashboardMetrics();

        // =============================================================
        // TALLY-STYLE ENTER KEY NAVIGATION (Entire Billing View)
        // =============================================================
        // Covers: table row inputs, notes textarea, and save button.
        // Shift+Enter and Ctrl+Enter are ignored (pass-through).
        // On the last field of the last table row, a new row is auto-added.
        // After notes textarea, focus jumps to Save Quotation button.
        // =============================================================
        const billingView = document.getElementById('view-billing');
        if (billingView) {
            billingView.addEventListener('keydown', function (e) {
                // Only handle plain Enter (not Shift+Enter or Ctrl+Enter)
                if (e.key !== 'Enter' || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey) return;

                const activeEl = document.activeElement;
                if (!activeEl) return;

                const tag = activeEl.tagName;
                // Only handle focusable form elements
                if (tag !== 'INPUT' && tag !== 'SELECT' && tag !== 'TEXTAREA') return;

                e.preventDefault();

                // Close any open combo dropdown before navigating
                if (activeEl.classList.contains('combo-input')) {
                    const dropdown = activeEl.parentElement.querySelector('.combo-dropdown');
                    if (dropdown) dropdown.classList.remove('open');
                }

                // --- Gather all focusable elements in the billing view ---
                // 1. All inputs/selects inside the billing table rows (in DOM order)
                // 2. The notes textarea
                // 3. The save button
                const allFocusable = [];

                // Table inputs (row by row, column by column)
                const tableRows = billingTableBody.querySelectorAll('tr');
                tableRows.forEach(row => {
                    const rowInputs = row.querySelectorAll('input:not([readonly])');
                    rowInputs.forEach(inp => allFocusable.push(inp));
                });

                // Notes textarea
                const notesEl = document.getElementById('bill-notes');
                if (notesEl) allFocusable.push(notesEl);

                // Save Quotation button (final destination)
                const saveBtn = document.getElementById('save-bill-btn');
                if (saveBtn) allFocusable.push(saveBtn);

                const currentIndex = allFocusable.indexOf(activeEl);

                // --- Special case: Active element is inside the table ---
                const isInTable = activeEl.closest('#billing-table-body');

                if (isInTable) {
                    const tr = activeEl.closest('tr');
                    const rowInputs = Array.from(tr.querySelectorAll('input:not([readonly])'));
                    const colIndex = rowInputs.indexOf(activeEl);
                    const isLastCol = colIndex >= rowInputs.length - 1;

                    if (isLastCol) {
                        // Last column of this row
                        const rows = Array.from(billingTableBody.querySelectorAll('tr'));
                        const rowIndex = rows.indexOf(tr);
                        const isLastRow = rowIndex >= rows.length - 1;

                        if (isLastRow) {
                            // Last column of last row → auto-add new row
                            addNewBillingRow();
                            setTimeout(() => {
                                const newRows = billingTableBody.querySelectorAll('tr');
                                if (newRows.length > 0) {
                                    const lastRow = newRows[newRows.length - 1];
                                    const firstInput = lastRow.querySelector('.combo-input, input');
                                    if (firstInput) {
                                        firstInput.focus();
                                        if (firstInput.select) firstInput.select();
                                    }
                                }
                            }, 60);
                            return;
                        } else {
                            // Last column → jump to first input of next row
                            const nextRow = rows[rowIndex + 1];
                            const firstInput = nextRow.querySelector('.combo-input, input');
                            if (firstInput) {
                                firstInput.focus();
                                if (firstInput.select) firstInput.select();
                            }
                            return;
                        }
                    }
                }

                // --- Default: move to next focusable element ---
                if (currentIndex !== -1 && currentIndex < allFocusable.length - 1) {
                    const next = allFocusable[currentIndex + 1];
                    next.focus();
                    if (next.select) next.select();
                } else if (saveBtn) {
                    // Reached the end → focus save button
                    saveBtn.focus();
                }
            });
        }
    }

    function navigateTo(target) {
        // Clear active link state
        sidebarLinks.forEach(l => l.classList.remove('active'));

        // Check locks/resets
        if (target !== 'settings' && adminUnlocked) {
            lockSettingsPanel();
        }

        // Handle Active Class
        if (target.startsWith('billing-')) {
            const mode = target.split('-')[1]; // customer, project, shop
            activeBillingType = mode.charAt(0).toUpperCase() + mode.slice(1);
            
            // Adjust title spelling and context
            if (activeBillingType === 'Customer') {
                billingModuleTitle.innerText = "Customer Quotation (B2B)";
                pageTitle.innerText = "Customer Billing Module";
                billingViewElement.className = "app-view active billing-customer";
            } else if (activeBillingType === 'Project') {
                activeBillingType = 'Projects'; // Align key
                billingModuleTitle.innerText = "Projects Bulk Quotation";
                pageTitle.innerText = "Projects Billing Module";
                billingViewElement.className = "app-view active billing-project";
            } else {
                activeBillingType = 'Shops';
                billingModuleTitle.innerText = "Shops Counter Sale Quotation";
                pageTitle.innerText = "Shops Billing Module";
                billingViewElement.className = "app-view active billing-shop";
            }

            // Sync navigation link active class
            document.querySelector(`.sidebar-nav [data-target="billing-${mode}"]`).classList.add('active');

            // Reset billing system for new quotation
            activeCatFilter    = 'all';
            activeSubCatFilter = 'all';
            resetBillingForm();
            setupCATPanel();
            
            // Render active view
            currentView = 'billing';
            showView('view-billing');
        } else {
            currentView = target;
            const navLink = document.querySelector(`.sidebar-nav [data-target="${target}"]`);
            if (navLink) navLink.classList.add('active');

            pageTitle.innerText = target === 'dql' ? 'Data Query Logic (DQL)' : target.charAt(0).toUpperCase() + target.slice(1);
            
            if (target === 'dql') {
                loadDQLReport();
            } else if (target === 'settings') {
                if (adminUnlocked) {
                    loadSettingsProductList();
                } else {
                    settingsGate.style.display = 'flex';
                    settingsContent.style.display = 'none';
                    adminPasscodeInput.value = '';
                    gateErrorMsg.innerText = '';
                }
            } else if (target === 'dashboard') {
                updateDashboardMetrics();
            }

            showView(`view-${target}`);
        }
    }

    function showView(viewId) {
        Object.keys(views).forEach(key => {
            views[key].classList.remove('active');
        });
        document.getElementById(viewId).classList.add('active');
    }

    function toggleTheme() {
        if (isDarkTheme) {
            document.body.className = 'light-theme';
            themeToggleBtn.innerHTML = '<i class="fa-solid fa-sun"></i><span>Light Mode</span>';
            isDarkTheme = false;
        } else {
            document.body.className = 'dark-theme';
            themeToggleBtn.innerHTML = '<i class="fa-solid fa-moon"></i><span>Dark Mode</span>';
            isDarkTheme = true;
        }
        // Update Chart colors if it exists
        if (currentView === 'dql') {
            loadDQLReport();
        }
    }

    // ==========================================================================
    // 4. UNIFORM BILLING MODULE ENGINE
    // ==========================================================================
    function setupCATPanel() {
        const categories  = TallyDB.getCategories();
        const subCats     = TallyDB.getSubCategories();
        const catTabsEl   = document.getElementById('cat-main-tabs');
        const subChipsEl  = document.getElementById('cat-sub-chips');

        // --- Build category tabs ---
        catTabsEl.innerHTML = `<button class="cat-tab ${activeCatFilter === 'all' ? 'active' : ''}" data-catid="all"><i class="fa-solid fa-border-all"></i> ALL</button>`;
        categories.forEach(cat => {
            const btn = document.createElement('button');
            btn.className = 'cat-tab' + (activeCatFilter === cat.id ? ' active' : '');
            btn.dataset.catid = cat.id;
            btn.innerHTML = `<i class="fa-solid fa-layer-group"></i> ${cat.name}`;
            btn.addEventListener('click', () => {
                activeCatFilter    = cat.id;
                activeSubCatFilter = 'all';
                setupCATPanel();
            });
            catTabsEl.appendChild(btn);
        });
        // Re-wire ALL tab
        catTabsEl.querySelector('[data-catid="all"]').addEventListener('click', () => {
            activeCatFilter    = 'all';
            activeSubCatFilter = 'all';
            setupCATPanel();
        });

        // --- Build sub-category chips ---
        if (activeCatFilter === 'all') {
            subChipsEl.style.display = 'none';
            subChipsEl.innerHTML = '';
        } else {
            const filteredSC = subCats.filter(sc => sc.categoryId === activeCatFilter);
            subChipsEl.innerHTML = `<button class="sub-chip ${activeSubCatFilter === 'all' ? 'active' : ''}" data-scid="all">All</button>`;
            filteredSC.forEach(sc => {
                const chip = document.createElement('button');
                chip.className = 'sub-chip' + (activeSubCatFilter === sc.id ? ' active' : '');
                chip.dataset.scid = sc.id;
                chip.textContent = sc.name;
                chip.addEventListener('click', () => {
                    activeSubCatFilter = sc.id;
                    setupCATPanel();
                });
                subChipsEl.appendChild(chip);
            });
            subChipsEl.querySelector('[data-scid="all"]').addEventListener('click', () => {
                activeSubCatFilter = 'all';
                setupCATPanel();
            });
            subChipsEl.style.display = 'flex';
        }

        // --- Build product CAT grid ---
        catGridElement.innerHTML = '';
        let products = TallyDB.getProducts();
        if (activeCatFilter !== 'all') {
            products = products.filter(p => p.categoryId === activeCatFilter);
        }
        if (activeSubCatFilter !== 'all') {
            products = products.filter(p => p.subCategoryId === activeSubCatFilter);
        }
        if (products.length === 0) {
            catGridElement.innerHTML = `<span style="color:var(--text-secondary);font-size:12px;padding:8px;">No products in this filter.</span>`;
            return;
        }
        products.forEach(prod => {
            const btn = document.createElement('button');
            btn.className = 'cat-chip';
            btn.type = 'button';
            btn.innerHTML = `${prod.catCode || prod.name} <span>${prod.uom}</span>`;
            btn.title = prod.name;
            btn.addEventListener('click', () => addSpecificProductToInvoice(prod));
            catGridElement.appendChild(btn);
        });
    }

    function addSpecificProductToInvoice(prod) {
        const itemIndex = billingItems.length + 1;
        const rowId = 'row_' + Date.now() + '_' + itemIndex;

        // Auto-applied discount from settings based on active billing module:
        let activeDiscount = 0;
        if (activeBillingType === 'Customer') activeDiscount = prod.customerDisc;
        else if (activeBillingType === 'Projects') activeDiscount = prod.projectDisc;
        else if (activeBillingType === 'Shops') activeDiscount = prod.shopDisc;

        const totalDisc = activeDiscount; // SPL DIC starts at 0
        const item = {
            id: rowId,
            productId: prod.id,
            name: prod.name,
            uom: prod.uom,
            qty: 1,
            mrp: prod.mrp,
            basicPrice: prod.basicPrice,
            discount: activeDiscount,     // Auto from settings (read-only in UI)
            splDiscount: 0,               // Manual optional (editable, empty by default)
            amount: Number((prod.basicPrice * (1 - totalDisc / 100)).toFixed(2))
        };

        billingItems.push(item);
        renderBillingTable();
    }

    function addNewBillingRow() {
        const products = TallyDB.getProducts();
        if (products.length === 0) {
            alert("No product models found in the database. Please add products in Settings first.");
            return;
        }

        // Add a blank row — no product pre-selected
        const itemIndex = billingItems.length + 1;
        const rowId = 'row_' + Date.now() + '_' + itemIndex;
        const item = {
            id: rowId,
            productId: '',
            name: '',
            uom: '',
            qty: 1,
            mrp: 0,
            basicPrice: 0,
            discount: 0,
            splDiscount: 0,
            amount: 0
        };
        billingItems.push(item);
        renderBillingTable();
    }

    function renderBillingTable() {
        billingTableBody.innerHTML = '';

        if (billingItems.length === 0) {
            const emptyRow = document.createElement('tr');
            emptyRow.innerHTML = `<td colspan="10" style="text-align: center; padding: 30px; color: var(--text-secondary);">
                <i class="fa-solid fa-cart-shopping" style="font-size: 24px; margin-bottom: 8px; display: block;"></i>
                No items added. Select from <strong>CAT grid</strong> above or press <strong>Enter</strong> to start.
            </td>`;
            billingTableBody.appendChild(emptyRow);
            calculateQuotationTotals();
            return;
        }

        const products = TallyDB.getProducts();

        billingItems.forEach((item, index) => {
            const tr = document.createElement('tr');
            tr.id = item.id;

            // 1. SL.NO
            const tdSl = document.createElement('td');
            tdSl.style.fontWeight = '700';
            tdSl.innerText = index + 1;
            tr.appendChild(tdSl);

            // 2. PRODUCT COMBO BOX (searchable, starts blank)
            const tdItem = document.createElement('td');
            tdItem.style.position = 'relative';

            const comboWrap = document.createElement('div');
            comboWrap.className = 'combo-box-wrap';

            const comboInput = document.createElement('input');
            comboInput.type = 'text';
            comboInput.className = 'combo-input';
            comboInput.placeholder = 'Type or select product...';
            comboInput.value = item.name || '';
            comboInput.setAttribute('autocomplete', 'off');

            const comboDropdown = document.createElement('div');
            comboDropdown.className = 'combo-dropdown';

            // Build dropdown list filtered by search text
            function buildDropdown(filter) {
                comboDropdown.innerHTML = '';
                const query = (filter || '').toLowerCase();
                const filtered = products.filter(p => p.name.toLowerCase().includes(query));

                if (filtered.length === 0) {
                    const emptyDiv = document.createElement('div');
                    emptyDiv.className = 'combo-option combo-empty';
                    emptyDiv.textContent = 'No matching products';
                    comboDropdown.appendChild(emptyDiv);
                } else {
                    filtered.forEach(p => {
                        const optDiv = document.createElement('div');
                        optDiv.className = 'combo-option';
                        if (p.id === item.productId) optDiv.classList.add('selected');
                        optDiv.innerHTML = `<span class="combo-opt-name">${p.name}</span><span class="combo-opt-uom">${p.uom}</span>`;
                        optDiv.addEventListener('mousedown', (e) => {
                            e.preventDefault(); // prevent blur before selection
                            comboInput.value = p.name;
                            comboDropdown.classList.remove('open');
                            handleRowProductChange(item.id, p.id);
                        });
                        comboDropdown.appendChild(optDiv);
                    });
                }
            }

            // Down arrow toggle button (declared first so event listeners can reference it)
            const comboArrowBtn = document.createElement('button');
            comboArrowBtn.type = 'button';
            comboArrowBtn.className = 'combo-arrow-btn';
            comboArrowBtn.innerHTML = '&#9660;'; // ▾ down arrow

            // Show dropdown on focus
            comboInput.addEventListener('focus', () => {
                buildDropdown(comboInput.value);
                comboDropdown.classList.add('open');
                comboArrowBtn.classList.add('active');
            });

            // Filter dropdown on typing
            comboInput.addEventListener('input', () => {
                buildDropdown(comboInput.value);
                comboDropdown.classList.add('open');
                comboArrowBtn.classList.add('active');
            });

            // Hide dropdown on blur
            comboInput.addEventListener('blur', () => {
                comboDropdown.classList.remove('open');
                comboArrowBtn.classList.remove('active');
                // If typed text doesn't exactly match a product, revert to current
                if (item.name && comboInput.value !== item.name) {
                    const match = products.find(p => p.name.toLowerCase() === comboInput.value.toLowerCase());
                    if (match) {
                        handleRowProductChange(item.id, match.id);
                    } else {
                        comboInput.value = item.name;
                    }
                }
            });

            // Arrow button click — toggle open/closed
            comboArrowBtn.addEventListener('mousedown', (e) => {
                e.preventDefault(); // don't steal focus from input
                if (comboDropdown.classList.contains('open')) {
                    comboDropdown.classList.remove('open');
                    comboArrowBtn.classList.remove('active');
                } else {
                    buildDropdown(''); // show all products
                    comboDropdown.classList.add('open');
                    comboArrowBtn.classList.add('active');
                    comboInput.focus();
                }
            });

            comboWrap.appendChild(comboInput);
            comboWrap.appendChild(comboArrowBtn);
            comboWrap.appendChild(comboDropdown);
            tdItem.appendChild(comboWrap);
            tr.appendChild(tdItem);

            // 3. UOM (auto-populated, read-only display)
            const tdUom = document.createElement('td');
            tdUom.style.textAlign = 'center';
            tdUom.style.fontWeight = '600';
            tdUom.innerText = item.uom;
            tr.appendChild(tdUom);

            // 4. QNTY INPUT
            const tdQty = document.createElement('td');
            const qtyInput = document.createElement('input');
            qtyInput.type = 'number';
            qtyInput.min = '1';
            qtyInput.value = item.qty;
            qtyInput.addEventListener('input', (e) => handleRowQtyChange(item.id, parseInt(e.target.value) || 1));
            tdQty.appendChild(qtyInput);
            tr.appendChild(tdQty);

            // 5. MRP (auto-populated, hidden toggle)
            const tdMrp = document.createElement('td');
            tdMrp.className = 'mrp-cell';
            const mrpText = document.createElement('span');
            mrpText.style.fontWeight = '600';
            mrpText.innerText = '₹' + item.mrp.toFixed(2);
            tdMrp.appendChild(mrpText);
            tr.appendChild(tdMrp);

            // 6. BASIC PR INPUT
            const tdBasic = document.createElement('td');
            const basicInput = document.createElement('input');
            basicInput.type = 'number';
            basicInput.step = '0.01';
            basicInput.value = item.basicPrice;
            basicInput.addEventListener('input', (e) => handleRowBasicPriceChange(item.id, parseFloat(e.target.value) || 0));
            tdBasic.appendChild(basicInput);
            tr.appendChild(tdBasic);

            // 7. DISC % (auto-applied from settings, read-only)
            const tdAutoDisc = document.createElement('td');
            tdAutoDisc.className = 'disc-cell';
            tdAutoDisc.style.textAlign = 'center';
            tdAutoDisc.style.fontWeight = '700';
            tdAutoDisc.style.color = 'var(--color-project)';
            tdAutoDisc.innerText = item.discount + '%';
            tr.appendChild(tdAutoDisc);

            // 8. SPL DIC % (manual, optional, empty by default, hidden toggle)
            const tdSplDisc = document.createElement('td');
            tdSplDisc.className = 'spldic-cell';
            const splInput = document.createElement('input');
            splInput.type = 'number';
            splInput.min = '0';
            splInput.max = '99';
            splInput.step = '0.1';
            splInput.placeholder = '—';
            splInput.value = item.splDiscount > 0 ? item.splDiscount : '';
            splInput.addEventListener('input', (e) => handleRowSplDiscountChange(item.id, parseFloat(e.target.value) || 0));
            tdSplDisc.appendChild(splInput);
            tr.appendChild(tdSplDisc);

            // 9. AMOUNT CELL
            const tdAmt = document.createElement('td');
            tdAmt.className = 'row-amount';
            tdAmt.innerText = '₹' + item.amount.toFixed(2);
            tr.appendChild(tdAmt);

            // 10. DELETE ROW BUTTON
            const tdDel = document.createElement('td');
            tdDel.className = 'action-column';
            const delBtn = document.createElement('button');
            delBtn.className = 'delete-row-btn';
            delBtn.type = 'button';
            delBtn.innerHTML = '<i class="fa-regular fa-trash-can"></i>';
            delBtn.addEventListener('click', () => deleteBillingRow(item.id));
            tdDel.appendChild(delBtn);
            tr.appendChild(tdDel);

            billingTableBody.appendChild(tr);
        });

        calculateQuotationTotals();
    }

    // Helper to recalculate amount using both discount fields
    function calcItemAmount(item) {
        const totalDisc = item.discount + item.splDiscount;
        return Number((item.qty * item.basicPrice * (1 - totalDisc / 100)).toFixed(2));
    }

    function handleRowProductChange(rowId, productId) {
        const prod = TallyDB.getProducts().find(p => p.id === productId);
        const item = billingItems.find(it => it.id === rowId);

        if (prod && item) {
            // Auto-apply discount from settings for the active billing module
            let activeDiscount = 0;
            if (activeBillingType === 'Customer') activeDiscount = prod.customerDisc;
            else if (activeBillingType === 'Projects') activeDiscount = prod.projectDisc;
            else if (activeBillingType === 'Shops') activeDiscount = prod.shopDisc;

            item.productId = prod.id;
            item.name = prod.name;
            item.uom = prod.uom;
            item.mrp = prod.mrp;
            item.basicPrice = prod.basicPrice;
            item.discount = activeDiscount; // Auto from settings
            // splDiscount stays as-is (user's manual override preserved)

            item.amount = calcItemAmount(item);
            renderBillingTable();
        }
    }

    function handleRowQtyChange(rowId, qty) {
        const item = billingItems.find(it => it.id === rowId);
        if (item) {
            item.qty = qty;
            item.amount = calcItemAmount(item);
            renderBillingTable();
        }
    }

    function handleRowBasicPriceChange(rowId, basicPrice) {
        const item = billingItems.find(it => it.id === rowId);
        if (item) {
            item.basicPrice = basicPrice;
            item.amount = calcItemAmount(item);

            // Fast recalculate only totals instead of full re-render
            const rowEl = document.getElementById(rowId);
            if (rowEl) {
                rowEl.querySelector('.row-amount').innerText = '₹' + item.amount.toFixed(2);
            }
            calculateQuotationTotals();
        }
    }

    function handleRowSplDiscountChange(rowId, splDiscount) {
        const item = billingItems.find(it => it.id === rowId);
        if (item) {
            item.splDiscount = splDiscount;
            item.amount = calcItemAmount(item);

            // Fast recalculate
            const rowEl = document.getElementById(rowId);
            if (rowEl) {
                rowEl.querySelector('.row-amount').innerText = '₹' + item.amount.toFixed(2);
            }
            calculateQuotationTotals();
        }
    }

    function deleteBillingRow(rowId) {
        billingItems = billingItems.filter(it => it.id !== rowId);
        renderBillingTable();
    }

    function calculateQuotationTotals() {
        const subTotal = billingItems.reduce((sum, item) => sum + item.amount, 0);
        // 18% Standard GST split (represented as CGS)
        const cgsTax = subTotal * 0.18;
        const grandTotal = subTotal + cgsTax;

        subTotalVal.innerText = '₹' + subTotal.toFixed(2);
        cgsVal.innerText = '₹' + cgsTax.toFixed(2);
        grandTotalVal.innerText = '₹' + grandTotal.toFixed(2);
    }

    function handlePaymentMethodChange() {
        const paymentType = billPaymentSelect.value;
        
        if (activeBillingType === 'Shops') {
            paymentExtraBlock.style.display = 'block';
            if (paymentType === 'Immediate Cash') {
                paymentExtraMsg.innerHTML = '<i class="fa-solid fa-percent"></i> <strong>Immediate Cash Payment</strong> selected. Standard shop discounts from settings are applied.';
            } else {
                paymentExtraMsg.innerHTML = 'Shop Walk-in counter sale selected.';
            }
        } else {
            paymentExtraBlock.style.display = 'none';
        }
    }

    // Interactive MRP & SPL DIC Hiding Logic
    function toggleColumnVisibility(colType) {
        const table = document.getElementById('billing-table');
        if (!table) return;

        if (colType === 'mrp') {
            const isHidden = table.classList.toggle('hide-mrp');
            const btns = document.querySelectorAll('.col-visibility-toggle[data-column="mrp"]');
            btns.forEach(btn => {
                btn.innerHTML = isHidden ? '<i class="fa-solid fa-eye-slash"></i>' : '<i class="fa-solid fa-eye"></i>';
                btn.title = isHidden ? 'Toggle UNHIDE MRP' : 'Toggle HIDE MRP';
            });
        } else if (colType === 'spldic') {
            const isHidden = table.classList.toggle('hide-spldic');
            const btns = document.querySelectorAll('.col-visibility-toggle[data-column="spldic"]');
            btns.forEach(btn => {
                btn.innerHTML = isHidden ? '<i class="fa-solid fa-eye-slash"></i>' : '<i class="fa-solid fa-eye"></i>';
                btn.title = isHidden ? 'Toggle UNHIDE Discount' : 'Toggle HIDE Discount';
            });
        }
    }

    function resetBillingForm() {
        if (custNameInput && custNameInput.id) custNameInput.value = '';
        if (custContactInput && custContactInput.id) custContactInput.value = '';
        if (custAddressInput && custAddressInput.id) custAddressInput.value = '';
        if (billNotesInput && billNotesInput.id) billNotesInput.value = '';
        
        if (billValiditySelect && billValiditySelect.selectedIndex !== undefined) billValiditySelect.selectedIndex = 1; // Default to 30 days
        if (billPaymentSelect && billPaymentSelect.selectedIndex !== undefined) {
            billPaymentSelect.selectedIndex = 2;  // Default to Net 30 days
            if (activeBillingType === 'Shops') {
                billPaymentSelect.selectedIndex = 0; // Default Shops counter payment to Immediate Cash
            }
        }
        
        if (paymentExtraBlock) {
            if (activeBillingType === 'Shops') {
                paymentExtraBlock.style.display = 'block';
                if (paymentExtraMsg) paymentExtraMsg.innerHTML = '<i class="fa-solid fa-percent"></i> <strong>Immediate Cash Payment</strong> selected. Standard shop discounts from settings are applied.';
            } else {
                paymentExtraBlock.style.display = 'none';
            }
        }

        billingItems = [];
        renderBillingTable();
        
        // Remove hiding classes
        const table = document.getElementById('billing-table');
        if (table) {
            table.classList.remove('hide-mrp');
            table.classList.remove('hide-spldic');
        }
        document.querySelectorAll('.col-visibility-toggle').forEach(btn => {
            btn.innerHTML = '<i class="fa-solid fa-eye"></i>';
        });
    }

    function saveQuotationToDatabase() {
        if (billingItems.length === 0) {
            alert("Cannot save empty quotations. Add at least one item.");
            return;
        }

        const subTotal = billingItems.reduce((sum, item) => sum + item.amount, 0);
        const cgsTax = subTotal * 0.18;
        const grandTotal = subTotal + cgsTax;

        const dateString = new Date().toISOString().split('T')[0];
        const quoteName = activeBillingType + " Sale (" + dateString + ")";

        const newInvoice = {
            type: activeBillingType,
            customerName: quoteName,
            customerContact: 'N/A',
            customerAddress: 'N/A',
            validity: '30 Days',
            paymentTerms: 'Immediate Cash',
            date: dateString,
            items: JSON.parse(JSON.stringify(billingItems)),
            subTotal: Number(subTotal.toFixed(2)),
            cgs: Number(cgsTax.toFixed(2)),
            total: Number(grandTotal.toFixed(2)),
            notes: (billNotesInput && billNotesInput.value) ? billNotesInput.value.trim() : ''
        };

        const saved = TallyDB.saveInvoice(newInvoice);
        alert(`Quotation ${saved.id} successfully saved to local warehouse database!`);
        navigateTo('dashboard');
    }

    // ==========================================================================
    // 5. PRINT & INVOICE GENERATOR PREVIEW
    // ==========================================================================
    function openPrintPreview() {
        if (billingItems.length === 0) {
            alert("No items in active list to preview or print.");
            return;
        }

        const custName = custNameInput.value.trim() || "Valued Client / Company";
        const custContact = custContactInput.value.trim() || "N/A";
        const custAddress = custAddressInput.value.trim() || "Client Site Location";
        const dateString = new Date().toISOString().split('T')[0];
        
        const subTotal = billingItems.reduce((sum, item) => sum + item.amount, 0);
        const cgsTax = subTotal * 0.18;
        const grandTotal = subTotal + cgsTax;

        // Check if MRP or SPL DIC column is toggled as hidden
        const table = document.getElementById('billing-table');
        const mrpHidden = table.classList.contains('hide-mrp');
        const discHidden = table.classList.contains('hide-spldic');

        // Apply same column visibility classes to overlay wrapper
        printOverlay.className = 'print-invoice-overlay';
        if (mrpHidden) printOverlay.classList.add('hide-mrp');
        if (discHidden) printOverlay.classList.add('hide-spldic');

        // Build Table Rows
        let tableRowsHtml = '';
        billingItems.forEach((item, index) => {
            const splText = item.splDiscount > 0 ? item.splDiscount + '%' : '—';
            tableRowsHtml += `
                <tr>
                    <td style="text-align: center; font-weight: bold;">${index + 1}</td>
                    <td><strong>${item.name}</strong></td>
                    <td style="text-align: center;">${item.uom}</td>
                    <td style="text-align: center; font-weight: bold;">${item.qty}</td>
                    <td class="mrp-cell" style="text-align: right;">₹${item.mrp.toFixed(2)}</td>
                    <td style="text-align: right;">₹${item.basicPrice.toFixed(2)}</td>
                    <td class="disc-cell" style="text-align: center;">${item.discount}%</td>
                    <td class="spldic-cell" style="text-align: center;">${splText}</td>
                    <td style="text-align: right; font-weight: bold;">₹${item.amount.toFixed(2)}</td>
                </tr>
            `;
        });

        // Set Print Document Layout Markup
        printDocumentContent.innerHTML = `
            <div class="print-header">
                <div class="company-details">
                    <h2>INDUSTRIAL SUPPLY CO.</h2>
                    <p>Pipes, Valves, High-Power Electric Motors & Heavy Machinery Cables</p>
                    <p>SIDCO Industrial Estate, Block-D, Sector 4, Chennai - 600098</p>
                    <p>Email: sales@indsupply.com | Tel: +91 44 2289 4401</p>
                </div>
                <div class="invoice-meta">
                    <h3>QUOTATION INVOICE</h3>
                    <p>Quote Ref: <strong>QTN-${dateString.replace(/-/g, '')}-TMP</strong></p>
                    <p>Date: <strong>${new Date().toLocaleDateString('en-IN')}</strong></p>
                    <p>Billing Type: <strong>${activeBillingType} Sale</strong></p>
                </div>
            </div>

            <div class="print-billing-details">
                <div class="billing-info-box" style="grid-column: span 2;">
                    <h4>Quotation Specifications</h4>
                    <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-top: 8px;">
                        <p><strong>Quote ID:</strong> QTN-${dateString.replace(/-/g, '')}-TMP</p>
                        <p><strong>Quotation Date:</strong> ${new Date().toLocaleDateString('en-IN')}</p>
                        <p><strong>Validity Limit:</strong> 30 Days</p>
                        <p><strong>Category Type:</strong> ${activeBillingType} Sale</p>
                    </div>
                </div>
            </div>

            <table class="print-table">
                <thead>
                    <tr>
                        <th style="width: 45px;">SL.NO</th>
                        <th>ITEM SPECIFICATIONS</th>
                        <th style="width: 70px;">UMO</th>
                        <th style="width: 60px;">QNTY</th>
                        <th style="width: 95px;" class="mrp-column">MRP</th>
                        <th style="width: 100px;">BASIC RATE</th>
                        <th style="width: 75px;" class="disc-column">DISC %</th>
                        <th style="width: 80px;" class="spldic-column">SPL DIC %</th>
                        <th style="width: 120px;">TOTAL AMOUNT</th>
                    </tr>
                </thead>
                <tbody>
                    ${tableRowsHtml}
                </tbody>
            </table>

            <div class="print-totals-section">
                <div class="print-terms">
                    <h5>Terms & Declarations:</h5>
                    <p>1. All products supplied comply with standard ISI quality parameters.</p>
                    <p>2. Goods once quoted enjoy price lock under active quote validity limits.</p>
                    <p>3. Dynamic industrial tax rates calculated as unified CGST/SGST at 18%.</p>
                    <p style="margin-top: 10px;"><strong>Client Instructions/Notes:</strong><br>
                    ${billNotesInput.value.trim() || 'No custom warranty configuration notes entered.'}</p>
                </div>
                <div class="print-totals">
                    <div class="print-totals-row">
                        <span>Items Sub Total:</span>
                        <span>₹${subTotal.toFixed(2)}</span>
                    </div>
                    <div class="print-totals-row">
                        <span>GST / Taxes (18%):</span>
                        <span>₹${cgsTax.toFixed(2)}</span>
                    </div>
                    <div class="print-totals-row grand">
                        <span>Grand Total (INR):</span>
                        <span>₹${grandTotal.toFixed(2)}</span>
                    </div>
                </div>
            </div>

            <div class="print-footer-signatures">
                <div class="sig-box">
                    <div class="sig-line"></div>
                    <p>Quoted Client Signature</p>
                </div>
                <div class="sig-box">
                    <div class="sig-line"></div>
                    <p>Authorized Sales Officer</p>
                </div>
            </div>
        `;

        printOverlay.style.display = 'flex';
    }

    function closePrintPreview() {
        printOverlay.style.display = 'none';
    }


    // ==========================================================================
    // 6. DATA QUERY LOGIC (DQL) HISTORICAL VIEWER
    // ==========================================================================
    function setupDQLMonthDropdown() {
        dqlMonthSelect.innerHTML = '';
        
        // Loop back 18 months from May 2026
        const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        
        let startYear = 2025;
        let startMonth = 0;
        const currentYear = 2026;
        const currentMonth = 4; // May

        const monthOptions = [];

        for (let year = startYear; year <= currentYear; year++) {
            const mStart = (year === startYear) ? startMonth : 0;
            const mEnd = (year === currentYear) ? currentMonth : 11;

            for (let month = mStart; month <= mEnd; month++) {
                monthOptions.push({
                    value: `${year}-${String(month + 1).padStart(2, '0')}`,
                    text: `${months[month]} ${year}`
                });
            }
        }

        // Reverse to show most recent first
        monthOptions.reverse().forEach(opt => {
            const element = document.createElement('option');
            element.value = opt.value;
            element.text = opt.text;
            dqlMonthSelect.appendChild(element);
        });

        dqlQueryBtn.addEventListener('click', loadDQLReport);
    }

    function loadDQLReport() {
        const selectedMonthVal = dqlMonthSelect.value; // e.g. "2026-05"
        const [yearStr, monthStr] = selectedMonthVal.split('-');
        const year = parseInt(yearStr);
        const monthIndex = parseInt(monthStr) - 1;

        const invoices = TallyDB.getInvoices();

        // Filter invoices belonging to selected Year-Month
        const monthlyInvoices = invoices.filter(inv => {
            const invDate = new Date(inv.date);
            return invDate.getFullYear() === year && invDate.getMonth() === monthIndex;
        });

        // 1. Calculate Monthly aggregates
        let totalRevenue = 0;
        let customerRev = 0;
        let projectRev = 0;
        let shopRev = 0;

        let customerCount = 0;
        let projectCount = 0;
        let shopCount = 0;

        // Map for itemized metrics
        const productSalesMap = {}; // { productId: { name, uom, qty, totalBasicVal, revenue } }

        monthlyInvoices.forEach(inv => {
            totalRevenue += inv.subTotal; // Using subtotal for pure product sale values
            if (inv.type === 'Customer') {
                customerRev += inv.subTotal;
                customerCount++;
            } else if (inv.type === 'Projects') {
                projectRev += inv.subTotal;
                projectCount++;
            } else if (inv.type === 'Shops') {
                shopRev += inv.subTotal;
                shopCount++;
            }

            inv.items.forEach(item => {
                if (!productSalesMap[item.productId]) {
                    productSalesMap[item.productId] = {
                        name: item.name,
                        uom: item.uom,
                        qty: 0,
                        revenue: 0
                    };
                }
                productSalesMap[item.productId].qty += item.qty;
                productSalesMap[item.productId].revenue += item.amount;
            });
        });

        // 2. Set DQL metrics labels
        dqlTotalRevenue.innerText = '₹' + totalRevenue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        dqlInvoicesCount.innerText = monthlyInvoices.length + ' Quotations';
        
        // Split percent tags
        const shareText = totalRevenue > 0 
            ? `Cust: ${((customerRev/totalRevenue)*100).toFixed(0)}% | Proj: ${((projectRev/totalRevenue)*100).toFixed(0)}% | Shop: ${((shopRev/totalRevenue)*100).toFixed(0)}%`
            : "No transaction share metrics.";
        dqlRevenueShare.innerText = shareText;
        dqlInvoiceTypes.innerText = `B2B: ${customerCount} | Projects: ${projectCount} | Counter: ${shopCount}`;

        // 3. Render Product Sales table
        dqlBreakdownBody.innerHTML = '';
        const sortedProducts = Object.values(productSalesMap).sort((a,b) => b.revenue - a.revenue);

        dqlProductsCount.innerText = sortedProducts.length + ' Models';
        
        if (sortedProducts.length > 0) {
            dqlBestsellerText.innerHTML = `<i class="fa-solid fa-trophy" style="color: var(--color-shop);"></i> Bestseller: <strong>${sortedProducts[0].name}</strong>`;
            
            sortedProducts.forEach(prod => {
                const tr = document.createElement('tr');
                const avgPrice = prod.qty > 0 ? (prod.revenue / prod.qty) : 0;
                tr.innerHTML = `
                    <td style="font-weight: 600;">${prod.name}</td>
                    <td style="text-align: center; font-weight: bold; color: var(--text-secondary);">${prod.uom}</td>
                    <td style="text-align: right; font-weight: bold;">${prod.qty}</td>
                    <td style="text-align: right; color: var(--text-secondary);">₹${avgPrice.toFixed(2)}</td>
                    <td style="text-align: right; font-weight: 800; color: var(--text-primary);">₹${prod.revenue.toFixed(2)}</td>
                `;
                dqlBreakdownBody.appendChild(tr);
            });
        } else {
            dqlBestsellerText.innerText = "No top sellers.";
            const emptyTr = document.createElement('tr');
            emptyTr.innerHTML = `<td colspan="5" style="text-align: center; color: var(--text-secondary); padding: 30px;">
                No sales queries matching selected month indices.
            </td>`;
            dqlBreakdownBody.appendChild(emptyTr);
        }

        // 4. Render Dynamic Chart.js
        renderDQLCharts(customerRev, projectRev, shopRev);
    }

    function renderDQLCharts(custVal, projVal, shopVal) {
        if (dqlChartInstance) {
            dqlChartInstance.destroy();
        }

        const ctx = document.getElementById('dql-sales-chart').getContext('2d');
        const themeLabelColor = isDarkTheme ? '#94a3b8' : '#64748b';
        const gridColor = isDarkTheme ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';

        // Doughnut visual chart representing revenue contribution
        dqlChartInstance = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Customer Billing (B2B)', 'Projects Billing', 'Shops Retail Counter'],
                datasets: [{
                    label: 'Revenue Share (₹)',
                    data: [custVal, projVal, shopVal],
                    backgroundColor: [
                        '#6366f1', // Indigo
                        '#10b981', // Emerald
                        '#f59e0b'  // Amber
                    ],
                    borderColor: isDarkTheme ? '#1e293b' : '#ffffff',
                    borderWidth: 2,
                    hoverOffset: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: themeLabelColor,
                            font: { family: 'Inter', size: 12, weight: '500' },
                            padding: 15
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                let label = context.label || '';
                                if (label) label += ': ';
                                if (context.parsed !== null) {
                                    label += new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(context.parsed);
                                }
                                return label;
                            }
                        }
                    }
                }
            }
        });
    }

    // ==========================================================================
    // 7. SECURE SETTINGS MODULE
    // ==========================================================================
    function unlockSettingsPanel() {
        const inputVal = adminPasscodeInput.value;
        const savedCode = TallyDB.getAdminCode();

        if (inputVal === savedCode) {
            adminUnlocked = true;
            settingsGate.style.display = 'none';
            settingsContent.style.display = 'block';
            gateErrorMsg.innerText = '';
            renderCategoryAccordion();
        } else {
            gateErrorMsg.innerText = "Invalid Administrator passcode credentials. Try again.";
            adminPasscodeInput.value = '';
            adminPasscodeInput.focus();
        }
    }

    function lockSettingsPanel() {
        adminUnlocked = false;
        settingsGate.style.display = 'flex';
        settingsContent.style.display = 'none';
        adminPasscodeInput.value = '';
        gateErrorMsg.innerText = '';
    }

    function renderCategoryAccordion() {
        categoryAccordion.innerHTML = '';
        const categories = TallyDB.getCategories();
        const subCats    = TallyDB.getSubCategories();
        const products   = TallyDB.getProducts();
        const catColors  = ['var(--color-customer)', 'var(--color-project)', 'var(--color-shop)'];

        categories.forEach((cat, ci) => {
            const mySubs  = subCats.filter(s => s.categoryId === cat.id);
            const myProds = products.filter(p => p.categoryId === cat.id);

            const catCard = document.createElement('div');
            catCard.className = 'cat-accordion-card';
            catCard.innerHTML = `
                <div class="cat-accordion-header" style="border-left: 4px solid ${catColors[ci % 3]}">
                    <div class="cat-accordion-title">
                        <i class="fa-solid fa-layer-group" style="color:${catColors[ci % 3]}"></i>
                        <span>${cat.name}</span>
                        <small>${mySubs.length} sub-categories &bull; ${myProds.length} products</small>
                    </div>
                    <i class="fa-solid fa-chevron-down cat-accordion-chevron"></i>
                </div>
                <div class="cat-accordion-body">
                    ${mySubs.map(sc => {
                        const scProds = products.filter(p => p.subCategoryId === sc.id);
                        return `
                        <div class="sc-block">
                            <div class="sc-header">
                                <div class="sc-title-area">
                                    <span class="sc-name">${sc.name}</span>
                                    <span class="sc-disc-badges">
                                        <span class="disc-badge cust" title="Customer Disc">C: ${sc.customerDisc}%</span>
                                        <span class="disc-badge proj" title="Project Disc">P: ${sc.projectDisc}%</span>
                                        <span class="disc-badge shop" title="Shop Disc">S: ${sc.shopDisc}%</span>
                                    </span>
                                </div>
                                <button class="sc-edit-disc-btn" data-scid="${sc.id}" title="Edit Discounts">
                                    <i class="fa-solid fa-percent"></i> Edit Discounts
                                </button>
                            </div>
                            <table class="sc-product-table">
                                <thead><tr>
                                    <th>Product Name</th><th>Code</th><th>UOM</th>
                                    <th>MRP</th><th>Basic Price</th><th style="width:80px;">Actions</th>
                                </tr></thead>
                                <tbody>
                                    ${scProds.map(p => `
                                    <tr class="sc-prod-row" data-pid="${p.id}">
                                        <td style="font-weight:600">${p.name}</td>
                                        <td style="color:var(--text-secondary);font-size:11px">${p.catCode || '-'}</td>
                                        <td style="text-align:center;font-weight:700">${p.uom}</td>
                                        <td>₹${p.mrp.toFixed(2)}</td>
                                        <td style="font-weight:600">₹${p.basicPrice.toFixed(2)}</td>
                                        <td style="text-align:center">
                                            <button class="settings-action-icon edit" data-pid="${p.id}" title="Edit"><i class="fa-solid fa-pen-to-square"></i></button>
                                            <button class="settings-action-icon delete" data-pid="${p.id}" title="Delete"><i class="fa-regular fa-trash-can"></i></button>
                                        </td>
                                    </tr>`).join('')}
                                    ${scProds.length === 0 ? `<tr><td colspan="6" style="text-align:center;color:var(--text-secondary);padding:10px;">No products yet</td></tr>` : ''}
                                </tbody>
                            </table>
                        </div>`;
                    }).join('')}
                </div>
            `;

            // Accordion toggle
            catCard.querySelector('.cat-accordion-header').addEventListener('click', () => {
                catCard.classList.toggle('open');
            });
            // Open by default
            catCard.classList.add('open');

            // Edit discount buttons
            catCard.querySelectorAll('.sc-edit-disc-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const sc = subCats.find(s => s.id === btn.dataset.scid);
                    if (sc) openScDiscountModal(sc);
                });
            });

            // Edit/Delete product buttons
            catCard.querySelectorAll('.settings-action-icon.edit').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const p = products.find(pr => pr.id === btn.dataset.pid);
                    if (p) showProductModal(p);
                });
            });
            catCard.querySelectorAll('.settings-action-icon.delete').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const p = products.find(pr => pr.id === btn.dataset.pid);
                    if (p && confirm(`Delete "${p.name}" from the database?`)) {
                        TallyDB.deleteProduct(p.id);
                        renderCategoryAccordion();
                    }
                });
            });

            categoryAccordion.appendChild(catCard);
        });
    }

    function openScDiscountModal(sc) {
        scEditId.value    = sc.id;
        scModalTitle.innerText = `Edit Discounts — ${sc.name}`;
        scModalDesc.innerText  = `Set the default discount percentages for all products under "${sc.name}".`;
        scCustDisc.value  = sc.customerDisc;
        scProjDisc.value  = sc.projectDisc;
        scShopDisc.value  = sc.shopDisc;
        scDiscountModal.classList.add('active');
    }

    function handleScDiscountSubmit(e) {
        e.preventDefault();
        const subCats = TallyDB.getSubCategories();
        const sc = subCats.find(s => s.id === scEditId.value);
        if (!sc) return;
        sc.customerDisc = parseFloat(scCustDisc.value) || 0;
        sc.projectDisc  = parseFloat(scProjDisc.value) || 0;
        sc.shopDisc     = parseFloat(scShopDisc.value) || 0;
        TallyDB.saveSubCategory(sc);
        scDiscountModal.classList.remove('active');
        renderCategoryAccordion();
    }

    // Populate category dropdown in product modal
    function populateCategoryDropdown() {
        const cats = TallyDB.getCategories();
        prodCategorySelect.innerHTML = '<option value="">-- Select Category --</option>';
        cats.forEach(c => {
            const opt = document.createElement('option');
            opt.value = c.id;
            opt.textContent = c.name;
            prodCategorySelect.appendChild(opt);
        });
    }

    function populateSubCatDropdown(catId) {
        const subCats = TallyDB.getSubCategories().filter(s => s.categoryId === catId);
        prodSubCatSelect.innerHTML = '<option value="">-- Select Sub-Category --</option>';
        subCats.forEach(sc => {
            const opt = document.createElement('option');
            opt.value = sc.id;
            opt.textContent = sc.name;
            prodSubCatSelect.appendChild(opt);
        });
    }

    // Product Modal CRUD
    function showProductModal(product = null) {
        populateCategoryDropdown();
        if (product) {
            productModalTitle.innerText = 'Edit Product';
            editProductId.value    = product.id;
            prodNameInput.value    = product.name;
            prodCatcodeInput.value = product.catCode || '';
            prodUomSelect.value    = product.uom;
            prodMrpInput.value     = product.mrp;
            prodBasicInput.value   = product.basicPrice;
            // Resolve sub-category to populate dropdowns
            const rawProds = TallyDB.getRawProducts();
            const raw = rawProds.find(p => p.id === product.id);
            if (raw) {
                const subCats = TallyDB.getSubCategories();
                const sc = subCats.find(s => s.id === raw.subCategoryId);
                if (sc) {
                    prodCategorySelect.value = sc.categoryId;
                    populateSubCatDropdown(sc.categoryId);
                    prodSubCatSelect.value = sc.id;
                }
            }
        } else {
            productModalTitle.innerText = 'Add New Product';
            productModelForm.reset();
            editProductId.value = '';
            prodSubCatSelect.innerHTML = '<option value="">-- Select Category first --</option>';
        }
        productModal.classList.add('active');
    }

    function hideProductModal() {
        productModal.classList.remove('active');
    }

    function handleProductFormSubmit(e) {
        e.preventDefault();
        const subCatId = prodSubCatSelect.value;
        if (!subCatId) { alert('Please select a Sub-Category.'); return; }

        const mrp   = parseFloat(prodMrpInput.value)   || 0;
        const basic = parseFloat(prodBasicInput.value) || 0;
        if (basic > mrp) { alert('Basic price cannot exceed MRP.'); return; }

        const productData = {
            subCategoryId: subCatId,
            name:          prodNameInput.value.trim(),
            catCode:       (prodCatcodeInput.value || '').trim().toUpperCase(),
            uom:           prodUomSelect.value,
            mrp:           mrp,
            basicPrice:    basic
        };
        if (editProductId.value) productData.id = editProductId.value;

        TallyDB.saveProduct(productData);
        hideProductModal();
        renderCategoryAccordion();
        setupCATPanel();
    }

    // Change passcode settings
    function changeAdminPasscode() {
        const code1 = newPasscodeInput.value.trim();
        const code2 = confirmPasscodeInput.value.trim();

        if (!code1) {
            showLabelMessage(passcodeChangeMsg, "Passcode cannot be blank.", false);
            return;
        }
        if (code1 !== code2) {
            showLabelMessage(passcodeChangeMsg, "Security passcodes do not match.", false);
            return;
        }

        TallyDB.setAdminCode(code1);
        showLabelMessage(passcodeChangeMsg, "Admin passcode updated successfully!", true);
        newPasscodeInput.value = '';
        confirmPasscodeInput.value = '';
    }

    // Reset database system
    function hardResetSystemDatabase() {
        if (confirm("CRITICAL WARNING: This will permanently delete all custom product models and historical invoice logs. Do you want to continue?")) {
            TallyDB.resetDatabase();
            showLabelMessage(dbResetMsg, "System reset complete. Default configurations seeded.", true);
            
            // Relock settings
            setTimeout(() => {
                lockSettingsPanel();
                updateDashboardMetrics();
            }, 1000);
        }
    }

    // Label messages helpers
    function showLabelMessage(labelEl, message, isSuccess) {
        labelEl.innerText = message;
        labelEl.style.color = isSuccess ? 'var(--color-success)' : 'var(--color-danger)';
        setTimeout(() => {
            labelEl.innerText = '';
        }, 3000);
    }

    // ==========================================================================
    // 8. DASHBOARD QUICK METRICS CALCULATOR
    // ==========================================================================
    function updateDashboardMetrics() {
        const invoices = TallyDB.getInvoices();
        const products = TallyDB.getProducts();

        // Calculate active month May 2026 total revenue
        const currentYear = 2026;
        const currentMonthIndex = 4; // May (0-indexed)

        const activeMonthInvoices = invoices.filter(inv => {
            const d = new Date(inv.date);
            return d.getFullYear() === currentYear && d.getMonth() === currentMonthIndex;
        });

        const activeSalesVal = activeMonthInvoices.reduce((sum, inv) => sum + inv.subTotal, 0);

        statMonthlySales.innerText = '₹' + activeSalesVal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        statQuotationsCount.innerText = invoices.length + ' Invoices';
        statModelsCount.innerText = products.length + ' Active';
    }


    // Run Immediately
    init();

});
