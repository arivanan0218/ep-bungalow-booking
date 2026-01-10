import { User } from '../src/models';
import bcrypt from 'bcryptjs';

describe('User Model', () => {
    beforeEach(async () => {
        await User.destroy({ where: {}, force: true });
    });

    it('should create a new user with hashed password', async () => {
        const password = 'password123';
        const hashedPassword = await bcrypt.hash(password, 10);

        const userData = {
            name: 'Test User',
            email: 'test@example.com',
            password: hashedPassword,
            role: 'USER' as const,
        };

        const user = await User.create(userData);

        expect(user).toBeDefined();
        expect(user.id).toBeDefined();
        expect(user.name).toBe(userData.name);
        expect(user.email).toBe(userData.email);
        expect(user.role).toBe('USER');

        const isPasswordValid = await bcrypt.compare(password, user.password);
        expect(isPasswordValid).toBe(true);
    });

    it('should not allow duplicate emails', async () => {
        const userData = {
            name: 'User 1',
            email: 'dup@example.com',
            password: 'hash',
        };

        await User.create(userData);

        await expect(User.create({
            name: 'User 2',
            email: 'dup@example.com',
            password: 'hash2',
        })).rejects.toThrow();
    });

    it('should update user information', async () => {
        const user = await User.create({
            name: 'Original Name',
            email: 'update@example.com',
            password: 'hash',
        });

        await user.update({ name: 'Updated Name' });

        const updatedUser = await User.findByPk(user.id);
        expect(updatedUser?.name).toBe('Updated Name');
    });

    it('should find user by email', async () => {
        const email = 'find@example.com';
        await User.create({
            name: 'Search User',
            email,
            password: 'hash',
        });

        const foundUser = await User.findOne({ where: { email } });
        expect(foundUser).toBeDefined();
        expect(foundUser?.email).toBe(email);
    });
});
