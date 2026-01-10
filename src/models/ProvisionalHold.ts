import { DataTypes, Model } from "sequelize";
import sequelize from "../lib/sequelize";

class ProvisionalHold extends Model {
    public id!: string;
    public userId!: string;
    public bungalowId!: string;
    public roomId!: string | null;
    public bedId!: string | null;
    public checkInDate!: Date;
    public checkOutDate!: Date;
    public expiresAt!: Date;
    public readonly createdAt!: Date;
}

ProvisionalHold.init(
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
        roomId: DataTypes.UUID,
        bedId: DataTypes.UUID,
        checkInDate: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        checkOutDate: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        expiresAt: {
            type: DataTypes.DATE,
            allowNull: false,
        },
    },
    {
        sequelize,
        modelName: "ProvisionalHold",
        timestamps: true,
        updatedAt: false,
    }
);

export default ProvisionalHold;
