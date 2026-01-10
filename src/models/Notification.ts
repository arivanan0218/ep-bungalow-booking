import { DataTypes, Model } from "sequelize";
import sequelize from "../lib/sequelize";

class Notification extends Model {
    public id!: string;
    public userId!: string;
    public bookingId!: string | null;
    public type!: string;
    public message!: string;
    public seen!: boolean;
    public readonly createdAt!: Date;
}

Notification.init(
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
        bookingId: DataTypes.UUID,
        type: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        message: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        seen: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
        },
    },
    {
        sequelize,
        modelName: "Notification",
        timestamps: true,
        updatedAt: false,
    }
);

export default Notification;
