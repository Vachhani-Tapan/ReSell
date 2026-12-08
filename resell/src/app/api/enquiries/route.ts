import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Enquiry from "@/model/Enquiry";
import Listing from "@/model/Listing";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const sessionUser = await getCurrentUser();
    if (!sessionUser) {
      return NextResponse.json(
        { success: false, message: "Please sign in to send an enquiry." },
        { status: 401 }
      );
    }

    await connectDB();

    const { listingId, message, offerPrice } = await req.json();

    if (!listingId || !mongoose.Types.ObjectId.isValid(listingId)) {
      return NextResponse.json(
        { success: false, message: "Valid listing ID is required." },
        { status: 400 }
      );
    }

    if (!message?.trim()) {
      return NextResponse.json(
        { success: false, message: "Please enter a message for the seller." },
        { status: 400 }
      );
    }

    const listing = await Listing.findById(listingId).lean() as any;
    if (!listing) {
      return NextResponse.json(
        { success: false, message: "Listing not found." },
        { status: 404 }
      );
    }

    if (listing.status === "Sold" || listing.isActive === false) {
      return NextResponse.json(
        { success: false, message: "This listing is no longer available." },
        { status: 400 }
      );
    }

    if (listing.sellerEmail?.toLowerCase() === sessionUser.email.toLowerCase()) {
      return NextResponse.json(
        { success: false, message: "You cannot send an enquiry on your own listing." },
        { status: 400 }
      );
    }

    const parsedOffer =
      offerPrice !== undefined && offerPrice !== null && offerPrice !== ""
        ? Number(offerPrice)
        : null;

    if (parsedOffer !== null && (Number.isNaN(parsedOffer) || parsedOffer < 0)) {
      return NextResponse.json(
        { success: false, message: "Offer price must be a valid non-negative number." },
        { status: 400 }
      );
    }

    const enquiry = await Enquiry.create({
      listingId,
      buyerName: sessionUser.name,
      buyerEmail: sessionUser.email,
      sellerEmail: listing.sellerEmail.toLowerCase(),
      message: message.trim(),
      offerPrice: parsedOffer,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Enquiry sent successfully!",
        data: enquiry,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create enquiry error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to send enquiry." },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const sessionUser = await getCurrentUser();
    if (!sessionUser) {
      return NextResponse.json(
        { success: true, data: [], unreadCount: 0 },
        { status: 200 }
      );
    }

    await connectDB();

    const type = req.nextUrl.searchParams.get("type") || "all";
    const unreadOnly = req.nextUrl.searchParams.get("unreadOnly") === "true";

    let filter: Record<string, unknown>;
    if (unreadOnly) {
      filter = { buyerEmail: sessionUser.email, hasUnreadResponse: true };
    } else if (type === "received") {
      filter = { sellerEmail: sessionUser.email };
    } else if (type === "sent") {
      filter = { buyerEmail: sessionUser.email };
    } else {
      filter = {
        $or: [
          { sellerEmail: sessionUser.email },
          { buyerEmail: sessionUser.email },
        ],
      };
    }

    const enquiries = await Enquiry.find(filter)
      .populate("listingId", "title price images status listingType category")
      .sort({ createdAt: -1 })
      .lean();

    const unreadCount = await Enquiry.countDocuments({
      buyerEmail: sessionUser.email,
      hasUnreadResponse: true,
    });

    return NextResponse.json(
      {
        success: true,
        unreadCount,
        data: JSON.parse(JSON.stringify(enquiries)),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Fetch enquiries error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch enquiries." },
      { status: 500 }
    );
  }
}
