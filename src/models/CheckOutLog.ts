import { DataTypes, Model } from "sequelize";
import sequelize from "../lib/sequelize";

class CheckOutLog extends Model {
    public id!: string;
    public bookingId!: string;
    public caretakerId!: string;
    public actualCheckOutTime!: Date;
    public maintenanceRequired!: boolean;
    public maintenanceNotes!: string | null;
    public notes!: string | null;
    public readonly createdAt!: Date;
}

CheckOutLog.init(
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        bookingId: {
            type: DataTypes.UUID,
            allowNull: false,
        },
        caretakerId: {
            type: DataTypes.UUID,
            allowNull: false,
        },
        actualCheckOutTime: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW,
        },
        maintenanceRequired: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
        },
        maintenanceNotes: DataTypes.TEXT,
        notes: DataTypes.TEXT,
    },
    {
        sequelize,
        modelName: "CheckOutLog",
        timestamps: true,
        updatedAt: false,
    }
);

export default CheckOutLog;
