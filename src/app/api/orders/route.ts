
import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { auth } from "@/lib/better-auth";
import { requireAdminOrWaiter } from "@/lib/authorization";

interface OrderItemInput {
  menu_item_id: number;
  quantity: number;
}

interface MenuRow {
  id: number;
  name: string;
  price: number | string;
  is_available: boolean;
}

interface OrderItemToSave {
  menu_item_id: number;
  item_name: string;
  quantity: number;
  price: number;
}

const ORDER_STATUSES = [
  "Pending",
  "Preparing",
  "Ready",
  "Completed",
] as const;

type OrderStatus = (typeof ORDER_STATUSES)[number];

const PAYMENT_METHODS = [
  "Cash on Delivery",
  "Pay at Restaurant",
] as const;

async function readRequestBody(request: Request) {
  try {
    const body: unknown = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return null;
    }

    return body as Record<string, unknown>;
  } catch {
    return null;
  }
}

// =====================================
// POST: Place order (Customer only)
// =====================================

export async function POST(request: Request) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user?.id) {
      return NextResponse.json(
        {
          success: false,
          message: "Please login before placing an order.",
        },
        { status: 401 }
      );
    }

    if (session.user.role !== "user") {
      return NextResponse.json(
        {
          success: false,
          message: "Only customers can place orders.",
        },
        { status: 403 }
      );
    }

    const body = await readRequestBody(request);

    if (!body) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request data.",
        },
        { status: 400 }
      );
    }

    const phone =
      typeof body.phone === "string" ? body.phone.trim() : "";

    const address =
      typeof body.address === "string" ? body.address.trim() : "";

    const paymentMethod =
      typeof body.payment_method === "string"
        ? body.payment_method
        : "Cash on Delivery";

    if (
      phone.length < 7 ||
      phone.length > 30 ||
      address.length < 5 ||
      address.length > 1000
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide a valid phone number and address.",
        },
        { status: 400 }
      );
    }

    if (
      !(PAYMENT_METHODS as readonly string[]).includes(paymentMethod)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please select a valid payment method.",
        },
        { status: 400 }
      );
    }

    const items = body.items;

    if (
      !Array.isArray(items) ||
      items.length === 0 ||
      items.length > 50
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please add items to your order.",
        },
        { status: 400 }
      );
    }

    const quantities = new Map<number, number>();

    for (const rawItem of items) {
      if (
        !rawItem ||
        typeof rawItem !== "object" ||
        Array.isArray(rawItem)
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid cart item.",
          },
          { status: 400 }
        );
      }

      const item = rawItem as OrderItemInput;

      if (
        !Number.isSafeInteger(item.menu_item_id) ||
        item.menu_item_id <= 0 ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 20
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid menu item or quantity.",
          },
          { status: 400 }
        );
      }

      const newQuantity =
        (quantities.get(item.menu_item_id) || 0) + item.quantity;

      if (newQuantity > 20) {
        return NextResponse.json(
          {
            success: false,
            message: "Maximum quantity per dish is 20.",
          },
          { status: 400 }
        );
      }

      quantities.set(item.menu_item_id, newQuantity);
    }

    const itemIds = Array.from(quantities.keys());

    const menuRows = (await sql`
      SELECT id, name, price, is_available
      FROM menu_items
      WHERE id = ANY(${itemIds}::int[])
        AND is_available = TRUE
    `) as MenuRow[];

    if (menuRows.length !== itemIds.length) {
      return NextResponse.json(
        {
          success: false,
          message:
            "One or more dishes are unavailable. Please update your cart and try again.",
        },
        { status: 400 }
      );
    }

    const orderItems: OrderItemToSave[] = [];
    let totalInPaisa = 0;

    for (const item of menuRows) {
      const price = Number(item.price);
      const quantity = quantities.get(item.id) || 0;

      if (
        !item.is_available ||
        !Number.isFinite(price) ||
        price <= 0 ||
        quantity < 1
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid or unavailable menu item.",
          },
          { status: 400 }
        );
      }

      const priceInPaisa = Math.round(price * 100);

      if (!Number.isSafeInteger(priceInPaisa) || priceInPaisa <= 0) {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid menu item price.",
          },
          { status: 400 }
        );
      }

      totalInPaisa += priceInPaisa * quantity;

      orderItems.push({
        menu_item_id: item.id,
        item_name: item.name,
        quantity,
        price: priceInPaisa / 100,
      });
    }

    if (!Number.isSafeInteger(totalInPaisa) || totalInPaisa <= 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid order total.",
        },
        { status: 400 }
      );
    }

    const totalAmount = totalInPaisa / 100;

    const savedOrders = await sql`
      WITH new_order AS (
        INSERT INTO orders (
          user_id,
          customer_name,
          phone,
          address,
          total_amount,
          status,
          payment_method,
          payment_status
        )
        VALUES (
          ${session.user.id},
          ${session.user.name || "Customer"},
          ${phone},
          ${address},
          ${totalAmount},
          'Pending',
          ${paymentMethod},
          'Pending'
        )
        RETURNING id
      ),
      inserted_items AS (
        INSERT INTO order_items (
          order_id,
          menu_item_id,
          item_name,
          quantity,
          price
        )
        SELECT
          new_order.id,
          item.menu_item_id,
          item.item_name,
          item.quantity,
          item.price
        FROM new_order
        CROSS JOIN jsonb_to_recordset(
          ${JSON.stringify(orderItems)}::jsonb
        ) AS item(
          menu_item_id INTEGER,
          item_name VARCHAR(150),
          quantity INTEGER,
          price NUMERIC
        )
        RETURNING id
      )
      SELECT id FROM new_order
    `;

    if (!savedOrders || savedOrders.length === 0) {
      throw new Error("Order was not saved.");
    }

    return NextResponse.json(
      {
        success: true,
        message: "Your order has been placed successfully.",
        orderId: savedOrders[0].id,
        totalAmount,
        paymentMethod,
        paymentStatus: "Pending",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create order error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to place your order. Please try again.",
      },
      { status: 500 }
    );
  }
}

