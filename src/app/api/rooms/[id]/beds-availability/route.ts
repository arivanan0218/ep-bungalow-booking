import { NextRequest, NextResponse } from "next/server";
import { Room, Bed, BookingBed, Booking, ProvisionalHold } from "@/models";
import { Op } from "sequelize";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(req: NextRequest, { params }: RouteParams) {
  const { id: roomId } = await params;
  const { searchParams } = new URL(req.url);

  const start = searchParams.get("start");
  const end = searchParams.get("end");

  if (!start || !end) {
    return NextResponse.json(
      { error: "start and end dates are required" },
      { status: 400 }
    );
  }

  const startDate = new Date(start);
  const endDate = new Date(end);

  if (isNaN(startDate.getTime()) || isNaN(endDate.getTime()) || endDate <= startDate) {
    return NextResponse.json(
      { error: "Invalid date range" },
      { status: 400 }
    );
  }

  const now = new Date();

  // Cleanup expired holds
  await ProvisionalHold.destroy({
    where: { expiresAt: { [Op.lt]: now } },
  });

  const room = await Room.findByPk(roomId, {
    include: [Bed],
  });

  if (!room || !room.isActive) {
    return NextResponse.json({ error: "Room not found" }, { status: 404 });
  }

  if (!room.isDorm) {
    return NextResponse.json(
      { error: "Bed-level availability is only for dorm rooms" },
      { status: 400 }
    );
  }

  const beds = (room as any).Beds.filter((b: any) => b.isActive);
  if (beds.length === 0) {
    return NextResponse.json({ beds: [], roomGender: null });
  }

  const bedIds = beds.map((b: any) => b.id);
  const keyStatuses = ["APPROVED", "PENDING_ACCOUNTANT", "PENDING_ADMIN"];

  // BookingBed records for overlapping bookings
  const bookingBeds = await BookingBed.findAll({
    where: {
      roomId,
      bedId: bedIds,
    },
    include: [{
      model: Booking,
      where: {
        status: keyStatuses,
        checkInDate: { [Op.lt]: endDate },
        checkOutDate: { [Op.gt]: startDate },
      }
    }]
  });

  // Compute room gender from existing bookings
  let roomGender: "MALE" | "FEMALE" | null = null;
  if (bookingBeds.length > 0) {
    roomGender = (bookingBeds[0] as any).gender;
    const mixed = bookingBeds.some((b: any) => (b as any).gender !== roomGender);
    if (mixed) {
      return NextResponse.json(
        {
          error:
            "Mixed gender state detected for this room. Please contact system administrator.",
        },
        { status: 500 }
      );
    }
  }

  // Holds for this room and beds
  const holds = await ProvisionalHold.findAll({
    where: {
      roomId,
      bedId: bedIds,
      expiresAt: { [Op.gt]: now },
      checkInDate: { [Op.lt]: endDate },
      checkOutDate: { [Op.gt]: startDate },
    },
  });

  const occupiedBedIds = new Set(
    bookingBeds.map((b: any) => (b as any).bedId)
  );
  const holdBedIds = new Set(
    holds.map((h: any) => h.bedId).filter(Boolean)
  );

  const bedInfo = beds.map((b: any) => {
    const bookingBed = bookingBeds.find((bb: any) => (bb as any).bedId === b.id);
    const occupied = occupiedBedIds.has(b.id);
    const onHold = holdBedIds.has(b.id);
    const gender = bookingBed ? (bookingBed as any).gender : null;

    return {
      id: b.id,
      label: b.bedLabel,
      occupied,
      onHold,
      gender,
    };
  });

  return NextResponse.json({
    roomGender,
    beds: bedInfo,
  });
}
