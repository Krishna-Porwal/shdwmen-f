import type { Metadata } from 'next';
import PolicyPage from '@/components/PolicyPage';

export const metadata: Metadata = { title: "Privacy Policy | SHDWMEN" };

const sections = [
  {
    heading: "What we collect",
    points: [
      "Account details: your name, email and, if you give it, phone number.",
      "Order details: delivery address, items, amounts, and payment status. We do not see or store your card, UPI or bank login details.",
      "Things you send us: reviews, review photos, messages and newsletter sign-up.",
      "Your cart, wishlist and PIN code, and basic technical logs such as your IP address.",
    ],
  },
  {
    heading: "Why we use it",
    points: [
      "To take payment, deliver orders, handle returns and answer you.",
      "To prevent fraud and keep the shop working.",
      "To send shop news, only if you sign up for it. Message us to stop it.",
    ],
  },
  {
    heading: "Who receives it",
    points: [
      "Razorpay, to process payments.",
      "Shiprocket and its courier partners, to deliver your parcel.",
      "Clerk, to handle sign-in.",
      "Cloudinary, to store images, and our hosting and database providers, to run the shop.",
      "Authorities, when the law requires it. We do not sell your information.",
    ],
  },
  {
    heading: "Browser storage",
    points: [
      "We use cookies and browser storage to keep you signed in and to remember your cart, wishlist and PIN code.",
    ],
  },
  {
    heading: "Your choices",
    points: [
      "You can ask to see, correct or delete your information by messaging us.",
      "We keep order and payment records as long as tax and accounting law requires, even after a deletion request.",
    ],
  },
];

export default function PrivacyPage() {
  return <PolicyPage title="Privacy Policy" intro="This explains what SHDWMEN collects when you use this shop, and why." sections={sections} />;
}
