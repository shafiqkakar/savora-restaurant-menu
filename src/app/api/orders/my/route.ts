
import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { auth } from "@/lib/better-auth";

export async function GET(request: Request) {
  try {
    // Check customer session.
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user?.id) {
      return NextResponse.json(
        {
          success: false,
          message: "Please login to view your orders.",
        },
        {
          status: 401,
          headers: {
            "Cache-Control": "no-store",
          },
        }
      );
    }

    // Fetch only orders belonging to the logged-in customer.
    const orders = await sql`
      SELECT
        o.id,
        o.total_amount,
        o.status,
        o.payment_method,
        o.payment_status,
        o.created_at,

        COALESCE(
          (
            SELECT json_agg(
              json_build_object(
                'id', oi.id,
                'item_name', oi.item_name,
                'quantity', oi.quantity,
                'price', oi.price
              )
              ORDER BY oi.id
            )
            FROM order_items oi
            WHERE oi.order_id = o.id
          ),
          '[]'::json
        ) AS items

      FROM orders o
      WHERE o.user_id = ${session.user.id}
      ORDER BY o.created_at DESC, o.id DESC
    `;

    return NextResponse.json(
      {
        success: true,
        orders,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "private, no-store",
        },
      }
    );
  } catch (error) {
    console.error("Customer orders error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch your orders.",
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
