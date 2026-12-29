"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditModule = exports.AuditService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const entities_1 = require("../../database/entities");
let AuditService = class AuditService {
    auditRepo;
    notifRepo;
    constructor(auditRepo, notifRepo) {
        this.auditRepo = auditRepo;
        this.notifRepo = notifRepo;
    }
    async log(params, manager) {
        const repo = manager ? manager.getRepository(entities_1.AuditLog) : this.auditRepo;
        const entry = repo.create({
            actorId: params.actor?.id ?? null,
            actorName: params.actor?.name ?? 'System',
            action: params.action,
            entity: params.entity,
            entityId: params.entityId ?? null,
            metadata: params.metadata ?? null,
        });
        await repo.save(entry);
    }
    async notify(params, manager) {
        const repo = manager
            ? manager.getRepository(entities_1.Notification)
            : this.notifRepo;
        return repo.save(repo.create({
            title: params.title,
            message: params.message,
            type: params.type ?? 'INFO',
            link: params.link ?? null,
            isRead: false,
        }));
    }
};
exports.AuditService = AuditService;
exports.AuditService = AuditService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.AuditLog)),
    __param(1, (0, typeorm_1.InjectRepository)(entities_1.Notification)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], AuditService);
let AuditModule = class AuditModule {
};
exports.AuditModule = AuditModule;
exports.AuditModule = AuditModule = __decorate([
    (0, common_1.Global)(),
    (0, common_1.Module)({
        imports: [typeorm_1.TypeOrmModule.forFeature([entities_1.AuditLog, entities_1.Notification])],
        providers: [AuditService],
        exports: [AuditService],
    })
], AuditModule);
//# sourceMappingURL=audit.module.js.map