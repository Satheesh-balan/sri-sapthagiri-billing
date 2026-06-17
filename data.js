/**
 * data.js - Database and Storage Service (v2 - Hierarchical)
 * 3-Level: Categories -> Sub-Categories (with discounts) -> Products
 */
(function (window) {
    const SK_CATEGORIES    = 'tally_categories';
    const SK_SUBCATEGORIES = 'tally_subcategories';
    const SK_PRODUCTS      = 'tally_products_v2';
    const SK_INVOICES      = 'tally_invoices';
    const SK_ADMIN_CODE    = 'tally_admin_code';
    const SK_INITIALIZED   = 'tally_system_v2_initialized';

    // -----------------------------------------------------------------------
    // DEFAULT SEED DATA
    // -----------------------------------------------------------------------
    const defaultCategories = [
        { id: 'cat1', name: 'Pipes',    icon: 'fa-pipe-section' },
        { id: 'cat2', name: 'Fittings', icon: 'fa-puzzle-piece' },
        { id: 'cat3', name: 'Motors',   icon: 'fa-gear' }
    ];

    const defaultSubCategories = [
        // Pipes
        { id: 'sc1',  categoryId: 'cat1', name: 'SWR Pipe',    customerDisc: 12, projectDisc: 20, shopDisc: 8 },
        { id: 'sc2',  categoryId: 'cat1', name: 'GI Pipe',     customerDisc: 10, projectDisc: 18, shopDisc: 7 },
        { id: 'sc3',  categoryId: 'cat1', name: 'PVC Pipe',    customerDisc: 15, projectDisc: 22, shopDisc: 10 },
        { id: 'sc4',  categoryId: 'cat1', name: 'CPVC Pipe',   customerDisc: 12, projectDisc: 20, shopDisc: 8 },
        { id: 'sc5',  categoryId: 'cat1', name: 'HDPE Pipe',   customerDisc: 10, projectDisc: 18, shopDisc: 7 },
        // Fittings
        { id: 'sc6',  categoryId: 'cat2', name: 'PVC Fittings',  customerDisc: 10, projectDisc: 18, shopDisc: 6 },
        { id: 'sc7',  categoryId: 'cat2', name: 'GI Fittings',   customerDisc: 8,  projectDisc: 15, shopDisc: 5 },
        { id: 'sc8',  categoryId: 'cat2', name: 'CPVC Fittings', customerDisc: 12, projectDisc: 20, shopDisc: 8 },
        { id: 'sc9',  categoryId: 'cat2', name: 'Valves',        customerDisc: 8,  projectDisc: 14, shopDisc: 5 },
        { id: 'sc10', categoryId: 'cat2', name: 'SWR Fittings',  customerDisc: 10, projectDisc: 18, shopDisc: 6 },
        // Motors
        { id: 'sc11', categoryId: 'cat3', name: '1.0 HP Motor',  customerDisc: 10, projectDisc: 16, shopDisc: 7 },
        { id: 'sc12', categoryId: 'cat3', name: '1.5 HP Motor',  customerDisc: 10, projectDisc: 16, shopDisc: 7 },
        { id: 'sc13', categoryId: 'cat3', name: '2.0 HP Motor',  customerDisc: 10, projectDisc: 16, shopDisc: 7 },
        { id: 'sc14', categoryId: 'cat3', name: '3.0 HP Motor',  customerDisc: 8,  projectDisc: 14, shopDisc: 6 },
        { id: 'sc15', categoryId: 'cat3', name: '5.0 HP Motor',  customerDisc: 8,  projectDisc: 14, shopDisc: 6 }
    ];

    const defaultProducts = [
        // SWR Pipe
        { id: 'p1',  subCategoryId: 'sc1', name: 'SWR Pipe 75mm',   uom: 'LENGTH', mrp: 320,   basicPrice: 240,   catCode: 'SWR 75' },
        { id: 'p2',  subCategoryId: 'sc1', name: 'SWR Pipe 110mm',  uom: 'LENGTH', mrp: 450,   basicPrice: 340,   catCode: 'SWR 110' },
        { id: 'p3',  subCategoryId: 'sc1', name: 'SWR Pipe 160mm',  uom: 'LENGTH', mrp: 680,   basicPrice: 510,   catCode: 'SWR 160' },
        // GI Pipe
        { id: 'p4',  subCategoryId: 'sc2', name: 'GI Pipe 15mm (1/2")', uom: 'METER', mrp: 85,  basicPrice: 65,  catCode: 'GI 15' },
        { id: 'p5',  subCategoryId: 'sc2', name: 'GI Pipe 20mm (3/4")', uom: 'METER', mrp: 110, basicPrice: 85,  catCode: 'GI 20' },
        { id: 'p6',  subCategoryId: 'sc2', name: 'GI Pipe 25mm (1")',   uom: 'METER', mrp: 145, basicPrice: 115, catCode: 'GI 25' },
        { id: 'p7',  subCategoryId: 'sc2', name: 'GI Pipe 32mm (1¼")', uom: 'METER', mrp: 185, basicPrice: 145, catCode: 'GI 32' },
        // PVC Pipe
        { id: 'p8',  subCategoryId: 'sc3', name: 'PVC Pipe 20mm',  uom: 'METER', mrp: 22,  basicPrice: 16,  catCode: 'PVC 20' },
        { id: 'p9',  subCategoryId: 'sc3', name: 'PVC Pipe 25mm',  uom: 'METER', mrp: 28,  basicPrice: 20,  catCode: 'PVC 25' },
        { id: 'p10', subCategoryId: 'sc3', name: 'PVC Pipe 32mm',  uom: 'METER', mrp: 38,  basicPrice: 28,  catCode: 'PVC 32' },
        { id: 'p11', subCategoryId: 'sc3', name: 'PVC Pipe 40mm',  uom: 'METER', mrp: 52,  basicPrice: 38,  catCode: 'PVC 40' },
        { id: 'p12', subCategoryId: 'sc3', name: 'PVC Pipe 50mm',  uom: 'METER', mrp: 72,  basicPrice: 54,  catCode: 'PVC 50' },
        // CPVC Pipe
        { id: 'p13', subCategoryId: 'sc4', name: 'CPVC Pipe 15mm', uom: 'METER', mrp: 65,  basicPrice: 48,  catCode: 'CPVC 15' },
        { id: 'p14', subCategoryId: 'sc4', name: 'CPVC Pipe 20mm', uom: 'METER', mrp: 85,  basicPrice: 63,  catCode: 'CPVC 20' },
        { id: 'p15', subCategoryId: 'sc4', name: 'CPVC Pipe 25mm', uom: 'METER', mrp: 115, basicPrice: 88,  catCode: 'CPVC 25' },
        { id: 'p16', subCategoryId: 'sc4', name: 'CPVC Pipe 32mm', uom: 'METER', mrp: 155, basicPrice: 118, catCode: 'CPVC 32' },
        // HDPE Pipe
        { id: 'p17', subCategoryId: 'sc5', name: 'HDPE Pipe 20mm PN6',  uom: 'METER', mrp: 18, basicPrice: 13, catCode: 'HDPE 20' },
        { id: 'p18', subCategoryId: 'sc5', name: 'HDPE Pipe 25mm PN6',  uom: 'METER', mrp: 26, basicPrice: 19, catCode: 'HDPE 25' },
        { id: 'p19', subCategoryId: 'sc5', name: 'HDPE Pipe 32mm PN6',  uom: 'METER', mrp: 38, basicPrice: 28, catCode: 'HDPE 32' },
        // PVC Fittings
        { id: 'p20', subCategoryId: 'sc6', name: 'PVC Elbow 20mm 90°', uom: 'NOS', mrp: 8,   basicPrice: 5,   catCode: 'PVC ELB20' },
        { id: 'p21', subCategoryId: 'sc6', name: 'PVC Elbow 25mm 90°', uom: 'NOS', mrp: 10,  basicPrice: 7,   catCode: 'PVC ELB25' },
        { id: 'p22', subCategoryId: 'sc6', name: 'PVC Tee 20mm',       uom: 'NOS', mrp: 12,  basicPrice: 8,   catCode: 'PVC T20' },
        { id: 'p23', subCategoryId: 'sc6', name: 'PVC Tee 25mm',       uom: 'NOS', mrp: 15,  basicPrice: 10,  catCode: 'PVC T25' },
        { id: 'p24', subCategoryId: 'sc6', name: 'PVC Reducer 25x20mm',uom: 'NOS', mrp: 9,   basicPrice: 6,   catCode: 'PVC R25' },
        // GI Fittings
        { id: 'p25', subCategoryId: 'sc7', name: 'GI Elbow 15mm',  uom: 'NOS', mrp: 35,  basicPrice: 26,  catCode: 'GI ELB15' },
        { id: 'p26', subCategoryId: 'sc7', name: 'GI Elbow 20mm',  uom: 'NOS', mrp: 48,  basicPrice: 36,  catCode: 'GI ELB20' },
        { id: 'p27', subCategoryId: 'sc7', name: 'GI Tee 15mm',    uom: 'NOS', mrp: 42,  basicPrice: 32,  catCode: 'GI T15' },
        { id: 'p28', subCategoryId: 'sc7', name: 'GI Tee 20mm',    uom: 'NOS', mrp: 58,  basicPrice: 44,  catCode: 'GI T20' },
        // CPVC Fittings
        { id: 'p29', subCategoryId: 'sc8', name: 'CPVC Elbow 15mm', uom: 'NOS', mrp: 18, basicPrice: 13, catCode: 'CPVC ELB15' },
        { id: 'p30', subCategoryId: 'sc8', name: 'CPVC Elbow 20mm', uom: 'NOS', mrp: 24, basicPrice: 18, catCode: 'CPVC ELB20' },
        { id: 'p31', subCategoryId: 'sc8', name: 'CPVC Tee 15mm',   uom: 'NOS', mrp: 22, basicPrice: 16, catCode: 'CPVC T15' },
        { id: 'p32', subCategoryId: 'sc8', name: 'CPVC Tee 20mm',   uom: 'NOS', mrp: 28, basicPrice: 21, catCode: 'CPVC T20' },
        // Valves
        { id: 'p33', subCategoryId: 'sc9', name: 'Ball Valve 15mm',  uom: 'NOS', mrp: 95,  basicPrice: 72,  catCode: 'BV 15' },
        { id: 'p34', subCategoryId: 'sc9', name: 'Ball Valve 20mm',  uom: 'NOS', mrp: 125, basicPrice: 95,  catCode: 'BV 20' },
        { id: 'p35', subCategoryId: 'sc9', name: 'Ball Valve 25mm',  uom: 'NOS', mrp: 165, basicPrice: 125, catCode: 'BV 25' },
        { id: 'p36', subCategoryId: 'sc9', name: 'Gate Valve 25mm',  uom: 'NOS', mrp: 185, basicPrice: 140, catCode: 'GV 25' },
        { id: 'p37', subCategoryId: 'sc9', name: 'Gate Valve 32mm',  uom: 'NOS', mrp: 240, basicPrice: 185, catCode: 'GV 32' },
        // SWR Fittings
        { id: 'p38', subCategoryId: 'sc10', name: 'SWR Elbow 75mm 90°',  uom: 'NOS', mrp: 65,  basicPrice: 48, catCode: 'SWR ELB75' },
        { id: 'p39', subCategoryId: 'sc10', name: 'SWR Elbow 110mm 90°', uom: 'NOS', mrp: 95,  basicPrice: 70, catCode: 'SWR ELB110' },
        { id: 'p40', subCategoryId: 'sc10', name: 'SWR Tee 110mm',       uom: 'NOS', mrp: 120, basicPrice: 90, catCode: 'SWR T110' },
        // 1.0 HP Motor
        { id: 'p41', subCategoryId: 'sc11', name: '1.0 HP Motor - Kirloskar',   uom: 'NOS', mrp: 6500,  basicPrice: 5200,  catCode: '1HP KIR' },
        { id: 'p42', subCategoryId: 'sc11', name: '1.0 HP Motor - CRI',         uom: 'NOS', mrp: 5800,  basicPrice: 4600,  catCode: '1HP CRI' },
        { id: 'p43', subCategoryId: 'sc11', name: '1.0 HP Motor - Grundfos',    uom: 'NOS', mrp: 7200,  basicPrice: 5800,  catCode: '1HP GRN' },
        // 1.5 HP Motor
        { id: 'p44', subCategoryId: 'sc12', name: '1.5 HP Motor - Kirloskar',   uom: 'NOS', mrp: 8200,  basicPrice: 6500,  catCode: '1.5HP KIR' },
        { id: 'p45', subCategoryId: 'sc12', name: '1.5 HP Motor - CRI',         uom: 'NOS', mrp: 7500,  basicPrice: 5900,  catCode: '1.5HP CRI' },
        // 2.0 HP Motor
        { id: 'p46', subCategoryId: 'sc13', name: '2.0 HP Motor - Kirloskar',   uom: 'NOS', mrp: 10500, basicPrice: 8400,  catCode: '2HP KIR' },
        { id: 'p47', subCategoryId: 'sc13', name: '2.0 HP Motor - CRI',         uom: 'NOS', mrp: 9800,  basicPrice: 7800,  catCode: '2HP CRI' },
        { id: 'p48', subCategoryId: 'sc13', name: '2.0 HP Motor - Grundfos',    uom: 'NOS', mrp: 11500, basicPrice: 9200,  catCode: '2HP GRN' },
        // 3.0 HP Motor
        { id: 'p49', subCategoryId: 'sc14', name: '3.0 HP Motor - Kirloskar 1Ph', uom: 'NOS', mrp: 14500, basicPrice: 11600, catCode: '3HP KIR1' },
        { id: 'p50', subCategoryId: 'sc14', name: '3.0 HP Motor - Kirloskar 3Ph', uom: 'NOS', mrp: 12800, basicPrice: 10200, catCode: '3HP KIR3' },
        { id: 'p51', subCategoryId: 'sc14', name: '3.0 HP Motor - CRI 3Ph',       uom: 'NOS', mrp: 11500, basicPrice: 9100,  catCode: '3HP CRI3' },
        // 5.0 HP Motor
        { id: 'p52', subCategoryId: 'sc15', name: '5.0 HP Motor - Kirloskar 3Ph', uom: 'NOS', mrp: 21000, basicPrice: 16800, catCode: '5HP KIR3' },
        { id: 'p53', subCategoryId: 'sc15', name: '5.0 HP Motor - CRI 3Ph',       uom: 'NOS', mrp: 19500, basicPrice: 15500, catCode: '5HP CRI3' }
    ];

    const customerNames = [
        'Apex Constructions', 'Mehta Electricals', 'Karan Pipes & Fittings',
        'Southern Builders Ltd', 'Sudarshan Motor Works', 'Ramesh Kumar (Counter Sale)',
        'Ganga Irrigation Systems', 'Vertex Infra Projects', 'Elite Industrial Supplies'
    ];
    const paymentTerms = ['Net 30 Days', 'Net 15 Days', 'Immediate Cash', '50% Advance', 'UPI Payment'];
    const validities   = ['15 Days', '30 Days', '45 Days', '7 Days'];

    // -----------------------------------------------------------------------
    // INIT
    // -----------------------------------------------------------------------
    function initDatabase() {
        if (!localStorage.getItem(SK_INITIALIZED)) {
            localStorage.setItem(SK_ADMIN_CODE,    'admin123');
            localStorage.setItem(SK_CATEGORIES,    JSON.stringify(defaultCategories));
            localStorage.setItem(SK_SUBCATEGORIES, JSON.stringify(defaultSubCategories));
            localStorage.setItem(SK_PRODUCTS,      JSON.stringify(defaultProducts));
            localStorage.setItem(SK_INVOICES,      JSON.stringify(generateHistoricalInvoices()));
            localStorage.setItem(SK_INITIALIZED,   'true');
        }
    }

    // -----------------------------------------------------------------------
    // HISTORICAL DATA SEEDING
    // -----------------------------------------------------------------------
    function generateHistoricalInvoices() {
        const invoices = [];
        let counter = 1;
        const subCats = defaultSubCategories;
        const prods = defaultProducts;

        for (let year = 2025; year <= 2026; year++) {
            const mStart = (year === 2025) ? 0 : 0;
            const mEnd   = (year === 2026) ? 4 : 11;
            for (let month = mStart; month <= mEnd; month++) {
                const num = Math.floor(Math.random() * 8) + 8;
                for (let i = 0; i < num; i++) {
                    const type     = ['Customer', 'Projects', 'Shops'][Math.floor(Math.random() * 3)];
                    const customer = customerNames[Math.floor(Math.random() * customerNames.length)];
                    const date     = randomDate(year, month);
                    const items = [];
                    const numItems = Math.floor(Math.random() * 3) + 1;
                    const used = new Set();
                    for (let j = 0; j < numItems; j++) {
                        let prod;
                        do { prod = prods[Math.floor(Math.random() * prods.length)]; }
                        while (used.has(prod.id));
                        used.add(prod.id);
                        const sc  = subCats.find(s => s.id === prod.subCategoryId);
                        const qty = Math.floor(Math.random() * 30) + 5;
                        let disc  = 0;
                        if (sc) {
                            if (type === 'Customer') disc = sc.customerDisc;
                            else if (type === 'Projects') disc = sc.projectDisc;
                            else disc = sc.shopDisc;
                        }
                        const amount = Number((qty * prod.basicPrice * (1 - disc / 100)).toFixed(2));
                        items.push({ slNo: j + 1, id: prod.id, subCategoryId: prod.subCategoryId,
                            name: prod.name, uom: prod.uom, qty, mrp: prod.mrp,
                            basicPrice: prod.basicPrice, discount: disc, splDiscount: 0, amount });
                    }
                    const sub   = Number(items.reduce((s, it) => s + it.amount, 0).toFixed(2));
                    const cgs   = Number((sub * 0.18).toFixed(2));
                    const total = Number((sub + cgs).toFixed(2));
                    invoices.push({
                        id: `INV-${year}-${String(month+1).padStart(2,'0')}-${String(counter++).padStart(3,'0')}`,
                        type, customerName: customer,
                        customerContact: '9' + Math.floor(100000000 + Math.random() * 900000000),
                        customerAddress: 'Industrial Estate Zone ' + (Math.floor(Math.random() * 5) + 1),
                        validity: validities[Math.floor(Math.random() * validities.length)],
                        paymentTerms: paymentTerms[Math.floor(Math.random() * paymentTerms.length)],
                        date: date.toISOString().split('T')[0],
                        items, subTotal: sub, cgs, total
                    });
                }
            }
        }
        return invoices;
    }

    function randomDate(year, month) {
        const days = new Date(year, month + 1, 0).getDate();
        return new Date(year, month, Math.floor(Math.random() * days) + 1);
    }

    // -----------------------------------------------------------------------
    // PUBLIC API
    // -----------------------------------------------------------------------
    const DB = {
        getCategories() {
            initDatabase();
            return JSON.parse(localStorage.getItem(SK_CATEGORIES)) || [];
        },

        getSubCategories() {
            initDatabase();
            return JSON.parse(localStorage.getItem(SK_SUBCATEGORIES)) || [];
        },

        saveSubCategory(sc) {
            initDatabase();
            const list = this.getSubCategories();
            if (sc.id) {
                const idx = list.findIndex(s => s.id === sc.id);
                if (idx !== -1) list[idx] = sc; else list.push(sc);
            } else {
                sc.id = 'sc_' + Date.now();
                list.push(sc);
            }
            localStorage.setItem(SK_SUBCATEGORIES, JSON.stringify(list));
            return sc;
        },

        deleteSubCategory(id) {
            initDatabase();
            const list = this.getSubCategories().filter(s => s.id !== id);
            localStorage.setItem(SK_SUBCATEGORIES, JSON.stringify(list));
            // Also delete associated products
            const prods = this.getRawProducts().filter(p => p.subCategoryId !== id);
            localStorage.setItem(SK_PRODUCTS, JSON.stringify(prods));
        },

        // Raw products (no discount resolution)
        getRawProducts() {
            initDatabase();
            return JSON.parse(localStorage.getItem(SK_PRODUCTS)) || [];
        },

        // Products with discounts resolved from their sub-category (backward-compatible)
        getProducts() {
            initDatabase();
            const prods   = this.getRawProducts();
            const subCats = this.getSubCategories();
            const cats    = this.getCategories();
            return prods.map(p => {
                const sc  = subCats.find(s => s.id === p.subCategoryId) || {};
                const cat = cats.find(c => c.id === sc.categoryId)      || {};
                return {
                    ...p,
                    customerDisc:    sc.customerDisc    || 0,
                    projectDisc:     sc.projectDisc     || 0,
                    shopDisc:        sc.shopDisc        || 0,
                    subCategoryName: sc.name            || '',
                    categoryId:      sc.categoryId      || '',
                    categoryName:    cat.name           || ''
                };
            });
        },

        saveProduct(product) {
            initDatabase();
            const prods = this.getRawProducts();
            if (product.id) {
                const idx = prods.findIndex(p => p.id === product.id);
                if (idx !== -1) prods[idx] = product; else prods.push(product);
            } else {
                product.id = 'prod_' + Date.now();
                prods.push(product);
            }
            localStorage.setItem(SK_PRODUCTS, JSON.stringify(prods));
            return product;
        },

        deleteProduct(id) {
            initDatabase();
            const prods = this.getRawProducts().filter(p => p.id !== id);
            localStorage.setItem(SK_PRODUCTS, JSON.stringify(prods));
        },

        getInvoices() {
            initDatabase();
            return JSON.parse(localStorage.getItem(SK_INVOICES)) || [];
        },

        saveInvoice(invoice) {
            initDatabase();
            const list = this.getInvoices();
            const now  = new Date();
            invoice.id = `INV-${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(list.length+1).padStart(3,'0')}`;
            list.push(invoice);
            localStorage.setItem(SK_INVOICES, JSON.stringify(list));
            return invoice;
        },

        getAdminCode() {
            initDatabase();
            return localStorage.getItem(SK_ADMIN_CODE) || 'admin123';
        },

        setAdminCode(code) {
            localStorage.setItem(SK_ADMIN_CODE, code);
        },

        resetDatabase() {
            [SK_CATEGORIES, SK_SUBCATEGORIES, SK_PRODUCTS, SK_INVOICES, SK_ADMIN_CODE, SK_INITIALIZED]
                .forEach(k => localStorage.removeItem(k));
            initDatabase();
        }
    };

    window.TallyDB = DB;
    initDatabase();
})(window);
