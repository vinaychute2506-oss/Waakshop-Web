import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react"
import { Product, PRODUCTS, CategoryItem, SizeItem, CATEGORIES } from "../data/products"
import { api } from "../services/api"

export interface CartItem {
  product: Product
  size: string
  quantity: number
}

interface AppContextType {
  products: Product[]
  categories: CategoryItem[]
  masterSizes: SizeItem[]
  catalogLoading: boolean
  catalogError: string | null
  refetchCatalog: () => Promise<void>
  currentRoute: string
  selectedProductId: string | null
  activeCategory: string
  setActiveCategory: (cat: string) => void
  cart: CartItem[]
  wishlist: string[]
  isCartOpen: boolean
  setIsCartOpen: (open: boolean) => void
  isWishlistOpen: boolean
  setIsWishlistOpen: (open: boolean) => void
  isCheckoutOpen: boolean
  setIsCheckoutOpen: (open: boolean) => void
  clearCart: () => void
  navigateTo: (route: string, productId?: string) => void
  addToCart: (product: Product, size: string, quantity?: number) => void
  updateCartQuantity: (productId: string, size: string, quantity: number) => void
  removeFromCart: (productId: string, size: string) => void
  toggleWishlist: (productId: string) => void
  cartCount: number
  wishlistCount: number
  selectedProduct: Product | undefined
  findProduct: (idOrSlug: string) => Product | undefined
  cmsHomepage: any
  cmsSettings: any
  isPreviewMode: boolean
  refetchCms: () => Promise<void>
}

const AppContext = createContext<AppContextType | undefined>(undefined)

const DEFAULT_CMS_HOMEPAGE = {
  hero: {
    eyebrow: "CONTEMPORARY OCCASIONWEAR ROOTED IN HERITAGE",
    title: "IVORY, WITH AUTHORITY.",
    subtitle: "Occasionwear for life's most significant celebrations.",
    media_type: "image",
    media_url: "/assets/campaign-hero-palace.jpg",
    cta_text: "Explore The Collection",
    cta_link: "#collection-section",
    secondary_cta_text: "The Bridal Dossier →",
    secondary_cta_link: "Indian Wear",
    text_align: "center",
    overlay_opacity: 0.65,
    is_visible: true,
  },
  sections: [
    { id: "curtain_reveal", label: "Cinematic Velvet Curtain Reveal", enabled: true, display_order: 1 },
    { id: "hero_banner", label: "Editorial Hero Banner", enabled: true, display_order: 2 },
    { id: "category_circles", label: "Refined Category Navigation Circles", enabled: true, display_order: 3 },
    { id: "new_arrivals", label: "Just In — New Arrivals Showcase", enabled: true, display_order: 4, title: "NEW ARRIVALS", eyebrow: "JUST IN", limit: 4 },
    { id: "shop_by_occasion", label: "Curated Occasion Wear Grid", enabled: true, display_order: 5, title: "Shop by Occasion", eyebrow: "CURATED FOR CELEBRATIONS" },
    { id: "collection_catalog", label: "The WAAK Wardrobe (Product Catalog & Filters)", enabled: true, display_order: 6, title: "Explore the Collection", eyebrow: "THE WAAK WARDROBE" },
    { id: "bodhx_assistant", label: "BodhX AI Shopping Concierge", enabled: true, display_order: 7, title: "BodhX AI Shopping Concierge" },
  ],
  bodhx_config: {
    enabled: true,
    title: "BodhX AI Shopping Concierge",
    subtitle: "Personalized styling recommendations, bespoke fit consultations, and fabric guidance.",
    prompts: [
      "I am looking for an Ivory Sherwani for a royal evening wedding",
      "What are the best fabrics for summer occasionwear?",
      "How does bespoke alteration work at WAAK?"
    ]
  },
  settings: {
    brand_name: "WAAK Occasionwear",
    announcement_bar: "Complimentary Alteration Consultation at the Atelier | Pan-India Delivery | Crafted in India",
    announcement_enabled: true,
    announcement_link: "",
  },
  seo: {
    meta_title: "WAAK | Luxury Indian Occasionwear & Menswear Atelier",
    meta_description: "Handcrafted raw silk sherwanis, bandhgalas, kurtas, and luxury Indian occasionwear rooted in heritage and authority.",
    og_image: "/assets/campaign-hero-palace.jpg",
  }
}

