import { Booking, Notification, User, Bungalow, sequelize } from "../src/models";
import { Op } from "sequelize";

async function checkNoShows() {
  console.log("Starting no-show check...");

  const now = new Date();
  console.log(`Current time: ${now.toLocaleString()}`);

  // Only run after 8 PM (20:00)
  if (now.getHours() < 20) {
    console.log(`Not yet 8 PM (current hour: ${now.getHours()}). Skipping no-show check.`);
    return;
  }

  // Get today's date range
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  console.log(`Checking bookings for: ${today.toLocaleDateString()}`);

  // Find bookings that should have checked in today but didn't
  const noShows = await Booking.findAll({
    where: {
      status: "APPROVED",
      checkInDate: {
        [Op.gte]: today,
        [Op.lt]: tomorrow,
      },
      checkedInAt: null,
    },
    include: [
      { model: User },
      { model: Bungalow },
    ],
  });

  console.log(`Found ${noShows.length} no-show booking(s)`);

  for (const booking of noShows) {
    console.log(`Processing booking ${booking.id} for ${(booking as any).User.name}`);

    await sequelize.transaction(async (t) => {
      // Mark booking as no-show
      await booking.update({
        isNoShow: true,
        noShowMarkedAt: new Date(),
        status: "NO_SHOW",
      }, { transaction: t });

      // Create notification for user
      await Notification.create({
        userId: booking.userId,
        bookingId: booking.id,
        type: "NO_SHOW",
        message: `Your booking for ${(booking as any).Bungalow.name} on ${new Date(booking.checkInDate).toLocaleDateString()} has been marked as no-show. The room will be reopened for other bookings.`,
      }, { transaction: t });
    });

    console.log(`✓ Marked booking ${booking.id} as no-show`);
  }

  console.log("No-show check completed successfully");
}

checkNoShows()
  .catch((e) => {
    console.error("Error during no-show check:", e);
    process.exit(1);
  })
  .finally(async () => {
    await sequelize.close();
  });
