import { prisma } from "../src/lib/prisma";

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
  const noShows = await prisma.booking.findMany({
    where: {
      status: "APPROVED",
      checkInDate: {
        gte: today,
        lt: tomorrow,
      },
      checkedInAt: null,
    },
    include: {
      user: true,
      bungalow: true,
    },
  });

  console.log(`Found ${noShows.length} no-show booking(s)`);

  for (const booking of noShows) {
    console.log(`Processing booking ${booking.id} for ${booking.user.name}`);
    
    await prisma.$transaction(async (tx: any) => {
      // Mark booking as no-show
      await tx.booking.update({
        where: { id: booking.id },
        data: {
          isNoShow: true,
          noShowMarkedAt: new Date(),
          status: "NO_SHOW",
        },
      });

      // Create notification for user
      await tx.notification.create({
        data: {
          userId: booking.userId,
          bookingId: booking.id,
          type: "NO_SHOW",
          message: `Your booking for ${booking.bungalow.name} on ${new Date(booking.checkInDate).toLocaleDateString()} has been marked as no-show. The room will be reopened for other bookings.`,
        },
      });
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
    await prisma.$disconnect();
  });
