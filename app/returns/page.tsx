import type { Metadata } from 'next';
import PolicyPage from '@/components/PolicyPage';

export const metadata: Metadata = { title: "7-Day Return Policy | SHDWMEN" };

const sections = [
  {
    heading: "What can be returned",
    points: [
      "Items that are unworn, unwashed and undamaged, with their original tags and packaging.",
      "Items that arrive damaged, faulty or different from what you ordered.",
      "We offer returns only. We do not offer exchanges; to get another size, return the item and place a new order.",
    ],
  },
  {
    heading: "How to return",
    points: [
      "Sign in, open My Orders and choose Request a return on the delivered order, within 7 days of delivery.",
      "Tell us which items and why. Add a photo link or details if something is damaged.",
      "We will reply in Messages with the pickup or sending instructions. Please do not send anything before that.",
    ],
  },
  {
    heading: "Refunds",
    points: [
      "Your refund starts after we receive and check the items.",
      "Online payments are refunded to the original payment method, usually within 7 to 14 business days.",
      "For cash on delivery orders we will ask for your UPI ID or bank details in Messages.",
    ],
  },
  {
    heading: "Cancelling",
    points: [
      "You can cancel from My Orders before the order is dispatched.",
      "If you paid online, a cancelled order is refunded to the original payment method.",
    ],
  },
];

export default function ReturnsPage() {
  return <PolicyPage title="7-Day Return Policy" intro="You can return items within 7 days of delivery." sections={sections} />;
}
