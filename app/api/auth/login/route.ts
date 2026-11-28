import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import User from '@/models/User';
import LoginAttempt from '@/models/LoginAttempt';
import { comparePassword, signToken } from '@/lib/auth';
import { MAX_FAILURES, WINDOW_MS, blockedFor, clientIp, tooManyMessage } from '@/lib/loginLimit';

async function recordFailure(key: string, now: Date) {
  await LoginAttempt.deleteOne({ key, windowStart: { $lt: new Date(now.getTime() - WINDOW_MS) } });
  await LoginAttempt.updateOne(
    { key },
    {
      $inc: { count: 1 },
      $setOnInsert: { windowStart: now, expiresAt: new Date(now.getTime() + WINDOW_MS) },
    },
    { upsert: true },
  );
}

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const ip = clientIp(req.headers.get('x-forwarded-for'));
    const emailKey = `email:${normalizedEmail}`;
    const keys = ip ? [emailKey, `ip:${ip}`] : [emailKey];
    const now = new Date();

    const records = await LoginAttempt.find({ key: { $in: keys } }).lean();
    const wait = Math.max(
      0,
      ...records.map((r) =>
        blockedFor(r, r.key.startsWith('ip:') ? MAX_FAILURES.ip : MAX_FAILURES.email, now),
      ),
    );
    if (wait > 0) {
      return NextResponse.json(
        { error: tooManyMessage(wait) },
        { status: 429, headers: { 'Retry-After': String(Math.ceil(wait / 1000)) } },
      );
    }

    const user = await User.findOne({ email: normalizedEmail });
    const isMatch = user ? await comparePassword(password, user.passwordHash) : false;
    if (!user || !isMatch) {
      await Promise.all(keys.map((key) => recordFailure(key, now)));
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }
    await LoginAttempt.deleteOne({ key: emailKey });

    const token = await signToken({
      userId: user._id.toString(),
      email: user.email,
    });

    const response = NextResponse.json({
      user: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
      },
    });

    response.cookies.set('expensi_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 30 * 24 * 60 * 60, // 30 days
    });

    return response;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Login failed';
    console.error('Error during login:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
