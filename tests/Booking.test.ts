import { Booking, User, Bungalow } from '../src/models';

describe('Booking Model', () => {
    let userId: string;
    let bungalowId: string;

    beforeAll(async () => {
        await Booking.destroy({ where: {}, force: true });
        await User.destroy({ where: {}, force: true });
        await Bungalow.destroy({ where: {}, force: true });

        const user = await User.create({
            name: 'Booker',
            email: 'booker@example.com',
            password: 'hash',
        });
        userId = user.id;

        const bungalow = await Bungalow.create({
            name: 'Booking Bungalow',
        });
        bungalowId = bungalow.id;
    });

    it('should create a booking and associate with user and bungalow', async () => {
        const booking = await Booking.create({
            userId,
            bungalowId,
            checkInDate: new Date(),
            checkOutDate: new Date(Date.now() + 86400000), // tomorrow
            status: 'PENDING_ACCOUNTANT',
        });

        expect(booking).toBeDefined();
        expect(booking.userId).toBe(userId);
        expect(booking.bungalowId).toBe(bungalowId);

        const bookingWithDetails = await Booking.findByPk(booking.id, {
            include: [User, Bungalow],
        });

        expect((bookingWithDetails as any).User).toBeDefined();
        expect((bookingWithDetails as any).User.name).toBe('Booker');
        expect((bookingWithDetails as any).Bungalow).toBeDefined();
        expect((bookingWithDetails as any).Bungalow.name).toBe('Booking Bungalow');
    });
});