const DEFAULT_CMS_SETTINGS = {
  brand_name: "WAAK Occasionwear",
  announcement_bar: "Complimentary Alteration Consultation at the Atelier | Pan-India Delivery | Crafted in India",
  announcement_enabled: true,
  announcement_link: "",
  contact_email: "atelier@waak.in",
  contact_phone: "+91 98765 43210",
  physical_address: "WAAK Flagship Atelier, Defence Colony, New Delhi, India",
  gstin: "07AAGFE4560K1ZA",
  copyright_text: "© 2026 WAAK OCCASIONWEAR (English Channel Company). All rights reserved.",
  social_links: {
    instagram: "https://instagram.com/waak.in",
    facebook: "https://facebook.com/waak"
  }
}

const VALID_POLICY_ROUTES = [
  "/about-us",
  "/about",
  "/privacy-policy",
  "/terms-of-service",
  "/terms-and-conditions",
  "/shipping-policy",
  "/shipping-and-delivery",
  "/returns-and-exchanges",
  "/care-and-preservation",
  "/contact",
  "/contact-us",
]

function resolveRoute(path: string): string {
  const cleanPath = path.toLowerCase()
  if (cleanPath.includes("account")) return "/account"
  if (cleanPath.includes("product")) return "/product"
  if (cleanPath.includes("about")) return "/about-us"
  if (cleanPath.includes("terms-and-conditions") || cleanPath.includes("terms-of-service") || cleanPath === "/terms") return "/terms-of-service"
  if (cleanPath.includes("shipping-and-delivery") || cleanPath.includes("shipping-policy") || cleanPath === "/shipping") return "/shipping-policy"
  if (cleanPath.includes("returns-and-exchanges") || cleanPath === "/returns") return "/returns-and-exchanges"
  if (cleanPath.includes("care-and-preservation") || cleanPath === "/care") return "/care-and-preservation"
  if (cleanPath.includes("contact")) return "/contact"
  if (cleanPath.includes("privacy")) return "/privacy-policy"
  if (cleanPath.startsWith("/pages/")) return cleanPath
  const matchedPolicy = VALID_POLICY_ROUTES.find((r) => cleanPath.includes(r.replace("/", "")))
  if (matchedPolicy) return matchedPolicy
  return "/"
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [currentRoute, setCurrentRoute] = useState<string>(() => {
    return resolveRoute(window.location.pathname)
  })

  const [selectedProductId, setSelectedProductId] = useState<string | null>(() => {
    const params = new URLSearchParams(window.location.search)
    return params.get("id") || "waak-01"
  })

  const [activeCategory, setActiveCategory] = useState<string>("All")
  
  // Dynamic catalog state
  const [products, setProducts] = useState<Product[]>(PRODUCTS)
  const [categories, setCategories] = useState<CategoryItem[]>(() => {
    return CATEGORIES.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.id,
      image: c.image,
    }))
  })
  const [masterSizes, setMasterSizes] = useState<SizeItem[]>([])
  const [catalogLoading, setCatalogLoading] = useState<boolean>(true)
  const [catalogError, setCatalogError] = useState<string | null>(null)

  // Dynamic CMS state
  const [cmsHomepage, setCmsHomepage] = useState<any>(DEFAULT_CMS_HOMEPAGE)
  const [cmsSettings, setCmsSettings] = useState<any>(DEFAULT_CMS_SETTINGS)
  const [isPreviewMode, setIsPreviewMode] = useState<boolean>(false)

  const fetchCms = useCallback(async () => {
    try {
      const urlParams = new URLSearchParams(window.location.search)
      const previewToken = urlParams.get("cms_preview")
      if (previewToken) {
        setIsPreviewMode(true)
        const previewData = await api.cms.getHomepage(previewToken)
        if (previewData && previewData.hero) {
          setCmsHomepage(previewData)
          if (previewData.settings) setCmsSettings((prev: any) => ({ ...prev, ...previewData.settings }))
          return
        }
      }

      // Normal published storefront fetch
      const [homeRes, settingsRes] = await Promise.allSettled([
        api.cms.getHomepage(),
        api.cms.getSettings(),
      ])

      if (homeRes.status === "fulfilled" && homeRes.value?.homepage) {
        setCmsHomepage(homeRes.value.homepage)
      }
      if (settingsRes.status === "fulfilled" && settingsRes.value?.settings) {
        setCmsSettings((prev: any) => ({ ...prev, ...settingsRes.value.settings }))
      }
    } catch (err) {
      console.warn("CMS API unavailable, using high-fidelity defaults:", err)
    }
  }, [])

  useEffect(() => {
    fetchCms()
  }, [fetchCms])

  // Dynamic SEO metadata synchronization
  useEffect(() => {
    if (cmsHomepage?.seo?.meta_title && currentRoute === "/") {
      document.title = cmsHomepage.seo.meta_title
    }
    if (cmsHomepage?.seo?.meta_description) {
      let descEl = document.querySelector('meta[name="description"]')
      if (!descEl) {
        descEl = document.createElement("meta")
        descEl.setAttribute("name", "description")
        document.head.appendChild(descEl)
      }
      descEl.setAttribute("content", cmsHomepage.seo.meta_description)
    }
  }, [cmsHomepage, currentRoute])

  const fetchCatalog = useCallback(async () => {
    setCatalogLoading(true)
    setCatalogError(null)
    try {
      const data = await api.products.list()
      if (data && Array.isArray(data.products) && data.products.length > 0) {
        // Map backend products to our luxury Product model, filtering out unpublished and test items
        const mappedBackendProducts: Product[] = data.products
          .filter((bp: any) => bp.id !== "waak-new-test" && bp.is_published !== false)
          .map((bp: any) => {
            const staticMatch = PRODUCTS.find((sp) => sp.id === bp.id || sp.backendId === bp.id || sp.slug === bp.id)

            const availableSizes = Array.isArray(bp.variants) && bp.variants.length > 0
              ? bp.variants.map((v: any) => v.size)
              : (staticMatch?.availableSizes || ["36", "38", "40", "42", "44"])

            // Price & Compare-at pricing logic: Never invent original prices or artificial discounts
            const price = Number(bp.price)
            let originalPrice: number | undefined = undefined
            if (bp.compare_at_price && Number(bp.compare_at_price) > price) {
              originalPrice = Number(bp.compare_at_price)
            } else if (staticMatch?.originalPrice && staticMatch.originalPrice > price) {
              originalPrice = staticMatch.originalPrice
            }

            return {
              id: bp.id,
              slug: staticMatch?.slug || bp.id,
              backendId: bp.id,
              name: bp.title?.toUpperCase() || staticMatch?.name || bp.id,
              subtitle: bp.subtitle || staticMatch?.subtitle || "",
              price,
              originalPrice,
              category: (bp.category === "Sherwanis" ? "Indian Wear" : bp.category === "Indo-Western" ? "Indo Western & Jodhpuri" : bp.category) as any,
              subcategory: bp.category || staticMatch?.subcategory || "Occasionwear",
              occasion: (bp.occasion || staticMatch?.occasion || "Wedding") as any,
              isNewArrival: bp.is_new_arrival ?? staticMatch?.isNewArrival ?? false,
              isBestSeller: bp.is_bestseller ?? staticMatch?.isBestSeller ?? false,
              isSale: bp.on_sale ?? (originalPrice !== undefined && originalPrice > price),
              isPublished: bp.is_published !== undefined ? Boolean(bp.is_published) : true,
              image: bp.thumbnail || staticMatch?.image || "/assets/products/ivory-sherwani.jpg",
              gallery: (bp.images && bp.images.length > 0) ? bp.images : (staticMatch?.gallery || [bp.thumbnail]),
              description: bp.description || staticMatch?.description || "",
              fabric: staticMatch?.fabric || "Raw silk & bespoke Banarasi weave, dry clean only.",
              shipping: staticMatch?.shipping || "Standard atelier delivery across India. Timelines verified via Shiprocket.",
              availableSizes,
              variants: bp.variants || staticMatch?.variants,
              isAvailableInBackend: true,
            }
          })

        // Live backend response is authoritative: Never merge local demo fixtures into live purchasable catalogue
        setProducts(mappedBackendProducts)
      } else {
        // Fallback to static catalog definition if backend returned empty list or during offline development
        setProducts(PRODUCTS.filter((sp) => sp.isPublished !== false && sp.id !== "waak-new-test"))
      }

      // Fetch dynamic categories (Gate 5.3)
      try {
        const catRes = await api.categories.list()
        if (catRes && Array.isArray(catRes.categories) && catRes.categories.length > 0) {
          setCategories(
            catRes.categories.map((c: any) => ({
              id: c.id,
              name: c.name,
              slug: c.slug || c.id,
              description: c.description || "",
              image: c.image || "/assets/categories/indian-wear.png",
              count: c.product_count !== undefined ? c.product_count : undefined,
            }))
          )
        }
      } catch (err) {
        console.warn("Categories API unavailable, falling back to static category list:", err)
      }

      // Fetch dynamic master sizes (Gate 5.3)
      try {
        const sizeRes = await api.sizes.list()
        if (sizeRes && Array.isArray(sizeRes.sizes) && sizeRes.sizes.length > 0) {
          setMasterSizes(sizeRes.sizes)
        }
      } catch (err) {
        console.warn("Sizes API unavailable, using standard size matrix:", err)
      }
    } catch (err: any) {
      console.warn("Could not fetch dynamic catalog from backend API. Using cached luxury catalog:", err.message)
      setCatalogError("Unable to establish real-time link with Atelier catalog. Displaying cached seasonal preview.")
      setProducts(PRODUCTS.filter((sp) => sp.isPublished !== false && sp.id !== "waak-new-test"))
    } finally {
      setCatalogLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchCatalog()
  }, [fetchCatalog])

  const findProduct = useCallback((idOrSlug: string): Product | undefined => {
    if (!idOrSlug) return products[0]
    return products.find((p) => (p.id === idOrSlug || p.slug === idOrSlug || p.backendId === idOrSlug) && p.isPublished !== false && p.id !== "waak-new-test")
  }, [products])

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem("waak_cart")
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("waak_wishlist")
      return saved ? JSON.parse(saved) : ["waak-01"]
    } catch {
      return ["waak-01"]
    }
  })

  const [isCartOpen, setIsCartOpen] = useState<boolean>(false)
  const [isWishlistOpen, setIsWishlistOpen] = useState<boolean>(false)
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false)

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("waak_cart", JSON.stringify(cart))
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [cart])

  useEffect(() => {
    try {
      localStorage.setItem("waak_wishlist", JSON.stringify(wishlist))
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [wishlist])

  // Listen to popstate for back/forward browser navigation
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname
      const resolved = resolveRoute(path)
      setCurrentRoute(resolved)
      if (resolved === "/product") {
        const params = new URLSearchParams(window.location.search)
        if (params.get("id")) setSelectedProductId(params.get("id"))
      }
    }
    window.addEventListener("popstate", handlePopState)
    return () => window.removeEventListener("popstate", handlePopState)
  }, [])

  const navigateTo = (route: string, productId?: string) => {
    if (productId) {
      setSelectedProductId(productId)
      const url = `/product?id=${productId}`
      window.history.pushState({}, "", url)
      setCurrentRoute("/product")
    } else {
      const target = resolveRoute(route)
      window.history.pushState({}, "", route)
      setCurrentRoute(target !== "/" ? target : route)
    }
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const addToCart = (product: Product, size: string, qty: number = 1) => {
    if (!size) {
      console.warn("Cannot add item to bag: Valid size selection required.")
      return
    }
    setCart((prev) => {
      const matchItem = (item: CartItem) =>
        (item.product.id === product.id || item.product.slug === product.slug) && item.size === size

      const existing = prev.find(matchItem)
      if (existing) {
        return prev.map((item) =>
          matchItem(item)
            ? { ...item, quantity: item.quantity + qty }
            : item
        )
      }
      return [...prev, { product, size, quantity: qty }]
    })
    setIsCartOpen(true)
  }

  const updateCartQuantity = (productId: string, size: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId, size)
      return
    }
    setCart((prev) =>
      prev.map((item) =>
        (item.product.id === productId || item.product.slug === productId) && item.size === size
          ? { ...item, quantity }
          : item
      )
    )
  }

  const removeFromCart = (productId: string, size: string) => {
    setCart((prev) =>
      prev.filter((item) => !((item.product.id === productId || item.product.slug === productId) && item.size === size))
    )
  }

  const clearCart = () => {
    setCart([])
  }

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    )
  }

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0)
  const wishlistCount = wishlist.length
  const selectedProduct = findProduct(selectedProductId || "waak-01") || products[0]

  return (
    <AppContext.Provider
      value={{
        products,
        categories,
        masterSizes,
        catalogLoading,
        catalogError,
        refetchCatalog: fetchCatalog,
        currentRoute,
        selectedProductId,
        activeCategory,
        setActiveCategory,
        cart,
        wishlist,
        isCartOpen,
        setIsCartOpen,
        isWishlistOpen,
        setIsWishlistOpen,
        isCheckoutOpen,
        setIsCheckoutOpen,
        clearCart,
        navigateTo,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        toggleWishlist,
        cartCount,
        wishlistCount,
        selectedProduct,
        findProduct,
        cmsHomepage,
        cmsSettings,
        isPreviewMode,
        refetchCms: fetchCms,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error("useApp must be used within an AppProvider")
  return context
}
