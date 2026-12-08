import { NextResponse } from "next/server";

import connectDB from "@/lib/db";
import Listing from "@/model/Listing";
import {
    buildListingFilter,
    getListingSortOption,
    sortByRelevance,
} from "@/lib/listings";

export async function POST(request: Request) {
    try {

        await connectDB();

        const body = await request.json();

        const listing = await Listing.create(body);

        return NextResponse.json(
            {
                success: true,
                message: "listing created successfully",
                data: listing
            },
            { status: 201 }
        )

    } catch (error) {
        console.error("Create listing error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to create listing",
            },
            { status: 500 }
        );
    }
}


export async function GET(request: Request) {
    try {
        await connectDB();

        const { searchParams } = new URL(request.url);

        const search = searchParams.get("search") || undefined;
        const category = searchParams.get("category") || undefined;
        const condition = searchParams.get("condition") || undefined;
        const listingType = searchParams.get("listingType") || undefined;
        const minPrice = searchParams.get("minPrice") || undefined;
        const maxPrice = searchParams.get("maxPrice") || undefined;
        const sort = searchParams.get("sort") || undefined;
        const includeSold = searchParams.get("includeSold") === "true";

        const filter = buildListingFilter({
            search,
            category,
            condition,
            listingType,
            minPrice,
            maxPrice,
            includeSold,
        });

        const sortOption = getListingSortOption(sort);
        let listings = await Listing.find(filter).sort(sortOption).lean();

        if (sort === "relevance" && search) {
            listings = sortByRelevance(listings, search);
        }

        return NextResponse.json(
            {
                success: true,
                count: listings.length,
                data: listings
            },
            { status: 200 }
        );

    } catch (error) {
        console.error("Fetch listings error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to fetch listings"
            },
            { status: 500 }
        );
    }
}
