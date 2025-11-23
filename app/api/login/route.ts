import { NextResponse } from "next/server";
import pool from "@/lib/db";
import crypto from "crypto";

// Helper hash SHA256
const hashPassword = (password: string) => {
  return crypto.createHash("sha256").update(password).digest("hex");
};

export async function POST(req: Request) {
  try {
    const { username, password } = await req.json();

    const result = await pool.query(
      "SELECT * FROM users WHERE username = $1 LIMIT 1",
      [username]
    );

    if (result.rowCount === 0) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    const user = result.rows[0];

    // Hash input password dan cocokkan dengan DB
    const hashedInput = hashPassword(password);

    if (hashedInput !== user.password) {
      return NextResponse.json({ message: "Wrong password" }, { status: 401 });
    }

    return NextResponse.json({ message: "Login success", user: user.username });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}
