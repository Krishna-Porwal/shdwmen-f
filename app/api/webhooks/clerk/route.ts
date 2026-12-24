import { NextResponse } from 'next/server';
import { Webhook } from 'svix';

export async function POST(req: Request) {
  try {
    const body = await req.text();
    const sigHeader = req.headers.get('svix-id');
    const tsHeader = req.headers.get('svix-timestamp');
    const sigHeader2 = req.headers.get('svix-signature');

    if (!sigHeader || !tsHeader || !sigHeader2) {
      console.warn('Missing Svix headers');
      return NextResponse.json({ success: true }); // Allow webhook to pass through
    }

    // Verify webhook signature (optional, requires CLERK_WEBHOOK_SECRET)
    const webhookSecret = process.env.CLERK_WEBHOOK_SECRET;
    if (webhookSecret) {
      try {
        const wh = new Webhook(webhookSecret);
        const evt = wh.verify(body, {
          'svix-id': sigHeader,
          'svix-timestamp': tsHeader,
          'svix-signature': sigHeader2,
        }) as any;

        const { type, data } = evt;
        console.log('✓ Webhook verified:', type);

        // Sync user data with backend database
        if (type === 'user.created' || type === 'user.updated') {
          const { id, email_addresses, first_name, last_name, image_url, public_metadata } = data;
          const primaryEmail = email_addresses?.find((e: any) => e.primary)?.email_address;
          const role = (public_metadata as any)?.role || 'customer';

          console.log('Syncing user with backend:', {
            clerkId: id,
            email: primaryEmail,
            firstName: first_name,
            lastName: last_name,
            role,
          });

          const backendApiBase = process.env.NEXT_PUBLIC_API_URL;
          const backendSecret = process.env.BACKEND_SECRET;

          if (!backendApiBase || backendApiBase.trim() === '') {
            console.error('Missing NEXT_PUBLIC_API_URL for Clerk webhook user sync');
          } else if (!backendSecret || backendSecret.trim() === '') {
            console.error('Missing BACKEND_SECRET for Clerk webhook user sync');
          } else {
            // Call your backend API to sync user
            await fetch(`${backendApiBase.replace(/\/+$/, '').replace(/\/api$/, '')}/api/users/sync`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${backendSecret}`,
              },
              body: JSON.stringify({
                clerkId: id,
                email: primaryEmail,
                firstName: first_name,
                lastName: last_name,
                imageUrl: image_url,
                role,
              }),
            }).catch((err) => {
              console.error('Error syncing user with backend:', err);
            });
          }
        }

        if (type === 'user.deleted') {
          const { id } = data;
          console.log('User deleted:', id);
        }

        return NextResponse.json({ success: true });
      } catch (err) {
        console.error('Webhook verification failed:', err);
        return NextResponse.json({ error: 'Verification failed' }, { status: 400 });
      }
    } else {
      // If no secret, just log the event
      const evt = JSON.parse(body);
      const { type, data } = evt;
      console.log('Webhook event (unverified):', type);
      return NextResponse.json({ success: true });
    }
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: 'Webhook error' }, { status: 400 });
  }
}
