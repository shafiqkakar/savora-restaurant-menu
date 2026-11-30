
import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { auth } from "@/lib/better-auth";

export async function POST(request: Request) {
  try {
    // Verify customer session
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user?.id) {
      return NextResponse.json(
        {
          success: false,
          message: "Please login to cancel your order.",
        },
        {
          status: 401,
          headers: {
            "Cache-Control": "no-store",
          },
        }
      );
    }

    // Read request body safely
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid JSON request body.",
        },
        { status: 400 }
      );
    }

    if (
      typeof body !== "object" ||
      body === null ||
      Array.isArray(body)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request data.",
        },
        { status: 400 }
      );
    }

    const orderId = Number(
      (body as { orderId?: unknown }).orderId
    );

    if (!Number.isSafeInteger(orderId) || orderId <= 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid order ID.",
        },
        { status: 400 }
      );
    }

    // Customer can cancel only their own Pending order
    const updatedOrders = await sql`
      UPDATE orders
      SET status = 'Cancelled'
      WHERE id = ${orderId}
        AND user_id = ${session.user.id}
        AND status = 'Pending'
      RETURNING id, status
    `;

    if (updatedOrders.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Order not found or it can no longer be cancelled. Only Pending orders can be cancelled.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Your order has been cancelled successfully.",
      order: updatedOrders[0],
    });
  } catch (error) {
    console.error("Cancel order error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to cancel your order. Please try again.",
      },
      { status: 500 }
    );
  }
}
