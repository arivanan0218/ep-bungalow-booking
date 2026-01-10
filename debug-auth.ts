import "dotenv/config";
import { User } from "./src/models";

async function debugAuth() {
    try {
        console.log("Searching for admin@example.com...");
        const user = await User.findOne({
            where: { email: "admin@example.com" },
        });

        if (!user) {
            console.log("❌ User not found!");
        } else {
            console.log("✅ User found:", user.toJSON());
            console.log("Password:", user.password);
            console.log("Password type:", typeof user.password);
        }
    } catch (error) {
        console.error("❌ Error:", error);
    }
}

debugAuth();
