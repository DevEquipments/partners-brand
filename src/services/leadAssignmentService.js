import API_ENDPOINTS from "../endPoints/APIEndpoints";
import { apiRequest } from "../api/apiRequest";

/**
 * Builds multipart/form-data payload for assigning leads to a Sub Admin.
 *
 * Expected API contract:
 * - partners_admin_id (and main_admin_id for backward compatibility)
 * - sub_admin_id
 * - lead_ids[0], lead_ids[1], ...
 * - comment
 */
const buildAssignLeadFormData = ({ partnersAdminId, mainAdminId, subAdminId, leadIds, comment }) => {
  const resolvedAdminId = partnersAdminId ?? mainAdminId;

  if (resolvedAdminId === undefined || resolvedAdminId === null || String(resolvedAdminId).trim() === "") {
    throw new Error("Partner Admin ID is required to assign leads.");
  }

  if (subAdminId === undefined || subAdminId === null || String(subAdminId).trim() === "") {
    throw new Error("Please select a Sub Admin to assign.");
  }

  const normalizedIds = (Array.isArray(leadIds) ? leadIds : [leadIds])
    .map((id) => (id !== undefined && id !== null ? String(id).trim() : ""))
    .filter(Boolean);

  if (normalizedIds.length === 0) {
    throw new Error("At least one lead must be selected.");
  }

  const cleanAdminId = String(resolvedAdminId).trim();
  const formData = new FormData();
  formData.append("partners_admin_id", cleanAdminId);
  formData.append("main_admin_id", cleanAdminId);
  formData.append("sub_admin_id", String(subAdminId).trim());

  normalizedIds.forEach((id, index) => {
    formData.append(`lead_ids[${index}]`, id);
  });

  formData.append("comment", comment ? String(comment).trim() : "");

  return formData;
};

const executeLeadAssignment = async (endpoint, payload, options = {}) => {
  const formData = buildAssignLeadFormData(payload);

  const response = await apiRequest({
    ...endpoint,
    data: formData,
    ...options,
  });

  if (response?.success === false || response?.status === false) {
    const err = new Error(response?.message || "Failed to assign leads to Sub Admin.");
    err.errors = response?.errors || {};
    err.data = response?.data;
    throw err;
  }

  return response;
};

export const leadAssignmentService = {
  /**
   * Assign Brand Enquiry leads to a Sub Admin.
   * Calls: POST /assign-lead-to-subadmin-brand-enquiry
   */
  assignBrandEnquiryLeads(payload, options = {}) {
    return executeLeadAssignment(
      API_ENDPOINTS.assignLeadToSubAdminBrandEnquiry,
      payload,
      options
    );
  },

  /**
   * Assign Feature Equipment Quote leads to a Sub Admin.
   * Calls: POST /assign-lead-to-subadmin-feature-equipments
   */
  assignFeatureEquipmentLeads(payload, options = {}) {
    return executeLeadAssignment(
      API_ENDPOINTS.assignLeadToSubAdminFeatureEquipments,
      payload,
      options
    );
  },
};

export default leadAssignmentService;
