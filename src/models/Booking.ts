import { DataTypes, Model } from "sequelize";
import sequelize from "../lib/sequelize";

class Booking extends Model {
    public id!: string;
    public userId!: string;
    public bungalowId!: string;
    public checkInDate!: Date;
    public checkOutDate!: Date;
    public status!: string;
    public isUrgent!: boolean;
    public urgentReason!: string | null;
    public isOfficial!: boolean;
    public overrideReason!: string | null;
    public checkedInAt!: Date | null;
    public checkedOutAt!: Date | null;
    public isNoShow!: boolean;
    public noShowMarkedAt!: Date | null;
    public cancelledAt!: Date | null;
    public cancellationReason!: string | null;
    public cancelledBy!: string | null;
    public refundStatus!: string | null;
    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

Booking.init(
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        userId: {
            type: DataTypes.UUID,
            allowNull: false,
        },
        bungalowId: {
            type: DataTypes.UUID,
            allowNull: false,
        },
        checkInDate: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        checkOutDate: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        status: {
            type: DataTypes.STRING,
            defaultValue: "PENDING_ACCOUNTANT",
        },
        isUrgent: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
        },
        urgentReason: DataTypes.TEXT,
        isOfficial: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
        },
        overrideReason: DataTypes.TEXT,
        checkedInAt: DataTypes.DATE,
        checkedOutAt: DataTypes.DATE,
        isNoShow: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
        },
        noShowMarkedAt: DataTypes.DATE,
        cancelledAt: DataTypes.DATE,
        cancellationReason: DataTypes.TEXT,
        cancelledBy: DataTypes.STRING,
        refundStatus: DataTypes.STRING,
    },
    {
        sequelize,
        modelName: "Booking",
    }
);

export default Booking;
