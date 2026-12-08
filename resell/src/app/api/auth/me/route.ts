import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/model/User";
import {
  createSessionToken,
  getCurrentUser,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";

export async function GET() {
  try {
    const sessionUser = await getCurrentUser();
    if (!sessionUser) {
      return NextResponse.json({ success: true, data: null }, { status: 200 });
    }

    await connectDB();
    const user = await User.findOne({ email: sessionUser.email })
      .select("-passwordHash")
      .lean();

    return NextResponse.json(
      {
        success: true,
        data: user ? JSON.parse(JSON.stringify(user)) : sessionUser,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get current user error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load profile." },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const sessionUser = await getCurrentUser();
    if (!sessionUser) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    await connectDB();
    const { name, campusLocation, contactPreferences, phone, bio } =
      await req.json();

    const updated = await User.findOneAndUpdate(
      { email: sessionUser.email },
      {
        ...(name?.trim() ? { name: name.trim() } : {}),
        campusLocation: campusLocation?.trim() ?? "",
        contactPreferences: contactPreferences || "Email",
        phone: phone?.trim() ?? "",
        bio: bio?.trim() ?? "",
      },
      { new: true, runValidators: true }
    )
      .select("-passwordHash")
      .lean();

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "User not found." },
        { status: 404 }
      );
    }

    const updatedObj = JSON.parse(JSON.stringify(updated));
    const response = NextResponse.json(
      { success: true, message: "Profile updated.", data: updatedObj },
      { status: 200 }
    );

    const token = createSessionToken({
      name: updatedObj.name,
      email: updatedObj.email,
    });
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("Update profile error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update profile." },
      { status: 500 }
    );
  }
}

