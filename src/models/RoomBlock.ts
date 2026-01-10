import { DataTypes, Model } from "sequelize";
import sequelize from "../lib/sequelize";

class RoomBlock extends Model {
    public id!: string;
    public roomId!: string;
    public startDate!: Date;
    public endDate!: Date;
    public reason!: string | null;
    public readonly createdAt!: Date;
}

RoomBlock.init(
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
        startDate: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        endDate: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        reason: DataTypes.TEXT,
    },
    {
        sequelize,
        modelName: "RoomBlock",
        timestamps: true,
        updatedAt: false,
    }
);

export default RoomBlock;
