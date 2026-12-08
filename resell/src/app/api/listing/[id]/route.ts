import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Listing from "@/model/Listing";
import mongoose from "mongoose";
import { getCurrentUser } from "@/lib/auth";

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await connectDB();

        const { id } = await params;

        // Check whether the ID is valid
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid listing ID"
                },
                { status: 400 }
            );
        }

        // Find listing using MongoDB ID
        const listing = await Listing.findById(id);

        // Check whether listing exists
        if (!listing) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Listing not found"
                },
                { status: 404 }
            );
        }

        return NextResponse.json(
            {
                success: true,
                data: listing
            },
            { status: 200 }
        );

    } catch (error) {
        console.error("Fetch single listing error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to fetch listing"
            },
            { status: 500 }
        );
    }
}



export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await connectDB();

        const { id } = await params;

        // Validate MongoDB ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid listing ID"
                },
                { status: 400 }
            );
        }

        const sessionUser = await getCurrentUser();
        if (!sessionUser) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Authentication required"
                },
                { status: 401 }
            );
        }

        const existing = await Listing.findById(id);

        if (!existing) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Listing not found"
                },
                { status: 404 }
            );
        }

        const isOwner =
            existing.sellerEmail?.toLowerCase() === sessionUser.email.toLowerCase();

        if (!isOwner) {
            return NextResponse.json(
                {
                    success: false,
                    message: "You can only edit your own listings"
                },
                { status: 403 }
            );
        }

        const body = await request.json();

        // Update listing
        const updatedListing = await Listing.findByIdAndUpdate(
            id,
            body,
            {
                new: true,
                runValidators: true
            }
        );

        return NextResponse.json(
            {
                success: true,
                message: "Listing updated successfully",
                data: updatedListing
            },
            { status: 200 }
        );

    } catch (error) {
        console.error("Update listing error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to update listing"
            },
            { status: 500 }
        );
    }
}


export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try{

        await connectDB();

        const { id } = await params;

        if(!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid listing ID"
                },
                { status: 400 }
            );
        }

        const sessionUser = await getCurrentUser();
        if (!sessionUser) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Authentication required"
                },
                { status: 401 }
            );
        }

        const existing = await Listing.findById(id);

        if (!existing) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Listing not found"
                },
                { status: 404 }
            );
        }

        const isOwner =
            existing.sellerEmail?.toLowerCase() === sessionUser.email.toLowerCase();

        if (!isOwner) {
            return NextResponse.json(
                {
                    success: false,
                    message: "You can only delete your own listings"
                },
                { status: 403 }
            );
        }

        const deletedListing = await Listing.findByIdAndDelete(id);

        return NextResponse.json(
            {
                success: true,
                message: "Listing deleted successfully",
                data: deletedListing
            },
            { status: 200 }
        );  

    }
    catch(err){
        console.error("Delete listing error:", err);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to delete listing",
            },
            { status: 500 }
        );
    }
}