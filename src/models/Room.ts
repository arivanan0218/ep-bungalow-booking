import { DataTypes, Model } from "sequelize";
import sequelize from "../lib/sequelize";

class Room extends Model {
    public id!: string;
    public bungalowId!: string;
    public name!: string;
    public type!: string;
    public capacity!: number;
    public isDorm!: boolean;
    public isActive!: boolean;
    public isUnderMaintenance!: boolean;
    public maintenanceNotes!: string | null;
    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

Room.init(
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        bungalowId: {
            type: DataTypes.UUID,
            allowNull: false,
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        type: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        capacity: {
            type: DataTypes.INTEGER,
            defaultValue: 1,
        },
        isDorm: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
        },
        isActive: {
            type: DataTypes.BOOLEAN,
            defaultValue: true,
        },
        isUnderMaintenance: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
        },
        maintenanceNotes: DataTypes.TEXT,
    },
    {
        sequelize,
        modelName: "Room",
    }
);

export default Room;
