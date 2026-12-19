import axios from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Centralized API routes manager
export const API_ROUTES = {
  // Cities
  CITIES: "/cities",
  CITY_BY_SLUG: (slug) => `/cities/${slug}`,

  // Groups
  GROUPS: "/groups",

  // Banners
  BANNERS: "/banners",

  // Service Categories
  SERVICE_CATEGORIES: "/service-categories",
  SERVICE_CATEGORY_BY_SLUG: (slug) => `/service-categories/${slug}`,

  // Service Subcategories
  SERVICE_SUBCATEGORIES: "/service-subcategories",
  SERVICE_SUBCATEGORY_BY_SLUG: (slug) => `/service-subcategories/${slug}`,

  // Services
  SERVICES: "/services",
  SERVICE_HIERARCHY: "/services/hierarchy",
  SERVICE_BY_SLUG: (slug) => `/services/${slug}`,

  // Blogs
  BLOGS: "/blogs",
  BLOG_BY_SLUG: (slug) => `/blogs/slug/${slug}`,
  BLOGS_LATEST: (limit = 3) => `/blogs/latest?limit=${limit}`,

  // Policies
  POLICIES: "/policy",
  POLICY_BY_SLUG: (slug) => `/policy/${slug}`,

  // Properties
  PROPERTIES: "/properties",
  PROPERTY_BY_SLUG: (slug) => `/properties/${slug}`,
  RELATED_PROPERTIES: (id) => `/properties/related/${id}`,

  // Customers Auth
  CUSTOMER_OTP_REQUEST: "/customers/otp/request",
  CUSTOMER_OTP_VERIFY: "/customers/otp/verify",
  CUSTOMER_PROFILE: "/customers/profile",

  // Customer Addresses
  CUSTOMER_ADDRESSES: "/customers/addresses",
  CUSTOMER_ADDRESS_BY_ID: (id) => `/customers/addresses/${id}`,

  // Service Orders
  SERVICE_ORDERS: "/orders/services",
  MY_SERVICE_ORDERS: "/orders/services/my-bookings",

  // Property Bookings
  PROPERTY_BOOKINGS: "/orders/properties",
  MY_PROPERTY_BOOKINGS: "/orders/properties/my-bookings",

  // Customer Properties
  MY_PROPERTIES: "/properties/my-properties",

  // Settings & Legal Support
  SETTING_BY_KEY: (key) => `/settings/${key}`,
  LEGAL_ENQUIRIES: "/legal-enquiries",
  MY_LEGAL_ENQUIRIES: "/legal-enquiries/my-enquiries",

  // SEO Sitemap
  SITEMAP_DATA: "/sitemap",
};

export default apiClient;
