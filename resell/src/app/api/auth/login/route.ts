import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/model/User";
import {
  createSessionToken,
  SESSION_COOKIE_NAME,
  verifyPassword,
} from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const { email, password } = await req.json();

    if (!email?.trim() || !password) {
      return NextResponse.json(
        { success: false, message: "Email and password are required." },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json(
        { success: false, message: "Invalid email or password." },
        { status: 401 }
      );
    }

    const token = createSessionToken({ name: user.name, email: user.email });
    const response = NextResponse.json(
      {
        success: true,
        message: "Signed in successfully.",
        data: {
          name: user.name,
          email: user.email,
          campusLocation: user.campusLocation,
          contactPreferences: user.contactPreferences,
          phone: user.phone,
          bio: user.bio,
        },
      },
      { status: 200 }
    );

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to sign in." },
      { status: 500 }
    );
  }
}
