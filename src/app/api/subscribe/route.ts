import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const subscribeSchema = z.object({
  email: z.string().email(),
  serviceIds: z.array(z.string()).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const data = subscribeSchema.parse(body);

    const existing = await prisma.subscription.findUnique({
      where: { email: data.email },
    });

    if (existing) {
      if (existing.verified) {
        return NextResponse.json({ error: "Email already subscribed" }, { status: 400 });
      }
      // Update existing unverified subscription
      await prisma.subscription.update({
        where: { email: data.email },
        data: { services: data.serviceIds || [] },
      });
      return NextResponse.json({ success: true, message: "Subscription updated. Please check your email to confirm." });
    }

    await prisma.subscription.create({
      data: {
        email: data.email,
        services: data.serviceIds || [],
      },
    });

    // TODO: Send verification email
    // For now, just return success

    return NextResponse.json({ success: true, message: "Subscription created. Please check your email to confirm." });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to subscribe" }, { status: 500 });
  }
}