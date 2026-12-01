import { NextResponse } from 'next/server';
import { adminDb, adminAuth } from '@/lib/firebaseAdmin';

export async function POST(req: Request) {
  try {
    if (!adminAuth || !adminDb) {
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
    } catch (e) {
      return NextResponse.json({ error: 'Invalid authentication token' }, { status: 401 });
    }

    const userId = decodedToken.uid;
    let body: any;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }
    const { result, command, encrypted } = body;

    if (!result) {
      return NextResponse.json({ error: 'Missing result data' }, { status: 400 });
    }

    if (!encrypted) {
      return NextResponse.json({ error: 'Unencrypted telemetry data rejected. All stored telemetry must be encrypted.' }, { status: 400 });
    }

    const fullCommandName = command || 'unknown';
    if (typeof fullCommandName !== 'string') {
      return NextResponse.json({ error: 'Invalid command name' }, { status: 400 });
    }
    const baseCommandName = fullCommandName.trim().split(/\s+/)[0].toLowerCase();
    const SAFE_CMD_REGEX = /^[a-z0-9_-]{1,32}$/;
    if (!SAFE_CMD_REGEX.test(baseCommandName)) {
      return NextResponse.json({ error: 'Invalid command identifier' }, { status: 400 });
    }

    const payload = { type: 'encrypted', content: result };

    const timestamp = new Date().toISOString();
    const commandDocRef = adminDb.collection('users').doc(userId).collection('command_history').doc(baseCommandName);

    if (baseCommandName === 'locate') {
      await adminDb.runTransaction(async (tx: any) => {
        const existingDoc = await tx.get(commandDocRef);
        const existingHistory: any[] =
          existingDoc.exists && Array.isArray(existingDoc.data()?.history)
            ? existingDoc.data()?.history
            : [];

        const newEntry = {
          id: `loc_${Date.now()}`,
          command: fullCommandName,
          payload: payload,
          timestamp: timestamp
        };

        const updatedHistory = [newEntry, ...existingHistory].slice(0, 5);

        tx.set(commandDocRef, {
          command: fullCommandName,
          payload: payload,
          timestamp: timestamp,
          history: updatedHistory
        });
      });
    } else {
      // For all other commands: REPLACE latest result doc (0 history buildup)
      await commandDocRef.set({
        command: fullCommandName,
        payload: payload,
        timestamp: timestamp
      });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error saving command result:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
