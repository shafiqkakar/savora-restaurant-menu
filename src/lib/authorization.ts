
import { NextResponse } from "next/server";
import { auth } from "@/lib/better-auth";

type AllowedRole = "admin" | "waiter";

async function requireRole(
  request: Request,
  allowedRoles: AllowedRole[]
): Promise<NextResponse | null> {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user?.id) {
      return NextResponse.json(
        {
          success: false,
          message: "Please login first.",
        },
        {
          status: 401,
          headers: {
            "Cache-Control": "no-store",
          },
        }
      );
    }

    if (!allowedRoles.includes(session.user.role as AllowedRole)) {
      return NextResponse.json(
        {
          success: false,
          message: "You are not authorized to perform this action.",
        },
        {
          status: 403,
          headers: {
            "Cache-Control": "no-store",
          },
        }
      );
    }

    return null;
  } catch (error) {
    console.error("Role authorization error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to verify your permissions.",
      },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }
}

export async function requireAdmin(request: Request) {
  return requireRole(request, ["admin"]);
}

export async function requireWaiter(request: Request) {
  return requireRole(request, ["waiter"]);
}

export async function requireAdminOrWaiter(request: Request) {
  return requireRole(request, ["admin", "waiter"]);
}
