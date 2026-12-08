import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/model/User";
import {
  createSessionToken,
  hashPassword,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const { name, email, password, campusLocation, contactPreferences, phone, bio } =
      await req.json();

    if (!name?.trim() || !email?.trim() || !password) {
      return NextResponse.json(
        { success: false, message: "Name, email, and password are required." },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return NextResponse.json(
        { success: false, message: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const userPayload = {
      name: name.trim(),
      email: normalizedEmail,
      passwordHash: hashPassword(password),
      campusLocation: campusLocation?.trim() || "",
      contactPreferences: contactPreferences || "Email",
      phone: phone?.trim() || "",
      bio: bio?.trim() || "",
    };

    let user;
    try {
      user = await User.create(userPayload);
    } catch (createErr: any) {
      // Drop stale firebaseUid_1 unique index from earlier schema if present
      if (
        createErr?.code === 11000 &&
        (createErr?.keyPattern?.firebaseUid !== undefined ||
          String(createErr?.message || "").includes("firebaseUid_1"))
      ) {
        await User.collection.dropIndex("firebaseUid_1").catch(() => {});
        user = await User.create(userPayload);
      } else {
        throw createErr;
      }
    }

    const token = createSessionToken({ name: user.name, email: user.email });
    const response = NextResponse.json(
      {
        success: true,
        message: "Account created successfully.",
        data: {
          name: user.name,
          email: user.email,
          campusLocation: user.campusLocation,
          contactPreferences: user.contactPreferences,
          phone: user.phone,
          bio: user.bio,
        },
      },
      { status: 201 }
    );

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to create account." },
      { status: 500 }
    );
  }
}
