# SHDWMEN - E-Commerce Fashion Store

A modern, fully-featured e-commerce fashion store built with **Next.js 14**, **TypeScript**, **React**, and **Tailwind CSS**. This is a direct conversion of the original HTML version into a professional-grade Next.js application with proper component architecture and state management.

## 🚀 Features

- ✅ **Responsive Design** - Mobile-first, works on all devices
- ✅ **Product Catalog** - Browse products by category, size, price
- ✅ **Product Details** - High-quality images, specifications, ratings
- ✅ **Shopping Cart** - Add/remove items, adjust quantities, persistent state
- ✅ **Wishlist** - Save favorite products
- ✅ **Checkout Flow** - Multi-step checkout with address & payment info
- ✅ **User Authentication** - Login/Signup pages (UI ready)
- ✅ **Filter & Sort** - Advanced filtering by category, size, price range
- ✅ **Search** - Find products easily
- ✅ **Toast Notifications** - Real-time feedback for user actions
- ✅ **Dark/Light Mode Ready** - Tailwind CSS configured

## 📁 Project Structure

```
shdwmen-nextjs/
├── app/                          # Next.js App Router
│   ├── layout.tsx               # Root layout
│   ├── page.tsx                 # Home page
│   ├── globals.css              # Global styles
│   ├── shop/                    # Shop page
│   ├── product/[id]/            # Product detail page (dynamic)
│   ├── cart/                    # Cart page
│   ├── checkout/                # Checkout page
│   ├── wishlist/                # Wishlist page
│   ├── login/                   # Auth page (login/signup)
│   └── success/                 # Order success page
├── components/                   # Reusable components
│   ├── Navbar.tsx               # Navigation bar
│   ├── Footer.tsx               # Footer
│   ├── ProductCard.tsx          # Product card component
│   ├── AccordionItem.tsx        # Accordion component
│   └── Toast.tsx                # Toast notifications
├── lib/                         # Utilities & helpers
│   └── products.ts              # Product data & functions
├── store/                       # State management (Zustand)
│   └── index.ts                 # Global store
├── types/                       # TypeScript types
│   └── index.ts                 # Type definitions
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.js
└── README.md
```

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Images**: Next.js Image Optimization
- **Fonts**: Google Fonts (Inter, Bebas Neue)

## 📦 Installation

### Prerequisites
- Node.js 18+ and npm/yarn/pnpm

### Setup

1. **Navigate to the project folder:**
   ```bash
   cd shdwmen-nextjs
   ```

2. **Install dependencies:**
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   ```

4. **Open your browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📝 Build & Production

### Build for production:
```bash
npm run build
npm start
```

### Lint the code:
```bash
npm run lint
```

## 🎨 Customization

### Colors
Edit `tailwind.config.ts` to customize colors:
```ts
colors: {
  accent: '#c8a96e',      // Gold accent
  black: '#0a0a0a',       // Deep black
  // ... more colors
}
```

### Fonts
Fonts are imported in `app/layout.tsx` from Google Fonts. Change or add fonts in the link tag.

### Product Data
Edit `lib/products.ts` to add, modify, or remove products from the catalog.

## 🛒 Features Breakdown

### Home Page (`/`)
- Hero section with CTA buttons
- Animated ticker bar
- Product categories grid
- Trending products carousel
- Promotional section with countdown timer
- Promise/USP section
- Newsletter signup
- Footer

### Shop Page (`/shop`)
- Product grid (4/3/2 column view)
- Sidebar filters (category, size, price, color)
- Sorting options (featured, newest, price, popularity)
- Responsive design
- Active filters display

### Product Detail (`/product/[id]`)
- Product image gallery with zoom
- Product specs and ratings
- Size selection
- Quantity selector
- Add to cart / Buy now / Add to wishlist
- Accordions for shipping, fit, care
- Related products carousel

### Shopping Cart (`/cart`)
- Itemized cart view
- Quantity adjustment
- Remove items
- Order summary with tax calculation
- Proceed to checkout

### Checkout (`/checkout`)
- 3-step checkout process
  - Step 1: Delivery address
  - Step 2: Payment method selection
  - Step 3: Order review
- Form validation
- Real-time order summary

### Wishlist (`/wishlist`)
- View all wishlisted products
- Remove from wishlist
- Clear all wishlist
- Quick add to cart

### Login/Signup (`/login`)
- Split-screen layout (desktop)
- Social login buttons (UI)
- Email/password form
- Password visibility toggle
- Form validation

### Order Success (`/success`)
- Confirmation message
- Order number
- Next steps
- Continue shopping CTA

## 🧠 State Management

Uses **Zustand** for global state management. Store includes:

```ts
- cart: CartItem[]              // Shopping cart items
- wishlist: WishlistItem[]      // Wishlisted products
- toasts: Toast[]               // Notification toasts

// Methods
- addToCart()
- removeFromCart()
- updateCartQuantity()
- clearCart()
- addToWishlist()
- removeFromWishlist()
- showToast()
- removeToast()
```

Access the store in any component:
```ts
import { useStore } from '@/store';

export default function Component() {
  const cart = useStore((state) => state.cart);
  const addToCart = useStore((state) => state.addToCart);
  // ...
}
```

## 📱 Responsive Breakpoints

- Desktop: 1200px+
- Tablet: 768px - 1199px
- Mobile: Below 768px

## 🔒 Security Considerations

- Form validation on frontend
- Environment variables for sensitive data (to be implemented)
- HTTPS recommended for production
- Input sanitization recommended before backend submission

## 🚀 Performance Optimizations

- ✅ Image optimization with Next.js Image component
- ✅ Dynamic imports for heavy components
- ✅ Lazy loading for off-screen elements
- ✅ CSS optimization with Tailwind purging
- ✅ Route-level code splitting
- ✅ Efficient state management with Zustand

## 📚 Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |

## 🎯 Next Steps / TODOs

- [ ] Integrate backend API
- [ ] Add authentication (JWT/OAuth)
- [ ] Implement payment gateway (Razorpay, Stripe)
- [ ] Add product search with filters
- [ ] User profile & order history
- [ ] Admin dashboard
- [ ] Product reviews & ratings
- [ ] Email notifications
- [ ] Analytics tracking

## 🤝 Contributing

Feel free to fork and create pull requests for any improvements.

## 📄 License

MIT License - feel free to use for your projects.

## 👤 Author

Created as a modern Next.js conversion of the SHDWMEN fashion e-commerce website.

---

**Happy coding! 🚀**

For issues or questions, please check the documentation or create an issue in the repository.
