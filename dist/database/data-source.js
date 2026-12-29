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
exports.AppDataSource = exports.ALL_ENTITIES = void 0;
require("reflect-metadata");
const typeorm_1 = require("typeorm");
const dotenv = __importStar(require("dotenv"));
const path = __importStar(require("path"));
const entities_1 = require("./entities");
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
exports.ALL_ENTITIES = [
    entities_1.Permission,
    entities_1.Role,
    entities_1.User,
    entities_1.Customer,
    entities_1.Supplier,
    entities_1.Category,
    entities_1.Product,
    entities_1.ProductVariant,
    entities_1.Location,
    entities_1.StockBalance,
    entities_1.StockMovement,
    entities_1.Purchase,
    entities_1.PurchaseItem,
    entities_1.GoodsReceipt,
    entities_1.ReceiptItem,
    entities_1.Sale,
    entities_1.SaleItem,
    entities_1.ReturnRecord,
    entities_1.ReturnItem,
    entities_1.Account,
    entities_1.Payment,
    entities_1.ExpenseCategory,
    entities_1.Expense,
    entities_1.AccountTransaction,
    entities_1.Notification,
    entities_1.AuditLog,
    entities_1.BusinessSetting,
];
exports.AppDataSource = new typeorm_1.DataSource({
    type: 'postgres',
    host: process.env.DATABASE_HOST || 'localhost',
    port: parseInt(process.env.DATABASE_PORT || '5432', 10),
    username: process.env.DATABASE_USER || 'postgres',
    password: process.env.DATABASE_PASSWORD || 'postgres',
    database: process.env.DATABASE_NAME || 'kidfit',
    ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
    entities: exports.ALL_ENTITIES,
    migrations: [path.join(__dirname, 'migrations/*{.ts,.js}')],
    synchronize: false,
    logging: process.env.NODE_ENV === 'development' && process.env.DB_LOGGING === 'true',
});
//# sourceMappingURL=data-source.js.map