import { Bungalow, Room } from '../src/models';

describe('Bungalow and Room Models', () => {
    beforeEach(async () => {
        await Room.destroy({ where: {}, force: true });
        await Bungalow.destroy({ where: {}, force: true });
    });

    it('should create a bungalow with rooms', async () => {
        const bungalow = await Bungalow.create({
            name: 'Test Bungalow',
            location: 'Test Location',
            isActive: true,
        });

        const room = await Room.create({
            bungalowId: bungalow.id,
            name: 'Suite 1',
            type: 'AC',
            capacity: 2,
        });

        expect(bungalow.id).toBeDefined();
        expect(room.id).toBeDefined();
        expect(room.bungalowId).toBe(bungalow.id);

        // Test association
        const bungalowWithRooms = await Bungalow.findByPk(bungalow.id, {
            include: [Room],
        });

        expect((bungalowWithRooms as any).Rooms).toBeDefined();
        expect((bungalowWithRooms as any).Rooms.length).toBe(1);
        expect((bungalowWithRooms as any).Rooms[0].name).toBe('Suite 1');
    });

    it('should soft deactivate a bungalow', async () => {
        const bungalow = await Bungalow.create({
            name: 'Deactivate Me',
            isActive: true,
        });

        await bungalow.update({ isActive: false });
        expect(bungalow.isActive).toBe(false);
    });
});
