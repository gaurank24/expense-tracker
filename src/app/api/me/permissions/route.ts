import { NextResponse } from "next/server";
import { getPermissionContext } from "@/features/rbac/server";

export async function GET() {
  const context = await getPermissionContext();
  if (!context) return NextResponse.json({ roleSlug: null, permissions: [] }, { status: 401 });
  return NextResponse.json(context);
}
