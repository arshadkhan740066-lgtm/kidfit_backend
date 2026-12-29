import { EntityStatus, StockMovementType } from '../../common/enums';
import { ProductVariant } from './product.entity';
import { User } from './auth.entity';
export declare class Location {
    id: string;
    code: string;
    name: string;
    address: string | null;
    isDefault: boolean;
    status: EntityStatus;
    createdAt: Date;
    updatedAt: Date;
}
export declare class StockBalance {
    id: string;
    variant: ProductVariant;
    variantId: string;
    location: Location;
    locationId: string;
    quantityOnHand: number;
    quantityDamaged: number;
    updatedAt: Date;
}
export declare class StockMovement {
    id: string;
    variant: ProductVariant;
    variantId: string;
    location: Location;
    locationId: string;
    type: StockMovementType;
    quantityDelta: number;
    balanceAfter: number;
    referenceType: string | null;
    referenceId: string | null;
    reason: string | null;
    actor: User | null;
    actorId: string | null;
    createdAt: Date;
}
