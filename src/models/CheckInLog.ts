import { DataTypes, Model } from "sequelize";
import sequelize from "../lib/sequelize";

class CheckInLog extends Model {
    public id!: string;
    public bookingId!: string;
    public caretakerId!: string;
    public nicVerified!: string;
    public peopleCount!: number;
    public actualCheckInTime!: Date;
    public notes!: string | null;
    public readonly createdAt!: Date;
}

CheckInLog.init(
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
        nicVerified: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        peopleCount: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        actualCheckInTime: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW,
        },
        notes: DataTypes.TEXT,
    },
    {
        sequelize,
        modelName: "CheckInLog",
        timestamps: true,
        updatedAt: false,
    }
);

export default CheckInLog;
