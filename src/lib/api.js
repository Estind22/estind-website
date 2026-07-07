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
  BLOG_BY_SLUG: (slug) => `/blogs/${slug}`,

  // Policies
  POLICIES: "/policy",
  POLICY_BY_SLUG: (slug) => `/policy/${slug}`,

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
};

export default apiClient;
