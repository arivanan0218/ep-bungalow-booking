import { DataTypes, Model } from "sequelize";
import sequelize from "../lib/sequelize";

class Bungalow extends Model {
    public id!: string;
    public name!: string;
    public location!: string | null;
    public googleMapLink!: string | null;
    public facilities!: string | null;
    public bungalowType!: string | null;
    public description!: string | null;
    public coverImage!: string | null;
    public isActive!: boolean;
    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

Bungalow.init(
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        location: DataTypes.STRING,
        googleMapLink: DataTypes.STRING,
        facilities: DataTypes.TEXT,
        bungalowType: DataTypes.STRING,
        description: DataTypes.TEXT,
        coverImage: DataTypes.STRING,
        isActive: {
            type: DataTypes.BOOLEAN,
            defaultValue: true,
        },
    },
    {
        sequelize,
        modelName: "Bungalow",
    }
);

export default Bungalow;
