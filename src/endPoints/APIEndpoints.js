const API_ENDPOINTS = {
  login: {
    url: "/premium-brand-login",
    method: "post",
  },

  register: {
    url: "/premium-brand-register",
    method: "post",
  },

  profile: {
    url: "/profile",
    method: "post",
  },

  logout: {
    url: "/logout",
    method: "post",
  },

  premiumBrandQuotesEnquiry: {
    url: "/premium-brand-quotes-enquiry",
    method: "post",
  },

  getFeatureEquipmentQuotes: {
    url: "/get-feature-equipment-quotes",
    method: "post"
  },
  // endPointPremiumBrandsList: {
  getPremiumBrandsList: {
    url: "get-PremiumBrandsList",
    method: "post",
  },

  update_Profile: {
    url: "update-profile",
    method: "post"
  },

  getDashboardData: {
    url: "get-dashboard-data",
    method: "post"
  },

  addPremiumBrandPermission: {
    url: "/premium-brand-add-permission",
    method: "post",
  },

  editPremiumBrandPermission: {
    url: "/premium-brand-edit-permission",
    method: "post",
  },

  getSubAdmins: {
    url: "/get-subadmins",
    method: "post",
  },

  createPremiumBrandSubAdmin: {
    url: "/create-premium-brand-sub-admins",
    method: "post",
  },

  getPremiumBrandPermissions: {
    url: "/get-premium-brand-permissions",
    method: "post",
  },

  addPremiumBrandRolePermission: {
    url: "/add-premium-brand-role-permission",
    method: "post",
  },

  subAdminSidebar: {
    url: "/sub-admin-sidebar",
    method: "post",
  },

  deleteRolePermission: {
    url: "/delete-role-permission",
    method: "post",
  },

  updateSubAdminStatus: {
    url: "/update-sub-admin-status",
    method: "post",
  },

  assignLeadToSubAdminBrandEnquiry: {
    url: "/assign-lead-to-subadmin-brand-enquiry",
    method: "post",
  },

  assignLeadToSubAdminFeatureEquipments: {
    url: "/assign-lead-to-subadmin-feature-equipments",
    method: "post",
  },
};

export default API_ENDPOINTS;