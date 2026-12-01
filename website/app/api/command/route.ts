import { NextResponse } from 'next/server';
import { adminMessaging, adminDb, adminAuth } from '@/lib/firebaseAdmin';
import admin from 'firebase-admin';

const RATE_WINDOW_MS = 60_000;
const MAX_COMMANDS_PER_MIN = 10;
const rateLimitMap = new Map<string, number[]>();

function checkRateLimit(uid: string): boolean {
  const now = Date.now();
  const timestamps = (rateLimitMap.get(uid) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (timestamps.length >= MAX_COMMANDS_PER_MIN) {
    rateLimitMap.set(uid, timestamps);
    return false;
  }
  timestamps.push(now);
  rateLimitMap.set(uid, timestamps);
  return true;
}

export async function POST(req: Request) {
  try {
    if (!adminAuth || !adminDb || !adminMessaging) {
      return NextResponse.json({ error: 'Firebase Admin environment not configured' }, { status: 500 });
    }

    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.split('Bearer ')[1];
    let decodedToken;
    try {
      decodedToken = await adminAuth.verifyIdToken(token, true);
    } catch {
      return NextResponse.json({ error: 'Invalid authentication token' }, { status: 401 });
    }

    const userId = decodedToken.uid;
    if (!checkRateLimit(userId)) {
      return NextResponse.json({ error: 'Rate limit exceeded. Please wait before sending more commands.' }, { status: 429 });
    }

    let body: { command?: unknown; encrypted?: unknown };
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
    }

    const { command, encrypted } = body;

    if (typeof command !== 'string' || !command.trim() || command.length > 4096) {
      return NextResponse.json({ error: 'Missing or invalid command' }, { status: 400 });
    }

    if (encrypted !== true) {
      return NextResponse.json({ error: 'Unencrypted commands are not supported' }, { status: 400 });
    }

    const userDocRef = adminDb.collection('users').doc(userId);
    const userDoc = await userDocRef.get();

    if (!userDoc.exists) {
      return NextResponse.json({ error: 'User device not found in database' }, { status: 404 });
    }

    const fcmToken = userDoc.data()?.fcmToken;
    if (!fcmToken) {
      return NextResponse.json({ error: 'User does not have an FCM token registered' }, { status: 400 });
    }

    const message = {
      data: {
        encryptedCommand: command,
      },
      token: fcmToken,
      android: {
        priority: 'high' as const,
        ttl: 60_000,
      },
    };

    try {
      const response = await adminMessaging.send(message);
      return NextResponse.json({ success: true, messageId: response });
    } catch (sendErr: unknown) {
      const code = (sendErr as { code?: string })?.code;
      if (code === 'messaging/registration-token-not-registered' || code === 'messaging/invalid-registration-token') {
        await userDocRef.update({ fcmToken: admin.firestore.FieldValue.delete() });
        return NextResponse.json(
          { error: 'Device FCM token expired. Please reopen Veto on your phone to re-sync.' },
          { status: 410 }
        );
      }
      throw sendErr;
    }
  } catch (error: unknown) {
    console.error('Error sending command:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
