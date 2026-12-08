
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Favorite from "@/model/Favorite";
import mongoose from "mongoose";

// POST - Add product to favorites
export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const { userEmail, listingId } = await req.json();

    if (!userEmail || !listingId) {
      return NextResponse.json(
        {
          success: false,
          message: "Missing required fields",
        },
        { status: 400 }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(listingId)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid listing ID",
        },
        { status: 400 }
      );
    }

    // Check if favorite already exists
    const existingFavorite = await Favorite.findOne({
      userEmail,
      listingId,
    });

    if (existingFavorite) {
      return NextResponse.json(
        {
          success: false,
          message: "Already added to favorites",
        },
        { status: 409 }
      );
    }

    // Create new favorite
    const favorite = await Favorite.create({
      userEmail,
      listingId,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Added to favorites",
        data: favorite,
      },
      { status: 201 }
    );

  } catch (error: any) {
    console.error("Favorite POST error:", error);

    // Handle duplicate key error
    if (error.code === 11000) {
      return NextResponse.json(
        {
          success: false,
          message: "Already added to favorites",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Failed to add favorite",
      },
      { status: 500 }
    );
  }
}

// GET - Fetch all favorites of a user
export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const userEmail = req.nextUrl.searchParams.get("userEmail");

    if (!userEmail) {
      return NextResponse.json(
        {
          success: false,
          message: "User email is required",
        },
        { status: 400 }
      );
    }

    const favorites = await Favorite.find({ userEmail })
      .populate("listingId")
      .sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      data: favorites,
    });

  } catch (error) {
    console.error("Favorite GET error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch favorites",
      },
      { status: 500 }
    );
  }
}

// DELETE - Remove product from favorites
export async function DELETE(req: NextRequest) {
  try {
    await connectDB();

    const { userEmail, listingId, favoriteId } = await req.json();

    if (!userEmail || (!listingId && !favoriteId)) {
      return NextResponse.json(
        {
          success: false,
          message: "Missing required fields",
        },
        { status: 400 }
      );
    }

    let favorite = null;

    if (favoriteId && mongoose.Types.ObjectId.isValid(favoriteId)) {
      favorite = await Favorite.findOneAndDelete({
        _id: favoriteId,
        userEmail: userEmail.toLowerCase(),
      });
    } else if (listingId && mongoose.Types.ObjectId.isValid(listingId)) {
      favorite = await Favorite.findOneAndDelete({
        userEmail: userEmail.toLowerCase(),
        listingId,
      });
    } else {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid listing or favorite ID",
        },
        { status: 400 }
      );
    }

    if (!favorite) {
      return NextResponse.json(
        {
          success: false,
          message: "Favorite not found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Removed from favorites",
    });

  } catch (error) {
    console.error("Favorite DELETE error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to remove favorite",
      },
      { status: 500 }
    );
  }
}
