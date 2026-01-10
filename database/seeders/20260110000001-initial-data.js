'use strict';
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

module.exports = {
    up: async (queryInterface, Sequelize) => {
        const hashedPassword = await bcrypt.hash('password123', 10);
        const now = new Date();

        // 1. Create Users
        const adminId = uuidv4();
        const accountantId = uuidv4();
        const caretakerId = uuidv4();
        const userId = uuidv4();

        await queryInterface.bulkInsert('Users', [
            {
                id: adminId,
                name: 'Admin User',
                email: 'admin@example.com',
                password: hashedPassword,
                role: 'ADMIN',
                createdAt: now,
                updatedAt: now,
            },
            {
                id: accountantId,
                name: 'Accountant User',
                email: 'accountant@example.com',
                password: hashedPassword,
                role: 'ACCOUNTANT',
                createdAt: now,
                updatedAt: now,
            },
            {
                id: caretakerId,
                name: 'Caretaker User',
                email: 'caretaker@example.com',
                password: hashedPassword,
                role: 'CARETAKER',
                createdAt: now,
                updatedAt: now,
            },
            {
                id: userId,
                name: 'Regular User',
                email: 'user@example.com',
                password: hashedPassword,
                role: 'USER',
                createdAt: now,
                updatedAt: now,
            },
        ]);

        // 2. Create Bungalows
        const bungalowId = uuidv4();
        await queryInterface.bulkInsert('Bungalows', [
            {
                id: bungalowId,
                name: 'Ocean View Bungalow',
                location: 'Coastal Road, Galle',
                bungalowType: 'PREMIUM',
                description: 'A beautiful bungalow with ocean views.',
                isActive: true,
                createdAt: now,
                updatedAt: now,
            }
        ]);

        // 3. Create Rooms
        const roomId = uuidv4();
        await queryInterface.bulkInsert('Rooms', [
            {
                id: roomId,
                bungalowId: bungalowId,
                name: 'Room 101',
                type: 'AC',
                capacity: 2,
                isDorm: false,
                isActive: true,
                createdAt: now,
                updatedAt: now,
            }
        ]);

        // 4. Create Beds
        await queryInterface.bulkInsert('Beds', [
            {
                id: uuidv4(),
                roomId: roomId,
                bedLabel: 'Bed A',
                isActive: true,
                createdAt: now,
                updatedAt: now,
            },
            {
                id: uuidv4(),
                roomId: roomId,
                bedLabel: 'Bed B',
                isActive: true,
                createdAt: now,
                updatedAt: now,
            }
        ]);
    },

    down: async (queryInterface, Sequelize) => {
        await queryInterface.bulkDelete('Beds', null, {});
        await queryInterface.bulkDelete('Rooms', null, {});
        await queryInterface.bulkDelete('Bungalows', null, {});
        await queryInterface.bulkDelete('Users', null, {});
    }
};
