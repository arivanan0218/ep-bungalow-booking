import { DataTypes, Model } from "sequelize";
import sequelize from "../lib/sequelize";

class BookingGuest extends Model {
    public id!: string;
    public bookingId!: string;
    public name!: string;
    public relationship!: string;
    public nic!: string | null;
}

BookingGuest.init(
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
        name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        relationship: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        nic: DataTypes.STRING,
    },
    {
        sequelize,
        modelName: "BookingGuest",
        timestamps: false,
    }
);

export default BookingGuest;
