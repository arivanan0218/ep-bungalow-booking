import { DataTypes, Model } from "sequelize";
import sequelize from "../lib/sequelize";

class Bed extends Model {
    public id!: string;
    public roomId!: string;
    public bedLabel!: string;
    public isActive!: boolean;
    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

Bed.init(
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        roomId: {
            type: DataTypes.UUID,
            allowNull: false,
        },
        bedLabel: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        isActive: {
            type: DataTypes.BOOLEAN,
            defaultValue: true,
        },
    },
    {
        sequelize,
        modelName: "Bed",
    }
);

export default Bed;
