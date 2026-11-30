
import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { requireAdmin } from "@/lib/authorization";

type MenuItemData = {
  name?: unknown;
  price?: unknown;
  description?: unknown;
  image_url?: unknown;
  category?: unknown;
  is_available?: unknown;
};

function isObject(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

async function readJson(request: Request): Promise<unknown | null> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

function validateMenuItem(body: unknown) {
  if (!isObject(body)) {
    return {
      valid: false as const,
      message: "Invalid request data.",
    };
  }

  const data = body as MenuItemData;

  const name =
    typeof data.name === "string" ? data.name.trim() : "";

  const price = Number(data.price);

  const description =
    typeof data.description === "string"
      ? data.description.trim()
      : "";

  const image_url =
    typeof data.image_url === "string"
      ? data.image_url.trim()
      : "";

  const category =
    typeof data.category === "string" && data.category.trim()
      ? data.category.trim()
      : "Uncategorized";

  const letterCount = (name.match(/\p{L}/gu) || []).length;

  if (letterCount < 3 || name.length > 100) {
    return {
      valid: false as const,
      message:
        "Dish name must contain at least 3 letters and cannot exceed 100 characters.",
    };
  }

  if (!Number.isFinite(price) || price <= 0 || price > 10000000) {
    return {
      valid: false as const,
      message: "Please enter a valid price greater than zero.",
    };
  }

  if (description.length > 1000) {
    return {
      valid: false as const,
      message: "Description cannot exceed 1000 characters.",
    };
  }

  if (category.length > 100) {
    return {
      valid: false as const,
      message: "Category cannot exceed 100 characters.",
    };
  }

  if (image_url) {
    if (image_url.length > 2048) {
      return {
        valid: false as const,
        message: "Image URL is too long.",
      };
    }

    try {
      const parsedUrl = new URL(image_url);

      const isAllowedHost =
        parsedUrl.hostname === "res.cloudinary.com" ||
        parsedUrl.hostname === "themealdb.com" ||
        parsedUrl.hostname.endsWith(".themealdb.com");

      if (
        parsedUrl.protocol !== "https:" ||
        !isAllowedHost ||
        parsedUrl.username ||
        parsedUrl.password ||
        parsedUrl.port
      ) {
        throw new Error("Invalid image URL");
      }
    } catch {
      return {
        valid: false as const,
        message:
          "Please select a valid TheMealDB or Cloudinary image URL.",
      };
    }
  }

  if (
    data.is_available !== undefined &&
    typeof data.is_available !== "boolean"
  ) {
    return {
      valid: false as const,
      message: "Availability must be true or false.",
    };
  }

  return {
    valid: true as const,
    name,
    price,
    description,
    image_url: image_url || null,
    category,
    is_available: data.is_available,
  };
}

// GET: Public menu
export async function GET() {
  try {
    const menuItems = await sql`
      SELECT
        id,
        name,
        price,
        description,
        image_url,
        category,
        is_available
      FROM menu_items
      ORDER BY id DESC
    `;

    return NextResponse.json(
      {
        success: true,
        menuItems,
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("GET menu error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to load menu items.",
      },
      { status: 500 }
    );
  }
}

// POST: Add menu item (Admin only)
export async function POST(request: Request) {
  try {
    const authError = await requireAdmin(request);

    if (authError) {
      return authError;
    }

    const body = await readJson(request);

    if (body === null) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid JSON request body.",
        },
        { status: 400 }
      );
    }

    const validation = validateMenuItem(body);

    if (!validation.valid) {
      return NextResponse.json(
        {
          success: false,
          message: validation.message,
        },
        { status: 400 }
      );
    }

    const result = await sql`
      INSERT INTO menu_items
        (
          name,
          price,
          description,
          image_url,
          category,
          is_available
        )
      VALUES (
        ${validation.name},
        ${validation.price},
        ${validation.description},
        ${validation.image_url},
        ${validation.category},
        ${validation.is_available ?? true}
      )
      RETURNING
        id,
        name,
        price,
        description,
        image_url,
        category,
        is_available
    `;

    return NextResponse.json(
      {
        success: true,
        message: "Menu item added successfully.",
        menuItem: result[0],
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST menu error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to add menu item.",
      },
      { status: 500 }
    );
  }
}

// PUT: Update menu item (Admin only)
export async function PUT(request: Request) {
  try {
    const authError = await requireAdmin(request);

    if (authError) {
      return authError;
    }

    const body = await readJson(request);

    if (!isObject(body)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid JSON request body.",
        },
        { status: 400 }
      );
    }

    const id = Number(body.id);

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Valid menu item ID is required.",
        },
        { status: 400 }
      );
    }

    // Availability-only update
    const availabilityOnly =
      body.name === undefined &&
      body.price === undefined &&
      body.description === undefined &&
      body.image_url === undefined &&
      body.category === undefined;

    if (availabilityOnly) {
      if (typeof body.is_available !== "boolean") {
        return NextResponse.json(
          {
            success: false,
            message: "Availability must be true or false.",
          },
          { status: 400 }
        );
      }

      const result = await sql`
        UPDATE menu_items
        SET is_available = ${body.is_available}
        WHERE id = ${id}
        RETURNING
          id,
          name,
          price,
          description,
          image_url,
          category,
          is_available
      `;

      if (result.length === 0) {
        return NextResponse.json(
          {
            success: false,
            message: "Menu item not found.",
          },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        message: "Dish availability updated successfully.",
        menuItem: result[0],
      });
    }

    // Complete menu item update
    const validation = validateMenuItem(body);

    if (!validation.valid) {
      return NextResponse.json(
        {
          success: false,
          message: validation.message,
        },
        { status: 400 }
      );
    }

    const result = await sql`
      UPDATE menu_items
      SET
        name = ${validation.name},
        price = ${validation.price},
        description = ${validation.description},
        image_url = ${validation.image_url},
        category = ${validation.category},
        is_available = COALESCE(
          ${validation.is_available ?? null},
          is_available
        )
      WHERE id = ${id}
      RETURNING
        id,
        name,
        price,
        description,
        image_url,
        category,
        is_available
    `;

    if (result.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Menu item not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Menu item updated successfully.",
      menuItem: result[0],
    });
  } catch (error) {
    console.error("PUT menu error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to update menu item.",
      },
      { status: 500 }
    );
  }
}

// DELETE: Remove menu item (Admin only)
export async function DELETE(request: Request) {
  try {
    const authError = await requireAdmin(request);

    if (authError) {
      return authError;
    }

    const body = await readJson(request);

    if (!isObject(body)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid JSON request body.",
        },
        { status: 400 }
      );
    }

    const id = Number(body.id);

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Valid menu item ID is required.",
        },
        { status: 400 }
      );
    }

    const result = await sql`
      DELETE FROM menu_items
      WHERE id = ${id}
      RETURNING id
    `;

    if (result.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Menu item not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Menu item deleted successfully.",
    });
  } catch (error) {
    console.error("DELETE menu error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to delete menu item.",
      },
      { status: 500 }
    );
  }
}
