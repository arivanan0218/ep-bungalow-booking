import User from "./User";
import Bungalow from "./Bungalow";
import Room from "./Room";
import Bed from "./Bed";
import File from "./File";
import Booking from "./Booking";
import BookingRoom from "./BookingRoom";
import BookingBed from "./BookingBed";
import BookingGuest from "./BookingGuest";
import Payment from "./Payment";
import DocumentUpload from "./DocumentUpload";
import Notification from "./Notification";
import ProvisionalHold from "./ProvisionalHold";
import RoomBlock from "./RoomBlock";
import CheckInLog from "./CheckInLog";
import CheckOutLog from "./CheckOutLog";

// Associations

// User <-> Booking
User.hasMany(Booking, { foreignKey: "userId" });
Booking.belongsTo(User, { foreignKey: "userId" });

// User <-> Notification
User.hasMany(Notification, { foreignKey: "userId" });
Notification.belongsTo(User, { foreignKey: "userId" });

// User <-> ProvisionalHold
User.hasMany(ProvisionalHold, { foreignKey: "userId" });
ProvisionalHold.belongsTo(User, { foreignKey: "userId" });

// User (Caretaker) <-> Logs
User.hasMany(CheckInLog, { foreignKey: "caretakerId" });
CheckInLog.belongsTo(User, { foreignKey: "caretakerId" });
User.hasMany(CheckOutLog, { foreignKey: "caretakerId" });
CheckOutLog.belongsTo(User, { foreignKey: "caretakerId" });

// Bungalow <-> Room
Bungalow.hasMany(Room, { foreignKey: "bungalowId" });
Room.belongsTo(Bungalow, { foreignKey: "bungalowId" });

// Bungalow <-> Booking
Bungalow.hasMany(Booking, { foreignKey: "bungalowId" });
Booking.belongsTo(Bungalow, { foreignKey: "bungalowId" });

// Bungalow <-> ProvisionalHold
Bungalow.hasMany(ProvisionalHold, { foreignKey: "bungalowId" });
ProvisionalHold.belongsTo(Bungalow, { foreignKey: "bungalowId" });

// Room <-> Bed
Room.hasMany(Bed, { foreignKey: "roomId" });
Bed.belongsTo(Room, { foreignKey: "roomId" });

// Room <-> BookingRoom
Room.hasMany(BookingRoom, { foreignKey: "roomId" });
BookingRoom.belongsTo(Room, { foreignKey: "roomId" });

// Room <-> BookingBed
Room.hasMany(BookingBed, { foreignKey: "roomId" });
BookingBed.belongsTo(Room, { foreignKey: "roomId" });

// Room <-> ProvisionalHold
Room.hasMany(ProvisionalHold, { foreignKey: "roomId" });
ProvisionalHold.belongsTo(Room, { foreignKey: "roomId" });

// Room <-> RoomBlock
Room.hasMany(RoomBlock, { foreignKey: "roomId" });
RoomBlock.belongsTo(Room, { foreignKey: "roomId" });

// Bed <-> BookingBed
Bed.hasMany(BookingBed, { foreignKey: "bedId" });
BookingBed.belongsTo(Bed, { foreignKey: "bedId" });

// Bed <-> ProvisionalHold
Bed.hasMany(ProvisionalHold, { foreignKey: "bedId" });
ProvisionalHold.belongsTo(Bed, { foreignKey: "bedId" });

// Booking <-> BookingRoom
Booking.hasMany(BookingRoom, { foreignKey: "bookingId" });
BookingRoom.belongsTo(Booking, { foreignKey: "bookingId" });

// Booking <-> BookingBed
Booking.hasMany(BookingBed, { foreignKey: "bookingId" });
BookingBed.belongsTo(Booking, { foreignKey: "bookingId" });

// Booking <-> BookingGuest
Booking.hasMany(BookingGuest, { foreignKey: "bookingId" });
BookingGuest.belongsTo(Booking, { foreignKey: "bookingId" });

// Booking <-> Payment
Booking.hasMany(Payment, { foreignKey: "bookingId" });
Payment.belongsTo(Booking, { foreignKey: "bookingId" });

// Booking <-> DocumentUpload
Booking.hasMany(DocumentUpload, { foreignKey: "bookingId" });
DocumentUpload.belongsTo(Booking, { foreignKey: "bookingId" });

// Booking <-> Notification
Booking.hasMany(Notification, { foreignKey: "bookingId" });
Notification.belongsTo(Booking, { foreignKey: "bookingId" });

// Booking <-> Logs
Booking.hasMany(CheckInLog, { foreignKey: "bookingId" });
CheckInLog.belongsTo(Booking, { foreignKey: "bookingId" });
Booking.hasMany(CheckOutLog, { foreignKey: "bookingId" });
CheckOutLog.belongsTo(Booking, { foreignKey: "bookingId" });

// File <-> DocumentUpload
File.hasMany(DocumentUpload, { foreignKey: "fileId" });
DocumentUpload.belongsTo(File, { foreignKey: "fileId" });

// File <-> Payment
File.hasMany(Payment, { foreignKey: "slipFileId" });
Payment.belongsTo(File, { foreignKey: "slipFileId" });

import sequelize from "@/lib/sequelize";

export {
    User,
    Bungalow,
    Room,
    Bed,
    File,
    Booking,
    BookingRoom,
    BookingBed,
    BookingGuest,
    Payment,
    DocumentUpload,
    Notification,
    ProvisionalHold,
    RoomBlock,
    CheckInLog,
    CheckOutLog,
    sequelize,
};
