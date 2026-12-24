import type { Metadata } from 'next';
import PolicyPage from '@/components/PolicyPage';

export const metadata: Metadata = { title: "Terms of Service | SHDWMEN" };

const sections = [
  {
    heading: "Your account",
    points: [
      "Give correct details and keep your sign-in safe.",
      "You must be 18 or older, or order with a parent or guardian.",
    ],
  },
  {
    heading: "Prices and orders",
    points: [
      "Prices are in Indian rupees. Tax and any delivery charge are shown before you order.",
      "An order is accepted once it is confirmed. We may cancel it if an item is out of stock, a price is plainly wrong or we suspect misuse, and will refund anything you paid.",
      "Product colours can look slightly different on your screen.",
    ],
  },
  {
    heading: "Payment and delivery",
    points: [
      "You can pay online through Razorpay or by cash on delivery where offered.",
      "Delivery dates are estimates. Please give a complete address and a working phone number.",
    ],
  },
  {
    heading: "Returns and cancellations",
    points: [
      "Our 7-Day Return Policy forms part of these terms.",
    ],
  },
  {
    heading: "Reviews and content",
    points: [
      "Reviews and photos must be your own and must not be unlawful or abusive. We may show them in the shop or remove them.",
      "The shop, its name, design and images may not be copied without permission.",
    ],
  },
  {
    heading: "Liability and law",
    points: [
      "To the extent the law allows, our liability for an order is limited to the amount you paid for it. Your rights as a consumer are not affected.",
      "These terms are governed by the laws of India.",
    ],
  },
];

export default function TermsPage() {
  return <PolicyPage title="Terms of Service" intro="By using this shop or placing an order you agree to these terms." sections={sections} />;
}
