"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const bcrypt = __importStar(require("bcryptjs"));
const data_source_1 = require("./data-source");
const entities_1 = require("./entities");
const enums_1 = require("../common/enums");
const helpers_1 = require("../common/helpers");
async function seed() {
    if (process.env.NODE_ENV === 'production') {
        throw new Error('Refusing to run dev seed script in production!');
    }
    await data_source_1.AppDataSource.initialize();
    await data_source_1.AppDataSource.synchronize(false);
    console.log('Connected to PostgreSQL & synced schema for KidFit dev seeding...');
    const permRepo = data_source_1.AppDataSource.getRepository(entities_1.Permission);
    const roleRepo = data_source_1.AppDataSource.getRepository(entities_1.Role);
    const userRepo = data_source_1.AppDataSource.getRepository(entities_1.User);
    const permMap = new Map();
    for (const key of helpers_1.ALL_PERMISSIONS) {
        let p = await permRepo.findOne({ where: { key } });
        if (!p) {
            const [mod] = key.split(':');
            p = await permRepo.save(permRepo.create({
                key,
                module: mod,
                description: `Allows ${key.replace(':', ' ')}`,
            }));
        }
        permMap.set(key, p);
    }
    const roleMatrix = {
        [enums_1.RoleName.OWNER]: [...helpers_1.ALL_PERMISSIONS],
        [enums_1.RoleName.MANAGER]: helpers_1.ALL_PERMISSIONS.filter((k) => !['roles:manage', 'settings:write'].includes(k)),
        [enums_1.RoleName.SALES_STAFF]: [
            'dashboard:view',
            'customers:read',
            'customers:write',
            'products:read',
            'inventory:read',
            'sales:read',
            'sales:write',
            'sales:confirm',
            'returns:read',
            'returns:write',
            'payments:read',
            'payments:write',
            'notifications:read',
        ],
        [enums_1.RoleName.INVENTORY_STAFF]: [
            'dashboard:view',
            'products:read',
            'products:write',
            'purchases:read',
            'purchases:receive',
            'inventory:read',
            'inventory:adjust',
            'notifications:read',
        ],
        [enums_1.RoleName.ACCOUNTANT]: [
            'dashboard:view',
            'customers:read',
            'suppliers:read',
            'sales:read',
            'purchases:read',
            'accounts:read',
            'accounts:write',
            'payments:read',
            'payments:write',
            'expenses:read',
            'expenses:write',
            'reports:read',
            'notifications:read',
        ],
        [enums_1.RoleName.READ_ONLY]: [
            'dashboard:view',
            'customers:read',
            'suppliers:read',
            'products:read',
            'inventory:read',
            'sales:read',
            'purchases:read',
            'reports:read',
            'notifications:read',
        ],
    };
    const roles = new Map();
    for (const [roleName, perms] of Object.entries(roleMatrix)) {
        let role = await roleRepo.findOne({
            where: { name: roleName },
            relations: ['permissions'],
        });
        if (!role) {
            role = roleRepo.create({
                name: roleName,
                description: `${roleName.replace('_', ' ')} system role`,
                isSystem: true,
                permissions: perms.map((k) => permMap.get(k)).filter(Boolean),
            });
            role = await roleRepo.save(role);
        }
        roles.set(roleName, role);
    }
    const devPassword = process.env.SEED_ADMIN_PASSWORD || 'KidFit@2026';
    const passwordHash = await bcrypt.hash(devPassword, 10);
    let admin = await userRepo.findOne({ where: { email: 'admin@kidfit.in' } });
    if (!admin) {
        admin = await userRepo.save(userRepo.create({
            name: 'Arshad Khan',
            email: 'admin@kidfit.in',
            phone: '+91 98765 43210',
            passwordHash,
            roleId: roles.get(enums_1.RoleName.OWNER).id,
            status: enums_1.EntityStatus.ACTIVE,
        }));
    }
    const staffSeeds = [
        {
            name: 'Priya Nair',
            email: 'manager@kidfit.in',
            role: enums_1.RoleName.MANAGER,
            phone: '+91 98765 43211',
        },
        {
            name: 'Rohan Verma',
            email: 'sales@kidfit.in',
            role: enums_1.RoleName.SALES_STAFF,
            phone: '+91 98765 43212',
        },
        {
            name: 'Meera Joshi',
            email: 'accounts@kidfit.in',
            role: enums_1.RoleName.ACCOUNTANT,
            phone: '+91 98765 43213',
        },
    ];
    for (const s of staffSeeds) {
        const exists = await userRepo.findOne({ where: { email: s.email } });
        if (!exists) {
            await userRepo.save(userRepo.create({
                name: s.name,
                email: s.email,
                phone: s.phone,
                passwordHash,
                roleId: roles.get(s.role).id,
                status: enums_1.EntityStatus.ACTIVE,
            }));
        }
    }
    const setRepo = data_source_1.AppDataSource.getRepository(entities_1.BusinessSetting);
    if (!(await setRepo.findOne({ where: { key: 'default' } }))) {
        await setRepo.save(setRepo.create({
            key: 'default',
            businessName: 'KidFit',
            tagline: 'Little Legend Looks — Stylish, Comfortable, Made for Kids.',
            phone: '+91 98765 43210',
            email: 'info@kidfit.in',
            address: '42 MG Road, Indiranagar, Bengaluru 560038',
            gstin: '29AABCK1234F1Z5',
            currency: 'INR',
            timezone: 'Asia/Kolkata',
            dateFormat: 'DD-MM-YYYY',
            invoicePrefix: 'INV',
            purchasePrefix: 'PO',
            defaultTaxRate: '12.00',
        }));
    }
    const locRepo = data_source_1.AppDataSource.getRepository(entities_1.Location);
    let mainLoc = await locRepo.findOne({ where: { code: 'MAIN' } });
    if (!mainLoc) {
        mainLoc = await locRepo.save(locRepo.create({
            code: 'MAIN',
            name: 'Main Store & Warehouse',
            address: '42 MG Road, Indiranagar, Bengaluru',
            isDefault: true,
        }));
    }
    const accRepo = data_source_1.AppDataSource.getRepository(entities_1.Account);
    let cashAcc = await accRepo.findOne({ where: { name: 'Cash Drawer' } });
    if (!cashAcc) {
        cashAcc = await accRepo.save(accRepo.create({
            name: 'Cash Drawer',
            type: enums_1.AccountType.CASH,
            balance: '48500.00',
        }));
    }
    let bankAcc = await accRepo.findOne({ where: { name: 'HDFC Business Bank' } });
    if (!bankAcc) {
        bankAcc = await accRepo.save(accRepo.create({
            name: 'HDFC Business Bank',
            type: enums_1.AccountType.BANK,
            bankName: 'HDFC Bank',
            accountNumber: 'XXXX-8842',
            balance: '245000.00',
        }));
    }
    const expCatRepo = data_source_1.AppDataSource.getRepository(entities_1.ExpenseCategory);
    const expCats = ['Store Rent', 'Staff Salaries', 'Utilities & Internet', 'Packaging & Shipping', 'Marketing'];
    const savedExpCats = [];
    for (const name of expCats) {
        let c = await expCatRepo.findOne({ where: { name } });
        if (!c)
            c = await expCatRepo.save(expCatRepo.create({ name }));
        savedExpCats.push(c);
    }
    const catRepo = data_source_1.AppDataSource.getRepository(entities_1.Category);
    const catNames = ['Boys Wear', 'Girls Wear', 'Baby Wear', 'School Uniform', 'Winter Wear'];
    const catMap = new Map();
    for (const name of catNames) {
        let c = await catRepo.findOne({ where: { name } });
        if (!c) {
            c = await catRepo.save(catRepo.create({
                name,
                slug: name.toLowerCase().replace(/\s+/g, '-'),
                description: `${name} apparel collection`,
            }));
        }
        catMap.set(name, c);
    }
    const prodRepo = data_source_1.AppDataSource.getRepository(entities_1.Product);
    const varRepo = data_source_1.AppDataSource.getRepository(entities_1.ProductVariant);
    const balRepo = data_source_1.AppDataSource.getRepository(entities_1.StockBalance);
    const movRepo = data_source_1.AppDataSource.getRepository(entities_1.StockMovement);
    const productSeeds = [
        {
            name: 'Kids Cotton T-Shirt',
            category: 'Boys Wear',
            material: '100% Organic Cotton',
            season: 'All Season',
            variants: [
                { sku: 'KF-TSH-4Y-GRN', size: '4Y', colour: 'Forest Green', cost: 240, price: 499, mrp: 699, qty: 42, reorder: 10 },
                { sku: 'KF-TSH-6Y-GRN', size: '6Y', colour: 'Forest Green', cost: 250, price: 499, mrp: 699, qty: 6, reorder: 10 },
                { sku: 'KF-TSH-8Y-NVY', size: '8Y', colour: 'Navy Blue', cost: 260, price: 549, mrp: 749, qty: 28, reorder: 8 },
            ],
        },
        {
            name: 'Girls Floral Summer Dress',
            category: 'Girls Wear',
            material: 'Cotton Poplin',
            season: 'Summer',
            variants: [
                { sku: 'KF-DRS-4Y-BRG', size: '4Y', colour: 'Burgundy', cost: 420, price: 899, mrp: 1199, qty: 18, reorder: 6 },
                { sku: 'KF-DRS-6Y-PNK', size: '6Y', colour: 'Blush Pink', cost: 440, price: 949, mrp: 1299, qty: 4, reorder: 8 },
            ],
        },
        {
            name: 'Quilted Winter Jacket',
            category: 'Winter Wear',
            material: 'Poly Fleece',
            season: 'Winter',
            variants: [
                { sku: 'KF-JKT-6Y-MUS', size: '6Y', colour: 'Mustard', cost: 680, price: 1399, mrp: 1899, qty: 14, reorder: 5 },
                { sku: 'KF-JKT-8Y-OLI', size: '8Y', colour: 'Olive', cost: 720, price: 1499, mrp: 1999, qty: 0, reorder: 5 },
            ],
        },
        {
            name: 'School Uniform Polo Set',
            category: 'School Uniform',
            material: 'Cotton Blend',
            season: 'All Season',
            variants: [
                { sku: 'KF-UNI-6Y-WHT', size: '6Y', colour: 'White/Navy', cost: 350, price: 699, mrp: 899, qty: 55, reorder: 15 },
                { sku: 'KF-UNI-10Y-WHT', size: '10Y', colour: 'White/Navy', cost: 380, price: 749, mrp: 949, qty: 32, reorder: 12 },
            ],
        },
        {
            name: 'Baby Soft Romper Pack',
            category: 'Baby Wear',
            material: 'Combed Cotton',
            season: 'All Season',
            variants: [
                { sku: 'KF-RMP-06M-IVR', size: '0-6M', colour: 'Warm Ivory', cost: 290, price: 599, mrp: 799, qty: 24, reorder: 8 },
                { sku: 'KF-RMP-12M-LME', size: '6-12M', colour: 'Soft Lime', cost: 300, price: 629, mrp: 849, qty: 5, reorder: 8 },
            ],
        },
    ];
    const allVariants = [];
    for (const ps of productSeeds) {
        let prod = await prodRepo.findOne({ where: { name: ps.name } });
        if (!prod) {
            prod = await prodRepo.save(prodRepo.create({
                name: ps.name,
                categoryId: catMap.get(ps.category).id,
                brand: 'KidFit',
                material: ps.material,
                season: ps.season,
                taxRate: '12.00',
                status: enums_1.EntityStatus.ACTIVE,
            }));
            for (const vs of ps.variants) {
                const variant = await varRepo.save(varRepo.create({
                    productId: prod.id,
                    sku: vs.sku,
                    barcode: `890${Math.floor(100000000 + Math.random() * 899999999)}`,
                    size: vs.size,
                    colour: vs.colour,
                    costPrice: vs.cost.toFixed(2),
                    sellingPrice: vs.price.toFixed(2),
                    mrp: vs.mrp.toFixed(2),
                    reorderLevel: vs.reorder,
                }));
                allVariants.push(variant);
                await balRepo.save(balRepo.create({
                    variantId: variant.id,
                    locationId: mainLoc.id,
                    quantityOnHand: vs.qty,
                    quantityDamaged: 0,
                }));
                if (vs.qty > 0) {
                    await movRepo.save(movRepo.create({
                        variantId: variant.id,
                        locationId: mainLoc.id,
                        type: enums_1.StockMovementType.ADJUSTMENT,
                        quantityDelta: vs.qty,
                        balanceAfter: vs.qty,
                        referenceType: 'OPENING_BALANCE',
                        reason: 'Initial development seed stock',
                        actorId: admin.id,
                    }));
                }
            }
        }
        else {
            const existingVars = await varRepo.find({ where: { productId: prod.id } });
            allVariants.push(...existingVars);
        }
    }
    const custRepo = data_source_1.AppDataSource.getRepository(entities_1.Customer);
    const custSeeds = [
        { code: 'CUST-0001', name: 'Aarav Sharma', phone: '+91 98765 11001', email: 'aarav.demo@example.com', pref: '4Y-6Y' },
        { code: 'CUST-0002', name: 'Diya Patel', phone: '+91 98765 11002', email: 'diya.demo@example.com', pref: '6Y' },
        { code: 'CUST-0003', name: 'Ishaan Singh', phone: '+91 98765 11003', email: 'ishaan.demo@example.com', pref: '8Y' },
        { code: 'CUST-0004', name: 'Sara Khan', phone: '+91 98765 11004', email: 'sara.demo@example.com', pref: '0-12M' },
        { code: 'CUST-0005', name: 'Reyansh Mehta', phone: '+91 98765 11005', email: 'reyansh.demo@example.com', pref: '10Y' },
    ];
    const customers = [];
    for (const cs of custSeeds) {
        let c = await custRepo.findOne({ where: { code: cs.code } });
        if (!c) {
            c = await custRepo.save(custRepo.create({
                code: cs.code,
                name: cs.name,
                phone: cs.phone,
                email: cs.email,
                childSizePreference: cs.pref,
                billingAddress: 'Bengaluru, Karnataka',
            }));
        }
        customers.push(c);
    }
    const supRepo = data_source_1.AppDataSource.getRepository(entities_1.Supplier);
    const supSeeds = [
        { code: 'SUP-0001', name: 'ABC Textiles Pvt Ltd', contact: 'Vikram Rao', phone: '+91 90000 22001', email: 'orders@abctextiles.example.com', terms: 'Net 30' },
        { code: 'SUP-0002', name: 'Kids Fashion Co.', contact: 'Neha Kapoor', phone: '+91 90000 22002', email: 'supply@kidsfashion.example.com', terms: 'Net 15' },
        { code: 'SUP-0003', name: 'Bright Looms Tiruppur', contact: 'Suresh Babu', phone: '+91 90000 22003', email: 'sales@brightlooms.example.com', terms: '50% Advance' },
    ];
    const suppliers = [];
    for (const ss of supSeeds) {
        let s = await supRepo.findOne({ where: { code: ss.code } });
        if (!s) {
            s = await supRepo.save(supRepo.create({
                code: ss.code,
                businessName: ss.name,
                contactPerson: ss.contact,
                phone: ss.phone,
                email: ss.email,
                paymentTerms: ss.terms,
            }));
        }
        suppliers.push(s);
    }
    const saleRepo = data_source_1.AppDataSource.getRepository(entities_1.Sale);
    if ((await saleRepo.count()) === 0 && allVariants.length >= 4) {
        const today = new Date();
        const saleSamples = [
            { inv: 'INV-SEED-0001', cust: customers[0], daysAgo: 6, status: enums_1.SaleStatus.DELIVERED, payStatus: enums_1.PaymentStatus.PAID, vIdx: 0, qty: 4 },
            { inv: 'INV-SEED-0002', cust: customers[1], daysAgo: 4, status: enums_1.SaleStatus.DELIVERED, payStatus: enums_1.PaymentStatus.PAID, vIdx: 3, qty: 2 },
            { inv: 'INV-SEED-0003', cust: customers[2], daysAgo: 2, status: enums_1.SaleStatus.SHIPPED, payStatus: enums_1.PaymentStatus.PARTIAL, vIdx: 5, qty: 2 },
            { inv: 'INV-SEED-0004', cust: customers[3], daysAgo: 1, status: enums_1.SaleStatus.PROCESSING, payStatus: enums_1.PaymentStatus.PAID, vIdx: 7, qty: 5 },
            { inv: 'INV-SEED-0005', cust: customers[4], daysAgo: 0, status: enums_1.SaleStatus.CONFIRMED, payStatus: enums_1.PaymentStatus.UNPAID, vIdx: 2, qty: 3 },
        ];
        for (const ss of saleSamples) {
            const d = new Date(today);
            d.setDate(today.getDate() - ss.daysAgo);
            const dateStr = d.toISOString().slice(0, 10);
            const v = allVariants[ss.vIdx];
            const base = parseFloat(v.sellingPrice) * ss.qty;
            const tax = Math.round(base * 0.12 * 100) / 100;
            const total = Math.round(base + tax);
            const paid = ss.payStatus === enums_1.PaymentStatus.PAID
                ? total
                : ss.payStatus === enums_1.PaymentStatus.PARTIAL
                    ? Math.round(total * 0.5)
                    : 0;
            await saleRepo.save(saleRepo.create({
                invoiceNumber: ss.inv,
                customerId: ss.cust.id,
                customerNameSnapshot: ss.cust.name,
                locationId: mainLoc.id,
                saleDate: dateStr,
                status: ss.status,
                paymentStatus: ss.payStatus,
                stockDeducted: true,
                subtotal: base.toFixed(2),
                taxAmount: tax.toFixed(2),
                totalAmount: total.toFixed(2),
                paidAmount: paid.toFixed(2),
                createdById: admin.id,
                items: [
                    data_source_1.AppDataSource.getRepository(entities_1.SaleItem).create({
                        variantId: v.id,
                        productNameSnapshot: v.sku,
                        skuSnapshot: v.sku,
                        quantity: ss.qty,
                        unitPrice: v.sellingPrice,
                        unitCostSnapshot: v.costPrice,
                        taxRate: '12.00',
                        lineTotal: (base + tax).toFixed(2),
                    }),
                ],
            }));
        }
    }
    const poRepo = data_source_1.AppDataSource.getRepository(entities_1.Purchase);
    if ((await poRepo.count()) === 0 && allVariants.length >= 2) {
        const v = allVariants[1];
        const subtotal = parseFloat(v.costPrice) * 30;
        const tax = Math.round(subtotal * 0.12 * 100) / 100;
        const total = subtotal + tax;
        await poRepo.save(poRepo.create({
            poNumber: 'PO-SEED-0001',
            supplierId: suppliers[0].id,
            locationId: mainLoc.id,
            orderDate: new Date().toISOString().slice(0, 10),
            status: enums_1.PurchaseStatus.PARTIALLY_RECEIVED,
            paymentStatus: enums_1.PaymentStatus.PARTIAL,
            subtotal: subtotal.toFixed(2),
            taxAmount: tax.toFixed(2),
            totalAmount: total.toFixed(2),
            paidAmount: (total * 0.5).toFixed(2),
            createdById: admin.id,
            items: [
                data_source_1.AppDataSource.getRepository(entities_1.PurchaseItem).create({
                    variantId: v.id,
                    orderedQty: 30,
                    receivedQty: 15,
                    unitCost: v.costPrice,
                    taxRate: '12.00',
                    lineTotal: total.toFixed(2),
                }),
            ],
        }));
    }
    const expRepo = data_source_1.AppDataSource.getRepository(entities_1.Expense);
    const txRepo = data_source_1.AppDataSource.getRepository(entities_1.AccountTransaction);
    if ((await expRepo.count()) === 0) {
        const exp1 = await expRepo.save(expRepo.create({
            expenseNumber: 'EXP-SEED-0001',
            categoryId: savedExpCats[0].id,
            accountId: bankAcc.id,
            amount: '35000.00',
            expenseDate: new Date().toISOString().slice(0, 10),
            payee: 'Indiranagar Plaza',
            notes: 'Monthly store rent (dev seed)',
            createdById: admin.id,
        }));
        await txRepo.save(txRepo.create({
            accountId: bankAcc.id,
            type: enums_1.TransactionType.EXPENSE,
            amount: '-35000.00',
            balanceAfter: '245000.00',
            sourceType: 'EXPENSE',
            sourceId: exp1.id,
            description: 'Monthly store rent (dev seed)',
            actorId: admin.id,
        }));
    }
    const notifRepo = data_source_1.AppDataSource.getRepository(entities_1.Notification);
    if ((await notifRepo.count()) === 0) {
        await notifRepo.save([
            notifRepo.create({
                title: 'Low Stock Alert',
                message: 'Kids Cotton T-Shirt (KF-TSH-6Y-GRN) has only 6 units left.',
                type: 'LOW_STOCK',
                link: '/inventory',
            }),
            notifRepo.create({
                title: 'Out of Stock',
                message: 'Quilted Winter Jacket (KF-JKT-8Y-OLI) is out of stock.',
                type: 'LOW_STOCK',
                link: '/inventory',
            }),
            notifRepo.create({
                title: 'Welcome to KidFit',
                message: 'Development database seeded successfully with fictional sample records.',
                type: 'INFO',
                link: '/',
            }),
        ]);
    }
    await data_source_1.AppDataSource.getRepository(entities_1.AuditLog).save(data_source_1.AppDataSource.getRepository(entities_1.AuditLog).create({
        actorId: admin.id,
        actorName: admin.name,
        action: 'SEED_DATABASE',
        entity: 'System',
        metadata: { note: 'Development seed completed' },
    }));
    console.log('Seed completed! Dev login credentials:');
    console.log('  Owner:      admin@kidfit.in / ' + devPassword);
    console.log('  Manager:    manager@kidfit.in / ' + devPassword);
    console.log('  Sales:      sales@kidfit.in / ' + devPassword);
    console.log('  Accountant: accounts@kidfit.in / ' + devPassword);
    await data_source_1.AppDataSource.destroy();
}
seed().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
});
//# sourceMappingURL=seed.js.map