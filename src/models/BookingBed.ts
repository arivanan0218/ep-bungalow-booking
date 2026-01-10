import { DataTypes, Model } from "sequelize";
import sequelize from "../lib/sequelize";

class BookingBed extends Model {
    public id!: string;
    public bookingId!: string;
    public roomId!: string;
    public bedId!: string;
    public gender!: "MALE" | "FEMALE";
}

BookingBed.init(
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
        roomId: {
            type: DataTypes.UUID,
            allowNull: false,
        },
        bedId: {
            type: DataTypes.UUID,
            allowNull: false,
        },
        gender: {
            type: DataTypes.ENUM("MALE", "FEMALE"),
            allowNull: false,
        },
    },
    {
        sequelize,
        modelName: "BookingBed",
        timestamps: false,
    }
);

export default BookingBed;
