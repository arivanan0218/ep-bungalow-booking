import { DataTypes, Model } from "sequelize";
import sequelize from "../lib/sequelize";

class File extends Model {
    public id!: string;
    public url!: string;
    public mimeType!: string;
    public size!: number;
    public checksum!: string;
    public readonly uploadedAt!: Date;
}

File.init(
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        url: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        mimeType: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        size: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        checksum: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },
    },
    {
        sequelize,
        modelName: "File",
        timestamps: true,
        createdAt: "uploadedAt",
        updatedAt: false,
    }
);

export default File;
