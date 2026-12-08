import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Enquiry from "@/model/Enquiry";
import Listing from "@/model/Listing";
import { getCurrentUser } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const sessionUser = await getCurrentUser();
    if (!sessionUser) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    await connectDB();

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid enquiry ID." },
        { status: 400 }
      );
    }

    const enquiry = await Enquiry.findById(id);
    if (!enquiry) {
      return NextResponse.json(
        { success: false, message: "Enquiry not found." },
        { status: 404 }
      );
    }

    const body = await req.json();

    // Buyer marking response notification as read
    if (body.action === "markRead") {
      if (enquiry.buyerEmail !== sessionUser.email) {
        return NextResponse.json(
          { success: false, message: "Forbidden." },
          { status: 403 }
        );
      }

      enquiry.hasUnreadResponse = false;
      await enquiry.save();

      return NextResponse.json(
        { success: true, message: "Notification marked as read.", data: enquiry },
        { status: 200 }
      );
    }

    // Seller accepting or rejecting an enquiry/offer
    if (enquiry.sellerEmail !== sessionUser.email) {
      return NextResponse.json(
        { success: false, message: "Only the seller can respond to this enquiry." },
        { status: 403 }
      );
    }

    const { status, sellerResponse, markListingReserved } = body;
    if (status && !["Pending", "Accepted", "Rejected"].includes(status)) {
      return NextResponse.json(
        { success: false, message: "Invalid enquiry status." },
        { status: 400 }
      );
    }

    if (status) {
      enquiry.status = status;
    }
    if (sellerResponse !== undefined) {
      enquiry.sellerResponse = String(sellerResponse).trim();
    }
    enquiry.respondedAt = new Date();
    enquiry.hasUnreadResponse = true;

    await enquiry.save();

    if (status === "Accepted" && markListingReserved) {
      await Listing.findByIdAndUpdate(enquiry.listingId, {
        status: "Reserved",
      });
    }

    return NextResponse.json(
      {
        success: true,
        message: `Enquiry ${enquiry.status.toLowerCase()}.`,
        data: enquiry,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Update enquiry error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update enquiry." },
      { status: 500 }
    );
  }
}
