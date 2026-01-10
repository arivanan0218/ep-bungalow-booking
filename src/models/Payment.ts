import { DataTypes, Model } from "sequelize";
import sequelize from "../lib/sequelize";

class Payment extends Model {
    public id!: string;
    public bookingId!: string;
    public amount!: number;
    public slipFileId!: string;
    public status!: "PENDING" | "VERIFIED" | "NOT_VERIFIED" | "SUSPECTED_FRAUD";
    public readonly createdAt!: Date;
}

Payment.init(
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
        amount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
        },
        slipFileId: {
            type: DataTypes.UUID,
            allowNull: false,
        },
        status: {
            type: DataTypes.ENUM("PENDING", "VERIFIED", "NOT_VERIFIED", "SUSPECTED_FRAUD"),
            defaultValue: "PENDING",
        },
    },
    {
        sequelize,
        modelName: "Payment",
        timestamps: true,
        updatedAt: false,
    }
);

export default Payment;
