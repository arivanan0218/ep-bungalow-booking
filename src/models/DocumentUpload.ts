import { DataTypes, Model } from "sequelize";
import sequelize from "../lib/sequelize";

class DocumentUpload extends Model {
    public id!: string;
    public bookingId!: string;
    public fileId!: string;
    public type!: string;
}

DocumentUpload.init(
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
        fileId: {
            type: DataTypes.UUID,
            allowNull: false,
        },
        type: {
            type: DataTypes.STRING,
            allowNull: false,
        },
    },
    {
        sequelize,
        modelName: "DocumentUpload",
        timestamps: false,
    }
);

export default DocumentUpload;