// =====================================
// GET: Fetch all orders
// Admin and Waiter
// =====================================

export async function GET(request: Request) {
  try {
    const authError = await requireAdminOrWaiter(request);

    if (authError) {
      return authError;
    }

    const orders = await sql`
      SELECT
        o.id,
        o.user_id,
        o.customer_name,
        o.phone,
        o.address,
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
                'order_id', oi.order_id,
                'menu_item_id', oi.menu_item_id,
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
      ORDER BY o.created_at DESC, o.id DESC
    `;

    return NextResponse.json(
      {
        success: true,
        orders,
      },
      {
        headers: {
          "Cache-Control": "private, no-store",
        },
      }
    );
  } catch (error) {
    console.error("Fetch orders error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch orders.",
      },
      { status: 500 }
    );
  }
}

// =====================================
// PATCH: Update order status
// Admin: All valid statuses
// Waiter: Ready -> Completed only
// =====================================

export async function PATCH(request: Request) {
  try {
    const authError = await requireAdminOrWaiter(request);

    if (authError) {
      return authError;
    }

    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user?.id) {
      return NextResponse.json(
        {
          success: false,
          message: "Please login first.",
        },
        { status: 401 }
      );
    }

    const body = await readRequestBody(request);

    if (!body) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request data.",
        },
        { status: 400 }
      );
    }

    const orderId = Number(body.orderId);
    const statusValue = body.status;

    if (
      !Number.isSafeInteger(orderId) ||
      orderId <= 0 ||
      typeof statusValue !== "string" ||
      !(ORDER_STATUSES as readonly string[]).includes(statusValue)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid order ID or status.",
        },
        { status: 400 }
      );
    }

    const status = statusValue as OrderStatus;

    // Waiter can only change Ready orders to Completed.
    if (session.user.role === "waiter") {
      if (status !== "Completed") {
        return NextResponse.json(
          {
            success: false,
            message: "Waiters can only mark orders as Completed.",
          },
          { status: 403 }
        );
      }

      const completedOrders = await sql`
        UPDATE orders
        SET status = 'Completed'
        WHERE id = ${orderId}
          AND status = 'Ready'
        RETURNING id, status
      `;

      if (completedOrders.length === 0) {
        return NextResponse.json(
          {
            success: false,
            message: "Only Ready orders can be marked as Completed.",
          },
          { status: 403 }
        );
      }

      return NextResponse.json({
        success: true,
        message: "Order completed successfully.",
        order: completedOrders[0],
      });
    }

    // Admin can update any valid order status.
    const updatedOrders = await sql`
      UPDATE orders
      SET status = ${status}
      WHERE id = ${orderId}
      RETURNING id, status
    `;

    if (updatedOrders.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Order not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Order status updated successfully.",
      order: updatedOrders[0],
    });
  } catch (error) {
    console.error("Update order error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update order status.",
      },
      { status: 500 }
    );
  }
}
