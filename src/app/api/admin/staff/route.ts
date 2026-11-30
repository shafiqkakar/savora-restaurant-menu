
import { NextResponse } from "next/server";
import { auth } from "@/lib/better-auth";
import { requireAdmin } from "@/lib/authorization";

export async function POST(request: Request) {
  const denied = await requireAdmin(request);

  if (denied) {
    return denied;
  }

  try {
    const body = await request.json();

    const name =
      typeof body.name === "string" ? body.name.trim() : "";

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    const password =
      typeof body.password === "string" ? body.password : "";

    if (name.length < 2 || name.length > 80) {
      return NextResponse.json(
        { success: false, message: "Name must be 2–80 characters." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid email." },
        { status: 400 }
      );
    }

    if (password.length < 10 || password.length > 128) {
      return NextResponse.json(
        { success: false, message: "Password must be 10–128 characters." },
        { status: 400 }
      );
    }

    const newUser = await auth.api.createUser({
      body: {
        name,
        email,
        password,
        role: "waiter",
      },
      headers: request.headers,
    });

    return NextResponse.json({
      success: true,
      message: "Waiter account created successfully.",
      user: {
        id: newUser.user.id,
        name: newUser.user.name,
        email: newUser.user.email,
        role: newUser.user.role,
      },
    });
  } catch (error) {
    console.error("Staff creation error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to create staff account. Check the details.",
      },
      { status: 400 }
    );
  }
}
