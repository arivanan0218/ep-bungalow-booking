'use strict';

module.exports = {
    up: async (queryInterface, Sequelize) => {
        // 1. Files
        await queryInterface.createTable('Files', {
            id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
            url: { type: Sequelize.STRING, allowNull: false },
            mimeType: { type: Sequelize.STRING, allowNull: false },
            size: { type: Sequelize.INTEGER, allowNull: false },
            checksum: { type: Sequelize.STRING, allowNull: false, unique: true },
            uploadedAt: { type: Sequelize.DATE, allowNull: false },
        });

        // 2. Users
        await queryInterface.createTable('Users', {
            id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
            name: { type: Sequelize.STRING, allowNull: false },
            email: { type: Sequelize.STRING, allowNull: false, unique: true },
            password: { type: Sequelize.STRING, allowNull: false },
            role: { type: Sequelize.ENUM('USER', 'ACCOUNTANT', 'ADMIN', 'CARETAKER'), defaultValue: 'USER' },
            isLocked: { type: Sequelize.BOOLEAN, defaultValue: false },
            nic: { type: Sequelize.STRING },
            designation: { type: Sequelize.STRING },
            department: { type: Sequelize.STRING },
            ministry: { type: Sequelize.STRING },
            officeAddress: { type: Sequelize.STRING },
            officeTelephone: { type: Sequelize.STRING },
            mobileNumber: { type: Sequelize.STRING },
            createdAt: { type: Sequelize.DATE, allowNull: false },
            updatedAt: { type: Sequelize.DATE, allowNull: false },
        });

        // 3. Bungalows
        await queryInterface.createTable('Bungalows', {
            id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
            name: { type: Sequelize.STRING, allowNull: false },
            location: { type: Sequelize.STRING },
            googleMapLink: { type: Sequelize.STRING },
            facilities: { type: Sequelize.TEXT },
            bungalowType: { type: Sequelize.STRING },
            description: { type: Sequelize.TEXT },
            coverImage: { type: Sequelize.STRING },
            isActive: { type: Sequelize.BOOLEAN, defaultValue: true },
            createdAt: { type: Sequelize.DATE, allowNull: false },
            updatedAt: { type: Sequelize.DATE, allowNull: false },
        });

        // 4. Rooms
        await queryInterface.createTable('Rooms', {
            id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
            bungalowId: { type: Sequelize.UUID, allowNull: false, references: { model: 'Bungalows', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
            name: { type: Sequelize.STRING, allowNull: false },
            type: { type: Sequelize.STRING, allowNull: false },
            capacity: { type: Sequelize.INTEGER, defaultValue: 1 },
            isDorm: { type: Sequelize.BOOLEAN, defaultValue: false },
            isActive: { type: Sequelize.BOOLEAN, defaultValue: true },
            isUnderMaintenance: { type: Sequelize.BOOLEAN, defaultValue: false },
            maintenanceNotes: { type: Sequelize.TEXT },
            createdAt: { type: Sequelize.DATE, allowNull: false },
            updatedAt: { type: Sequelize.DATE, allowNull: false },
        });

        // 5. Beds
        await queryInterface.createTable('Beds', {
            id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
            roomId: { type: Sequelize.UUID, allowNull: false, references: { model: 'Rooms', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
            bedLabel: { type: Sequelize.STRING, allowNull: false },
            isActive: { type: Sequelize.BOOLEAN, defaultValue: true },
            createdAt: { type: Sequelize.DATE, allowNull: false },
            updatedAt: { type: Sequelize.DATE, allowNull: false },
        });

        // 6. Bookings
        await queryInterface.createTable('Bookings', {
            id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
            userId: { type: Sequelize.UUID, allowNull: false, references: { model: 'Users', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
            bungalowId: { type: Sequelize.UUID, allowNull: false, references: { model: 'Bungalows', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
            checkInDate: { type: Sequelize.DATE, allowNull: false },
            checkOutDate: { type: Sequelize.DATE, allowNull: false },
            status: { type: Sequelize.STRING, defaultValue: 'PENDING_ACCOUNTANT' },
            isUrgent: { type: Sequelize.BOOLEAN, defaultValue: false },
            urgentReason: { type: Sequelize.TEXT },
            isOfficial: { type: Sequelize.BOOLEAN, defaultValue: false },
            overrideReason: { type: Sequelize.TEXT },
            checkedInAt: { type: Sequelize.DATE },
            checkedOutAt: { type: Sequelize.DATE },
            isNoShow: { type: Sequelize.BOOLEAN, defaultValue: false },
            noShowMarkedAt: { type: Sequelize.DATE },
            cancelledAt: { type: Sequelize.DATE },
            cancellationReason: { type: Sequelize.TEXT },
            cancelledBy: { type: Sequelize.STRING },
            refundStatus: { type: Sequelize.STRING },
            createdAt: { type: Sequelize.DATE, allowNull: false },
            updatedAt: { type: Sequelize.DATE, allowNull: false },
        });

        // 7. BookingRooms
        await queryInterface.createTable('BookingRooms', {
            id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
            bookingId: { type: Sequelize.UUID, allowNull: false, references: { model: 'Bookings', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
            roomId: { type: Sequelize.UUID, allowNull: false, references: { model: 'Rooms', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
        });

        // 8. BookingBeds
        await queryInterface.createTable('BookingBeds', {
            id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
            bookingId: { type: Sequelize.UUID, allowNull: false, references: { model: 'Bookings', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
            roomId: { type: Sequelize.UUID, allowNull: false, references: { model: 'Rooms', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
            bedId: { type: Sequelize.UUID, allowNull: false, references: { model: 'Beds', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
            gender: { type: Sequelize.ENUM('MALE', 'FEMALE'), allowNull: false },
        });

        // 9. BookingGuests
        await queryInterface.createTable('BookingGuests', {
            id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
            bookingId: { type: Sequelize.UUID, allowNull: false, references: { model: 'Bookings', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
            name: { type: Sequelize.STRING, allowNull: false },
            nic: { type: Sequelize.STRING },
            relationship: { type: Sequelize.STRING },
        });

        // 10. Payments
        await queryInterface.createTable('Payments', {
            id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
            bookingId: { type: Sequelize.UUID, allowNull: false, references: { model: 'Bookings', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
            amount: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
            slipFileId: { type: Sequelize.UUID, allowNull: false, references: { model: 'Files', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
            status: { type: Sequelize.ENUM('PENDING', 'VERIFIED', 'NOT_VERIFIED', 'SUSPECTED_FRAUD'), defaultValue: 'PENDING' },
            createdAt: { type: Sequelize.DATE, allowNull: false },
        });

        // 11. DocumentUploads
        await queryInterface.createTable('DocumentUploads', {
            id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
            bookingId: { type: Sequelize.UUID, allowNull: false, references: { model: 'Bookings', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
            fileId: { type: Sequelize.UUID, allowNull: false, references: { model: 'Files', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
            type: { type: Sequelize.STRING, allowNull: false },
        });

        // 12. Notifications
        await queryInterface.createTable('Notifications', {
            id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
            userId: { type: Sequelize.UUID, allowNull: false, references: { model: 'Users', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
            bookingId: { type: Sequelize.UUID, references: { model: 'Bookings', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'SET NULL' },
            type: { type: Sequelize.STRING, allowNull: false },
            message: { type: Sequelize.TEXT, allowNull: false },
            seen: { type: Sequelize.BOOLEAN, defaultValue: false },
            createdAt: { type: Sequelize.DATE, allowNull: false },
        });

        // 13. ProvisionalHolds
        await queryInterface.createTable('ProvisionalHolds', {
            id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
            userId: { type: Sequelize.UUID, allowNull: false, references: { model: 'Users', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
            bungalowId: { type: Sequelize.UUID, allowNull: false, references: { model: 'Bungalows', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
            roomId: { type: Sequelize.UUID, references: { model: 'Rooms', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'SET NULL' },
            bedId: { type: Sequelize.UUID, references: { model: 'Beds', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'SET NULL' },
            checkInDate: { type: Sequelize.DATE, allowNull: false },
            checkOutDate: { type: Sequelize.DATE, allowNull: false },
            expiresAt: { type: Sequelize.DATE, allowNull: false },
            createdAt: { type: Sequelize.DATE, allowNull: false },
        });

        // 14. RoomBlocks
        await queryInterface.createTable('RoomBlocks', {
            id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
            roomId: { type: Sequelize.UUID, allowNull: false, references: { model: 'Rooms', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
            startDate: { type: Sequelize.DATE, allowNull: false },
            endDate: { type: Sequelize.DATE, allowNull: false },
            reason: { type: Sequelize.TEXT },
            createdAt: { type: Sequelize.DATE, allowNull: false },
        });

        // 15. CheckInLogs
        await queryInterface.createTable('CheckInLogs', {
            id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
            bookingId: { type: Sequelize.UUID, allowNull: false, references: { model: 'Bookings', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
            caretakerId: { type: Sequelize.UUID, allowNull: false, references: { model: 'Users', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
            nicVerified: { type: Sequelize.STRING, allowNull: false },
            peopleCount: { type: Sequelize.INTEGER, allowNull: false },
            actualCheckInTime: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
            notes: { type: Sequelize.TEXT },
            createdAt: { type: Sequelize.DATE, allowNull: false },
        });

        // 16. CheckOutLogs
        await queryInterface.createTable('CheckOutLogs', {
            id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
            bookingId: { type: Sequelize.UUID, allowNull: false, references: { model: 'Bookings', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
            caretakerId: { type: Sequelize.UUID, allowNull: false, references: { model: 'Users', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
            actualCheckOutTime: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
            maintenanceRequired: { type: Sequelize.BOOLEAN, defaultValue: false },
            maintenanceNotes: { type: Sequelize.TEXT },
            notes: { type: Sequelize.TEXT },
            createdAt: { type: Sequelize.DATE, allowNull: false },
        });
    },

    down: async (queryInterface, Sequelize) => {
        // Drop tables in reverse order
        await queryInterface.dropTable('CheckOutLogs');
        await queryInterface.dropTable('CheckInLogs');
        await queryInterface.dropTable('RoomBlocks');
        await queryInterface.dropTable('ProvisionalHolds');
        await queryInterface.dropTable('Notifications');
        await queryInterface.dropTable('DocumentUploads');
        await queryInterface.dropTable('Payments');
        await queryInterface.dropTable('BookingGuests');
        await queryInterface.dropTable('BookingBeds');
        await queryInterface.dropTable('BookingRooms');
        await queryInterface.dropTable('Bookings');
        await queryInterface.dropTable('Beds');
        await queryInterface.dropTable('Rooms');
        await queryInterface.dropTable('Bungalows');
        await queryInterface.dropTable('Users');
        await queryInterface.dropTable('Files');
    }
};
