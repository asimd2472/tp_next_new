import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { FaDownload, FaMapMarkerAlt, FaCalendarCheck, FaEnvelope, FaPhoneAlt, FaUser, FaShoppingCart, FaArrowRight, FaRegHeart, FaRegUser, FaSignOutAlt } from "react-icons/fa";
import { useCart } from "@/context/CartContext";
import Login from "@/components/Login";
import { prefetchModelListing } from "@/services/model-listing-cache.service";
import {
  clearAuthSession,
  getAuthSessionSnapshot,
  getServerAuthSessionSnapshot,
  subscribeToAuthSession,
} from "@/services/auth.service";

type MenuCategory = {
  name: string;
  href: string;
  items: { label: string; href: string }[];
};

const menuCategories: MenuCategory[] = [
  {
    name: "Doors",
    href: "#doors",
    items: [
      { label: "Embossed Wood Finish Doors", href: "/door-models/embossed-wood-finish-doors" },
      { label: "Plain Wood Finish Doors", href: "/door-models/plain-wood-finish-doors" },
      { label: "Plain Steel Finish Doors", href: "/door-models/plain-steel-finish-doors" },
      { label: "Fly Mesh Doors", href: "/door-models/fly-mesh-doors" },
      { label: "Reflections -Nature Series", href: "/door-models/reflections-natura-series" },
      { label: "Door With Side Window", href: "/door-models/door-with-side-window" },
      { label: "Door With Ventilator", href: "/doors-with-ventilators" },
      { label: "Glazed Door", href: "/glazed-door" },
      { label: "Shaft Duct Access Door", href: "/shaft-duct-access-door" },
      { label: "Double Door", href: "/door-models/double-door" },
    ],
  },
  {
    name: "Windows",
    href: "#windows",
    items: [
      { label: "Swing & Slide Window", href: "/windows-models/swing-and-slide-window" },
      { label: "Pebble Series", href: "/windows-models/pebble-series" },
      { label: "Aluminum Windows", href: "/aluminium-windows" },
      { label: "French Door", href: "/french-door" },
      // { label: "Casement Window", href: "#windows" },
    ],
  },
  { name: "Aluminum Windows", href: "/aluminium-windows", items: [] },
  { name: "Fire Door", href: "/fire-door", items: [] },
  { name: "French Door", href: "/french-door", items: [] },
  {
    name: "Buyers Guide",
    href: "#buyers-guide",
    items: [
      { label: "Why Tata Pravesh?", href: "/why-tata-pravesh-doors-and-windows" },
      { label: "Select Best Doors", href: "/select-best-door" },
      { label: "Select Best Windows", href: "/select-best-windows" },
      { label: "Doors & Windows for Villa", href: "/doors-windows-for-villa" },
      { label: "Doors for Bedroom", href: "/doors-for-bedroom" },
      // { label: "Doors & Windows for Bathroom", href: "#buyers-guide" },
      { label: "Modern Doors & Windows", href: "/modern-doors-and-windows" },
      { label: "Double Door Designs", href: "/double-door-designs" },
      // { label: "Louver Door", href: "#buyers-guide" },
      { label: "Main Door Designs", href: "/main-door-designs" },
      // { label: "Flush Door designs", href: "#buyers-guide" },
      { label: "Fly Mesh Doors", href: "/fly-mesh-door" },
      { label: "Track Your Order", href: "/track-your-order" },
      { label: "Blogs", href: "/blogs" },
      { label: "Refer & Earn", href: "/referandearn" },
    ],
  },
];
const utilityLinks = [
  { label: "Download Brochure", href: "#download-brochure", icon: FaDownload },
  { label: "Find A Store", href: "/store-locator", icon: FaMapMarkerAlt },
  { label: "Book a Demo", href: "/book-a-demo", icon: FaCalendarCheck },
  { label: "enquiry@tatapravesh.com", href: "#product-enquiry-mail", icon: FaEnvelope },
  { label: "1800 419 9200", href: "#product-enquiry-phone", icon: FaPhoneAlt },
];

