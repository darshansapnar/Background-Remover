import { Webhook } from 'svix';
import { headers } from 'next/headers';
import { WebhookEvent } from '@clerk/nextjs/server';
import { supabaseAdmin } from '@/lib/db/supabase';

export async function POST(req: Request) {
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;

  if (!WEBHOOK_SECRET) {
    console.error('CLERK_WEBHOOK_SECRET is not set');
    return new Response('Error: Please add CLERK_WEBHOOK_SECRET from Clerk Dashboard to .env or .env.local', {
      status: 500,
    });
  }

  // Get the headers
  const headerPayload = await headers();
  const svix_id = headerPayload.get('svix-id');
  const svix_timestamp = headerPayload.get('svix-timestamp');
  const svix_signature = headerPayload.get('svix-signature');

  // If there are no headers, error out
  if (!svix_id || !svix_timestamp || !svix_signature) {
    return new Response('Error: Missing svix headers', {
      status: 400,
    });
  }

  // Get the body
  const payload = await req.json();
  const body = JSON.stringify(payload);

  // Create a new Svix instance with your secret.
  const wh = new Webhook(WEBHOOK_SECRET);

  let evt: WebhookEvent;

  // Verify the payload with the headers
  try {
    evt = wh.verify(body, {
      'svix-id': svix_id,
      'svix-timestamp': svix_timestamp,
      'svix-signature': svix_signature,
    }) as WebhookEvent;
  } catch (err) {
    console.error('Error verifying webhook:', err);
    return new Response('Error: Verification failed', {
      status: 400,
    });
  }

  const { id } = evt.data;
  const eventType = evt.type;

  console.log(`Webhook received: ${eventType} for ID ${id}`);

  // Handle user.created event
  if (eventType === 'user.created') {
    const { email_addresses, first_name, last_name } = evt.data;
    const email = email_addresses?.[0]?.email_address;
    const name = [first_name, last_name].filter(Boolean).join(' ') || 'User';

    if (!email) {
      return new Response('Error: No email address found', { status: 400 });
    }

    try {
      // 1. Insert user
      const { error: userError } = await supabaseAdmin
        .from('users')
        .insert({
          id,
          email,
          name,
        });

      if (userError) throw userError;

      // 2. Insert credits (5 free credits)
      const { error: creditError } = await supabaseAdmin
        .from('credits')
        .insert({
          user_id: id,
          balance: 5,
        });

      if (creditError) throw creditError;

      // 3. Log transaction
      const { error: txError } = await supabaseAdmin
        .from('credit_transactions')
        .insert({
          user_id: id,
          amount: 5,
          type: 'SIGNUP_BONUS',
          description: 'Sign-up bonus free credits',
        });

      if (txError) throw txError;

      console.log(`User created and credited in Supabase DB: ${id}`);
    } catch (dbError) {
      console.error('Database insertion failed on user.created webhook:', dbError);
      return new Response('Database operation failed', { status: 500 });
    }
  }

  // Handle user.updated event
  if (eventType === 'user.updated') {
    const { email_addresses, first_name, last_name } = evt.data;
    const email = email_addresses?.[0]?.email_address;
    const name = [first_name, last_name].filter(Boolean).join(' ') || 'User';

    try {
      const { error: userError } = await supabaseAdmin
        .from('users')
        .update({
          email,
          name,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id);

      if (userError) throw userError;
      console.log(`User updated in Supabase DB: ${id}`);
    } catch (dbError) {
      console.error('Database update failed on user.updated webhook:', dbError);
      return new Response('Database operation failed', { status: 500 });
    }
  }

  // Handle user.deleted event
  if (eventType === 'user.deleted') {
    try {
      const { error: userError } = await supabaseAdmin
        .from('users')
        .delete()
        .eq('id', id);

      if (userError) throw userError;
      console.log(`User deleted from Supabase DB: ${id}`);
    } catch (dbError) {
      console.error('Database deletion failed on user.deleted webhook:', dbError);
      return new Response('Database operation failed', { status: 500 });
    }
  }

  return new Response('Webhook processed successfully', { status: 200 });
}
