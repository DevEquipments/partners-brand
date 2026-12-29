import { useState, useEffect, useMemo } from "react";
import { UserCheck, Users, MessageSquare, AlertCircle, Send } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useBrand } from "../../hooks/useBrand";
import { subAdminService } from "../../services/subAdminService";
import { leadAssignmentService } from "../../services/leadAssignmentService";
import { normalizeSubAdminStatus } from "../../utils/subAdminStatus";
import { getApiErrorMessage } from "../../utils/errorHandler";
import Modal from "../common/Modal";
import SearchableSelect from "../common/SearchableSelect";
import Button from "../common/Button";
import toast from "react-hot-toast";

/**
 * Reusable Modal for Main Admin to assign one or multiple leads to a Sub Admin.
 * Supports:
 * - "brand_enquiry" -> POST /assign-lead-to-subadmin-brand-enquiry
 * - "feature_equipments" -> POST /assign-lead-to-subadmin-feature-equipments
 */
export const AssignLeadsModal = ({
  isOpen,
  onClose,
  leads = [],
  leadType = "brand_enquiry", // "brand_enquiry" | "feature_equipments"
  onSuccess,
}) => {
  const { user } = useAuth();
  const { brandId } = useBrand();

  const [subAdmins, setSubAdmins] = useState([]);
  const [isLoadingSubAdmins, setIsLoadingSubAdmins] = useState(false);
  const [loadError, setLoadError] = useState(null);

  const [selectedSubAdminId, setSelectedSubAdminId] = useState("");
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const partnersAdminId = user?.partners_admin_id ?? user?.admin_id ?? user?.id ?? null;

  // Reset modal form state when opening
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  if (prevIsOpen !== isOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) {
      setSelectedSubAdminId("");
      setComment("");
      setSubmitError(null);
      setLoadError(null);
    }
  }

  // Fetch real Sub Admins from backend whenever modal opens
  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;

    const fetchList = async () => {
      if (!brandId) {
        if (isMounted) {
          setLoadError("Brand identifier is unavailable. Please verify your session.");
        }
        return;
      }

      setIsLoadingSubAdmins(true);
      try {
        const res = await subAdminService.fetchSubAdmins(brandId);
        if (isMounted) {
          const list = Array.isArray(res?.sub_admins) ? res.sub_admins : [];
          setSubAdmins(list);
          setLoadError(null);
        }
      } catch (err) {
        if (isMounted) {
          setLoadError(getApiErrorMessage(err, "Failed to load Sub Admins."));
        }
      } finally {
        if (isMounted) {
          setIsLoadingSubAdmins(false);
        }
      }
    };

    fetchList();

    return () => {
      isMounted = false;
    };
  }, [isOpen, brandId]);

  const subAdminOptions = useMemo(() => {
    return subAdmins.map((sa) => {
      const statusInfo = normalizeSubAdminStatus(sa.status, sa.status_text);
      const companyPart = sa.company_name ? ` • ${sa.company_name}` : "";
      const statusPart = statusInfo.isActive === false ? " (Inactive)" : "";

      return {
        value: String(sa.id),
        label: `@${sa.username}${companyPart}${statusPart}`,
        isDisabled: statusInfo.isActive === false,
        subAdmin: sa,
      };
    });
  }, [subAdmins]);

  const selectedSubAdmin = useMemo(() => {
    return subAdmins.find((sa) => String(sa.id) === String(selectedSubAdminId)) || null;
  }, [subAdmins, selectedSubAdminId]);

  const leadIds = useMemo(() => {
    return (leads || [])
      .map((l) => l?.id)
      .filter((id) => id !== undefined && id !== null && String(id).trim() !== "");
  }, [leads]);

  const handleAssign = async (e) => {
    e?.preventDefault?.();
    if (isSubmitting) return;

    setSubmitError(null);

    if (!partnersAdminId) {
      setSubmitError("Authenticated Partner Admin ID is missing. Please re-login.");
      return;
    }

    if (!selectedSubAdminId) {
      setSubmitError("Please select a Sub Admin.");
      return;
    }

    if (leadIds.length === 0) {
      setSubmitError("No valid leads selected for assignment.");
      return;
    }

    setIsSubmitting(true);
    try {
      const assignFn =
        leadType === "feature_equipments"
          ? leadAssignmentService.assignFeatureEquipmentLeads
          : leadAssignmentService.assignBrandEnquiryLeads;

      const response = await assignFn({
        partnersAdminId,
        mainAdminId: partnersAdminId,
        subAdminId: selectedSubAdminId,
        leadIds,
        comment,
      });

      const successMessage = response?.message || "Lead assigned to partner successfully";
      toast.success(successMessage, { id: "assign-leads-success" });

      if (typeof onSuccess === "function") {
        onSuccess({
          subAdmin: selectedSubAdmin,
          subAdminId: selectedSubAdminId,
          leadIds,
          comment: comment.trim(),
          response,
        });
      }

      onClose?.();
    } catch (err) {
      const msg = getApiErrorMessage(err, "Failed to assign leads. Please try again.");
      setSubmitError(msg);
      if (!err?.toastShown) {
        toast.error(msg, { id: "assign-leads-error" });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const leadTypeLabel =
    leadType === "feature_equipments" ? "Feature Equipment Quote" : "Customer Enquiry";

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      preventClose={isSubmitting}
      title="Assign Leads to Sub Admin"
      subtitle={`Assign ${leadIds.length} ${leadTypeLabel}${leadIds.length === 1 ? "" : "s"} to a partner operator`}
      maxWidth="max-w-lg"
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={handleAssign}
            isLoading={isSubmitting}
            disabled={isSubmitting || isLoadingSubAdmins || !selectedSubAdminId || leadIds.length === 0}
            icon={Send}
          >
            Assign {leadIds.length > 1 ? `(${leadIds.length})` : "Lead"}
          </Button>
        </div>
      }
    >
      <form onSubmit={handleAssign} className="space-y-4">
        {/* Error Banner */}
        {(submitError || loadError) && (
          <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 flex items-start gap-2 text-xs text-red-700 dark:text-red-300">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{submitError || loadError}</span>
          </div>
        )}

        {/* Selected Leads Summary */}
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-orange-500" />
              <span>Selected Leads</span>
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-500/15 text-orange-600 dark:text-orange-400 border border-orange-500/20">
              {leadIds.length} Selected
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
            {leads.slice(0, 6).map((item) => {
              const displayName = item.full_name || item.name || item.customer_name || `Lead #${item.id}`;
              return (
                <span
                  key={item.id}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                >
                  <span className="font-mono text-[10px] text-orange-600 dark:text-orange-400">
                    #{item.id}
                  </span>
                  <span className="truncate max-w-[140px]">{displayName}</span>
                </span>
              );
            })}
            {leads.length > 6 && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-200/70 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                +{leads.length - 6} more
              </span>
            )}
          </div>
        </div>

        {/* Sub Admin Selector */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
            <UserCheck className="w-3.5 h-3.5 text-orange-500" />
            <span>Select Sub Admin *</span>
          </label>
          <SearchableSelect
            options={subAdminOptions}
            value={selectedSubAdminId}
            onChange={(val) => {
              setSelectedSubAdminId(val || "");
              setSubmitError(null);
            }}
            placeholder={
              isLoadingSubAdmins
                ? "Loading Sub Admins..."
                : subAdminOptions.length === 0
                ? "No Sub Admins available"
                : "Search and select Sub Admin..."
            }
            isLoading={isLoadingSubAdmins}
            isDisabled={isLoadingSubAdmins || isSubmitting}
            isClearable={false}
          />
          {!isLoadingSubAdmins && subAdmins.length === 0 && !loadError && (
            <p className="text-[11px] text-amber-600 dark:text-amber-400">
              No Sub Admins found for this brand. Create a Sub Admin first.
            </p>
          )}
        </div>

        {/* Comment Field */}
        <div className="space-y-1.5">
          <label
            htmlFor="assign-lead-comment"
            className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5"
          >
            <MessageSquare className="w-3.5 h-3.5 text-orange-500" />
            <span>Assignment Comment</span>
          </label>
          <textarea
            id="assign-lead-comment"
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            disabled={isSubmitting}
            placeholder="Add instructions or context for the Sub Admin (optional)..."
            className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-lg text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:border-orange-500 transition-colors resize-none"
          />
        </div>
      </form>
    </Modal>
  );
};

export default AssignLeadsModal;