export default function Header() {
  const router = useRouter();
  const { pathname } = router;
  const { itemCount } = useCart();
  const authSnapshot = useSyncExternalStore(
    subscribeToAuthSession,
    getAuthSessionSnapshot,
    getServerAuthSessionSnapshot,
  );
  const isHomePage = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const authModalCloseButton = useRef<HTMLButtonElement>(null);

  const prefetchMenuRoute = (href: string) => {
    if (!href.startsWith("/")) return;
    void router.prefetch(href).catch((error) => {
      console.error(`Unable to prefetch route "${href}".`, error);
    });

    const modelRoute = href.match(/^\/(door|windows)-models\/([^/?#]+)/);
    if (!modelRoute) return;
    const kind = modelRoute[1] === "door" ? "door" : "window";
    void prefetchModelListing(kind, modelRoute[2]).catch((error) => {
      console.error(`Unable to prefetch model listing "${href}".`, error);
    });
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!authModalOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    authModalCloseButton.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [authModalOpen]);

  useEffect(() => {
    const handleOpenLogin = () => {
      setAccountMenuOpen(false);
      setMenuOpen(false);
      setAuthModalOpen(true);
    };
    window.addEventListener("tata-pravesh:open-login", handleOpenLogin);
    return () => window.removeEventListener("tata-pravesh:open-login", handleOpenLogin);
  }, []);

  const categoryId = (name: string) => name.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const openAuthModal = () => {
    setAccountMenuOpen(false);
    setMenuOpen(false);
    setAuthModalOpen(true);
  };
  const signOut = async () => {
    clearAuthSession();
    setAccountMenuOpen(false);
    setMenuOpen(false);
    await router.replace("/");
  };

  return (
    <header className={`site-header ${isHomePage ? "" : "site-header--inner-page"} ${scrolled ? "site-header--scrolled" : ""}`}>
      <div className="utility-bar">
        <div className="utility-bar__inner">
          <div className="utility-bar__group utility-bar__group--left">
            {utilityLinks.slice(0, 3).map(({ label, href, icon: Icon }) => (
              <Link key={label} href={href} className="utility-link">
                <span className="utility-link__icon">
                  <Icon aria-hidden="true" />
                </span>
                <span>{label}</span>
              </Link>
            ))}
          </div>
          <div className="utility-bar__group utility-bar__group--right">
            {utilityLinks.slice(3).map(({ label, href, icon: Icon }) => (
              <Link key={label} href={href} className="utility-link">
                <span className="utility-link__icon">
                  <Icon aria-hidden="true" />
                </span>
                <span>{label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
      <div
        className="main-header"
        onMouseLeave={() => setActiveCategory(null)}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setActiveCategory(null);
            setAccountMenuOpen(false);
          }
        }}
      >
        <div className="main-header__inner">
          <Link href="/" aria-label="Tata Pravesh home" className="tata-steel-logo">
            <Image src="/images/tata_steel_logo.png" alt="Tata Steel" width={108} height={32} priority />
          </Link>
          <nav aria-label="Primary navigation" className="desktop-navigation">
            {menuCategories.map((category) =>
              category.items.length > 0 ? (
                <button
                  key={category.name}
                  type="button"
                  className={activeCategory === category.name ? "desktop-navigation__trigger desktop-navigation__trigger--active" : "desktop-navigation__trigger"}
                  aria-expanded={activeCategory === category.name}
                  aria-controls="header-mega-menu"
                  onMouseEnter={() => setActiveCategory(category.name)}
                  onFocus={() => setActiveCategory(category.name)}
                  onClick={() => setActiveCategory(category.name)}
                >
                  {category.name}
                </button>
              ) : (
                <Link
                  key={category.name}
                  href={category.href}
                  className="desktop-navigation__trigger"
                  onMouseEnter={() => setActiveCategory(null)}
                  onFocus={() => setActiveCategory(null)}
                  onClick={() => setActiveCategory(null)}
                >
                  {category.name}
                </Link>
              ),
            )}
          </nav>
          <Link href="#home" aria-label="Tata Pravesh" className="tata-pravesh-logo">
            <Image src="/images/tata_pravesh_logo.png" alt="Tata Pravesh" fill priority sizes="166px" />
          </Link>
          <div className="header-actions">
            <div
              className="header-account"
              onMouseEnter={() => setAccountMenuOpen(true)}
              onMouseLeave={() => setAccountMenuOpen(false)}
              onFocusCapture={() => setAccountMenuOpen(true)}
              onBlur={(event) => {
                const nextTarget = event.relatedTarget;
                if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) {
                  setAccountMenuOpen(false);
                }
              }}
            >
              <button
                type="button"
                aria-label="Account"
                aria-expanded={accountMenuOpen}
                aria-controls="header-account-menu"
                aria-haspopup="true"
                className="header-icon-button header-icon-button--user"
                onClick={() => setAccountMenuOpen(true)}
              >
                <FaUser aria-hidden="true" />
              </button>
              {accountMenuOpen && (
                <div className="header-account__menu" id="header-account-menu" aria-label="Account options">
                  {authSnapshot.isLoaded && !authSnapshot.session && (
                    <div className="header-account__signup">
                      <span>New customer?</span>
                      <button type="button" onClick={openAuthModal}>Sign Up</button>
                    </div>
                  )}
                  {authSnapshot.session ? (
                    <Link className="header-account__item" href="/my-profile" onClick={() => setAccountMenuOpen(false)}>
                      <FaRegUser aria-hidden="true" />
                      <span>My Profile</span>
                    </Link>
                  ) : (
                    <button className="header-account__item" type="button" onClick={openAuthModal}>
                      <FaRegUser aria-hidden="true" />
                      <span>My Profile</span>
                    </button>
                  )}
                  {authSnapshot.session ? (
                    <Link className="header-account__item" href="/wishlist" onClick={() => setAccountMenuOpen(false)}>
                      <FaRegHeart aria-hidden="true" />
                      <span>Wishlist</span>
                    </Link>
                  ) : (
                    <button className="header-account__item" type="button" onClick={openAuthModal}>
                      <FaRegHeart aria-hidden="true" />
                      <span>Wishlist</span>
                    </button>
                  )}
                  {authSnapshot.session && (
                    <button className="header-account__item" type="button" onClick={signOut}>
                      <FaSignOutAlt aria-hidden="true" />
                      <span>Logout</span>
                    </button>
                  )}
                </div>
              )}
            </div>
            <Link href="/checkout" aria-label={`Cart, ${itemCount} ${itemCount === 1 ? "item" : "items"}`} className="header-icon-button header-icon-button--cart">
              <FaShoppingCart aria-hidden="true" />
              {itemCount > 0 && <span className="cart-count">{itemCount > 99 ? "99+" : itemCount}</span>}
            </Link>
            <button
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
              className="menu-button"
            >
              <span className={`menu-icon ${menuOpen ? "menu-icon--open" : ""}`}>
                <i />
                <i />
                <i />
              </span>
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav aria-label="Mobile navigation" className="mobile-navigation">
            <div className="mobile-navigation__category">
              <button
                type="button"
                className="mobile-navigation__category-button"
                aria-expanded={profileMenuOpen}
                aria-controls="mobile-profile-submenu"
                onClick={() => setProfileMenuOpen((open) => !open)}
              >
                Profile
                <span className={profileMenuOpen ? "mobile-navigation__chevron mobile-navigation__chevron--open" : "mobile-navigation__chevron"} aria-hidden="true" />
              </button>
              {profileMenuOpen && (
                <div className="mobile-navigation__submenu" id="mobile-profile-submenu">
                  {authSnapshot.session ? (
                    <>
                      <Link href="/my-profile" onClick={() => setMenuOpen(false)}>My Profile</Link>
                      <Link href="/wishlist" onClick={() => setMenuOpen(false)}>Wishlist</Link>
                    </>
                  ) : (
                    <>
                      <button type="button" onClick={openAuthModal}>My Profile</button>
                      <button type="button" onClick={openAuthModal}>Wishlist</button>
                    </>
                  )}
                </div>
              )}
            </div>
            {authSnapshot.session && (
              <button className="mobile-navigation__category-link" type="button" onClick={signOut}>Logout</button>
            )}
            {menuCategories.map((category) => (
              category.items.length > 0 ? (
                <div className="mobile-navigation__category" key={category.name}>
                  <button
                    type="button"
                    className="mobile-navigation__category-button"
                    aria-expanded={expandedCategory === category.name}
                    aria-controls={`mobile-submenu-${categoryId(category.name)}`}
                    onClick={() => setExpandedCategory((expanded) => expanded === category.name ? null : category.name)}
                  >
                    {category.name}
                    <span className={expandedCategory === category.name ? "mobile-navigation__chevron mobile-navigation__chevron--open" : "mobile-navigation__chevron"} aria-hidden="true" />
                  </button>
                  {expandedCategory === category.name && (
                    <div className="mobile-navigation__submenu" id={`mobile-submenu-${categoryId(category.name)}`}>
                      {category.items.map((item) => (
                        <Link
                          key={item.label}
                          href={item.href}
                          prefetch
                          onMouseEnter={() => prefetchMenuRoute(item.href)}
                          onFocus={() => prefetchMenuRoute(item.href)}
                          onClick={() => setMenuOpen(false)}
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <Link className="mobile-navigation__category-link" key={category.name} href={category.href} onClick={() => setMenuOpen(false)}>
                  {category.name}
                </Link>
              )
            ))}
          </nav>
        )}
        {activeCategory && (
          <div className="mega-menu" id="header-mega-menu" role="region" aria-labelledby={`mega-${categoryId(activeCategory)}`}>
            {menuCategories.filter((category) => category.name === activeCategory).map((category) => (
              <section className="mega-menu__content" key={category.name}>
                <div className="mega-menu__intro">
                  <span className="mega-menu__eyebrow">Tata Pravesh</span>
                  <h2 id={`mega-${categoryId(category.name)}`}>{category.name}</h2>
                  <p>{category.items.length > 0 ? "Find the right fit for every space." : `Explore our ${category.name.toLowerCase()} collection.`}</p>
                </div>
                {category.items.length > 0 ? (
                  <ul className="mega-menu__links">
                    {category.items.map((item) => (
                      <li key={item.label}>
                        <Link
                          href={item.href}
                          prefetch
                          onMouseEnter={() => prefetchMenuRoute(item.href)}
                          onFocus={() => prefetchMenuRoute(item.href)}
                          onClick={() => setActiveCategory(null)}
                        >
                          <span>{item.label}</span>
                          <FaArrowRight aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <Link className="mega-menu__collection-link" href={category.href} onClick={() => setActiveCategory(null)}>
                    <span>Explore collection</span>
                    <FaArrowRight aria-hidden="true" />
                  </Link>
                )}
              </section>
            ))}
          </div>
        )}
      </div>
      {authModalOpen && (
        <div
          className="header-auth-modal"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setAuthModalOpen(false);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") setAuthModalOpen(false);
          }}
        >
          <section
            className="header-auth-modal__dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="header-auth-modal-title"
          >
            <button
              ref={authModalCloseButton}
              className="header-auth-modal__close"
              type="button"
              aria-label="Close login dialog"
              onClick={() => setAuthModalOpen(false)}
            >
              <span aria-hidden="true">×</span>
            </button>
            <aside className="header-auth-modal__sidebar">
              <h2 id="header-auth-modal-title">Login</h2>
              <p>Get access to your Accounts, Wishlist and Recommendations</p>
              <div className="header-auth-modal__illustration">
                <Image
                  src="/images/login-logo.avif"
                  alt=""
                  fill
                  sizes="(max-width: 640px) 140px, 250px"
                />
              </div>
            </aside>
            <div className="header-auth-modal__content">
              <Login className="header-auth-modal__login" onSuccess={() => setAuthModalOpen(false)} />
            </div>
          </section>
        </div>
      )}
    </header>
  );
}