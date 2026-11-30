
import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { requireAdmin } from "@/lib/authorization";

export const runtime = "nodejs";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const MAX_FILE_SIZE = 5 * 1024 * 1024;

function getImageType(buffer: Buffer): string | null {
  // JPEG
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return "image/jpeg";
  }

  // PNG
  if (
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(
      Buffer.from([
        0x89, 0x50, 0x4e, 0x47,
        0x0d, 0x0a, 0x1a, 0x0a,
      ])
    )
  ) {
    return "image/png";
  }

  // WebP
  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }

  return null;
}

export async function POST(request: Request) {
  try {
    // Verify Better Auth admin session
    const authError = await requireAdmin(request);

    if (authError) {
      return authError;
    }

    // Check Cloudinary configuration
    if (
      !process.env.CLOUDINARY_CLOUD_NAME ||
      !process.env.CLOUDINARY_API_KEY ||
      !process.env.CLOUDINARY_API_SECRET
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Image upload service is not configured.",
        },
        { status: 500 }
      );
    }

    // Read form data
    let formData: FormData;

    try {
      formData = await request.formData();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid upload request.",
        },
        { status: 400 }
      );
    }

    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        {
          success: false,
          message: "No image file provided.",
        },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          success: false,
          message: "Image must be between 1 byte and 5 MB.",
        },
        { status: 400 }
      );
    }

    // Read and verify actual image content
    const buffer = Buffer.from(await file.arrayBuffer());

    const actualType = getImageType(buffer);

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (
      !actualType ||
      !allowedTypes.includes(actualType) ||
      file.type !== actualType
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Only valid JPG, PNG and WebP images are allowed.",
        },
        { status: 400 }
      );
    }

    // Upload verified image to Cloudinary
    const result = await new Promise<{ secure_url: string }>(
      (resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: "savora/menu",
            resource_type: "image",
            allowed_formats: ["jpg", "png", "webp"],
            transformation: [
              {
                width: 1200,
                height: 1200,
                crop: "limit",
              },
            ],
          },
          (error, uploadResult) => {
            if (error || !uploadResult) {
              reject(
                error || new Error("Cloudinary upload failed.")
              );
              return;
            }

            resolve({
              secure_url: uploadResult.secure_url,
            });
          }
        );

        stream.end(buffer);
      }
    );

    return NextResponse.json({
      success: true,
      image_url: result.secure_url,
      message: "Image uploaded successfully.",
    });
  } catch (error) {
    console.error("Cloudinary upload error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Image upload failed. Please try again.",
      },
      { status: 500 }
    );
  }
}
