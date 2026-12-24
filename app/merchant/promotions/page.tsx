import { redirect } from 'next/navigation';

// Sales are managed on the Campaigns page.
export default function Page() {
  redirect('/merchant/campaigns');
}
