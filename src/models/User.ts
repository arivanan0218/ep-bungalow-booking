import { DataTypes, Model } from "sequelize";
import sequelize from "../lib/sequelize";

class User extends Model {
    declare id: string;
    declare name: string;
    declare email: string;
    declare password: string;
    declare role: "USER" | "ACCOUNTANT" | "ADMIN" | "CARETAKER";
    declare isLocked: boolean;
    declare nic: string | null;
    declare designation: string | null;
    declare department: string | null;
    declare ministry: string | null;
    declare officeAddress: string | null;
    declare officeTelephone: string | null;
    declare mobileNumber: string | null;
    declare readonly createdAt: Date;
    declare readonly updatedAt: Date;
}

User.init(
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
        email: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },
        password: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        role: {
            type: DataTypes.ENUM("USER", "ACCOUNTANT", "ADMIN", "CARETAKER"),
            defaultValue: "USER",
        },
        isLocked: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
        },
        nic: DataTypes.STRING,
        designation: DataTypes.STRING,
        department: DataTypes.STRING,
        ministry: DataTypes.STRING,
        officeAddress: DataTypes.STRING,
        officeTelephone: DataTypes.STRING,
        mobileNumber: DataTypes.STRING,
    },
    {
        sequelize,
        modelName: "User",
    }
);

export default User;
