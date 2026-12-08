import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Listing from "@/model/Listing";
import Enquiry from "@/model/Enquiry";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const sessionUser = await getCurrentUser();
    if (!sessionUser) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    await connectDB();

    const [myListings, receivedEnquiries, sentEnquiries] = await Promise.all([
      Listing.find({ sellerEmail: sessionUser.email })
        .sort({ createdAt: -1 })
        .lean(),
      Enquiry.find({ sellerEmail: sessionUser.email })
        .populate("listingId", "title price images status listingType")
        .sort({ createdAt: -1 })
        .lean(),
      Enquiry.find({ buyerEmail: sessionUser.email })
        .populate("listingId", "title price images status listingType sellerName")
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    return NextResponse.json(
      {
        success: true,
        data: {
          user: sessionUser,
          myListings: JSON.parse(JSON.stringify(myListings)),
          receivedEnquiries: JSON.parse(JSON.stringify(receivedEnquiries)),
          sentEnquiries: JSON.parse(JSON.stringify(sentEnquiries)),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Dashboard GET error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load dashboard." },
      { status: 500 }
    );
  }
}
