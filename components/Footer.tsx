'use client';

export default function Footer() {
  return (
    <footer className="bg-black text-white py-16 px-10">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-4 gap-12 mb-12 md:grid-cols-2 sm:grid-cols-1">
          <div>
            <div className="font-display text-white text-lg" style={{ letterSpacing: '0.15em' }}>
              SHDW<span className="text-accent">MEN</span>
            </div>
            <p className="text-sm text-gray-400 mt-4 leading-relaxed max-w-60">
              Where shadows meet style. Premium streetwear crafted for those who define their own identity.
            </p>
            <div className="flex gap-3 mt-6">
              {['Instagram', 'Twitter', 'YouTube'].map((social) => (
                <a
                  key={social}
                  href="#"
                  className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center text-gray-400 hover:border-accent hover:bg-accent hover:text-black transition-all"
                >
                  {social.charAt(0)}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase letter-spacing-[0.2em] text-accent mb-5">
              Shop
            </h4>
            <ul className="space-y-2">
              {['New Arrivals', "Men's", "Women's", 'Hoodies', 'Sale'].map((item) => (
                <li key={item}>
                  <a href="#" className="text-sm text-gray-400 hover:text-white transition-all">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase letter-spacing-[0.2em] text-accent mb-5">
              Info
            </h4>
            <ul className="space-y-2">
              {['About Us', 'Careers', 'Sustainability', 'Press'].map((item) => (
                <li key={item}>
                  <a href="#" className="text-sm text-gray-400 hover:text-white transition-all">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase letter-spacing-[0.2em] text-accent mb-5">
              Support
            </h4>
            <ul className="space-y-2">
              {['FAQ', 'Shipping', 'Returns', 'Size Guide', 'Contact'].map((item) => (
                <li key={item}>
                  <a href="#" className="text-sm text-gray-400 hover:text-white transition-all">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-6">
              <h4 className="text-xs font-bold uppercase letter-spacing-[0.2em] text-accent mb-2">
                Contact
              </h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                hello@shdwmen.com
                <br />
                +91 98765 43210
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-white/8 pt-6 flex justify-between items-center flex-wrap gap-3">
          <p className="text-xs text-gray-600">© 2025 SHDWMEN. All rights reserved.</p>
          <div className="flex gap-6">
            {['Privacy', 'Terms', 'Cookies'].map((item) => (
              <a key={item} href="#" className="text-xs text-gray-600 hover:text-white transition-all">
                {item}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
