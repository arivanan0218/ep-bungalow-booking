import { DataTypes, Model } from "sequelize";
import sequelize from "../lib/sequelize";

class BookingRoom extends Model {
    public id!: string;
    public bookingId!: string;
    public roomId!: string;
}

BookingRoom.init(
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
    },
    {
        sequelize,
        modelName: "BookingRoom",
        timestamps: false,
    }
);

export default BookingRoom;
