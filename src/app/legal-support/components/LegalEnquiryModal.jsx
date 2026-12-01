"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  Typography,
  Box,
  Stack,
  Alert,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import GavelIcon from "@mui/icons-material/Gavel";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import apiClient, { API_ROUTES } from "@/lib/api";

export default function LegalEnquiryModal({
  open,
  onClose,
  initialService = null,
  services = [],
  customer = null,
  defaultCity = "",
}) {
  const [serviceTitle, setServiceTitle] = useState("");
  const [cityName, setCityName] = useState("");
  const [propertyAddress, setPropertyAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submittedEnquiry, setSubmittedEnquiry] = useState(null);

  useEffect(() => {
    if (open) {
      setServiceTitle(initialService?.title || services[0]?.title || "Rent & Lease Agreements");
      setCityName(defaultCity || "");
      setPropertyAddress("");
      setNotes("");
      setError("");
      setSubmittedEnquiry(null);
    }
  }, [open, initialService, defaultCity, services]);

  const matchedService = services.find((s) => s.title === serviceTitle);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!serviceTitle.trim()) {
      setError("Please select a legal service.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiClient.post(API_ROUTES.LEGAL_ENQUIRIES, {
        serviceTitle: serviceTitle.trim(),
        serviceSlug: matchedService?.slug || "",
        cityName: cityName.trim(),
        propertyAddress: propertyAddress.trim(),
        notes: notes.trim(),
      });

      if (res.data?.success) {
        setSubmittedEnquiry(res.data.data);
      } else {
        setError(res.data?.message || "Failed to submit enquiry.");
      }
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        "Could not submit your request. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={submitting ? undefined : onClose}
      maxWidth="sm"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            borderRadius: "20px",
            overflow: "hidden",
          },
        },
      }}
    >
      <DialogTitle
        component="div"
        sx={{
          borderBottom: "1px solid #e2e8f0",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          py: 2.25,
          px: 3,
          bgcolor: "#f8fafc",
        }}
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#0028b8] text-white flex items-center justify-center shrink-0">
            <GavelIcon fontSize="small" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900 leading-snug">
              {submittedEnquiry ? "Request Received" : "Request Legal Support"}
            </h3>
            <p className="text-xs text-slate-500">
              Zero upfront payment — our legal team connects &amp; delivers online
            </p>
          </div>
        </div>
        <IconButton onClick={onClose} size="small" disabled={submitting}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      {submittedEnquiry ? (
        <>
          <DialogContent sx={{ p: 4, textAlign: "center" }}>
            <Box
              sx={{
                width: 64,
                height: 64,
                borderRadius: "9999px",
                bgcolor: "#ecfdf5",
                color: "#059669",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mx: "auto",
                mb: 2,
                mt: "30px",
              }}
            >
              <CheckCircleIcon sx={{ fontSize: 36 }} />
            </Box>
            <Typography variant="h6" fontWeight={800} color="#0f172a" mb={1}>
              Legal Enquiry Submitted!
            </Typography>
            <Typography variant="body2" color="#475569" mb={3}>
              We have logged your request for{" "}
              <strong className="text-[#0028b8]">{submittedEnquiry.serviceTitle}</strong>. Our
              legal expert will contact you on{" "}
              <strong>{customer?.phone || "your registered number"}</strong>. Once your
              document is finalized, you can download it directly from your Profile.
            </Typography>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1.5}
              sx={{ justifyContent: "center", mt: "30px" }}
            >
              <Link
                href="/profile?tab=legal"
                onClick={onClose}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0028b8] hover:bg-[#001f8f] text-white text-sm font-bold transition shadow-sm"
              >
                <span>Track in My Profile</span>
                <ArrowForwardIcon sx={{ fontSize: 16 }} />
              </Link>
              <Button
                variant="outlined"
                onClick={onClose}
                sx={{
                  borderRadius: "12px",
                  textTransform: "none",
                  fontWeight: 700,
                }}
              >
                Done
              </Button>
            </Stack>
          </DialogContent>
        </>
      ) : (
        <form onSubmit={handleSubmit}>
          <DialogContent sx={{ p: 3, display: "flex", flexDirection: "column", gap: 2.25 }}>
            {error && (
              <Alert severity="error" sx={{ borderRadius: "12px" }}>
                {error}
              </Alert>
            )}

            {/* Logged-in customer info strip */}
            {customer && (
              <Box
                sx={{
                  p: 1.75,
                  borderRadius: "12px",
                  bgcolor: "#eff6ff",
                  border: "1px solid #bfdbfe",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 1,
                }}
              >
                <Typography variant="caption" color="#1e3a8a" fontWeight={700}>
                  Requesting as: {customer.name}
                </Typography>
                <Typography variant="caption" color="#1d4ed8" fontWeight={700}>
                  Phone: {customer.phone}
                </Typography>
              </Box>
            )}

            {/* Service selection */}
            <FormControl size="small" fullWidth required disabled={submitting}>
              <InputLabel>Select Legal Service</InputLabel>
              <Select
                label="Select Legal Service"
                value={serviceTitle}
                onChange={(e) => setServiceTitle(e.target.value)}
              >
                {services.map((srv) => (
                  <MenuItem key={srv.slug} value={srv.title}>
                    {srv.title}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* City */}
            <TextField
              label="City / Jurisdiction"
              placeholder="e.g. Noida, Greater Noida, Gurgaon"
              size="small"
              fullWidth
              value={cityName}
              onChange={(e) => setCityName(e.target.value)}
              disabled={submitting}
            />

            {/* Property address / details */}
            <TextField
              label="Property Address / Project Name (Optional)"
              placeholder="e.g. Tower B-402, Sector 75, Noida"
              size="small"
              fullWidth
              value={propertyAddress}
              onChange={(e) => setPropertyAddress(e.target.value)}
              disabled={submitting}
            />

            {/* Requirements / notes */}
            <TextField
              label="Your Requirements / Party Details (Optional)"
              placeholder="Share tenant/landlord details, lease tenure, or specific legal questions..."
              multiline
              rows={3}
              size="small"
              fullWidth
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              disabled={submitting}
            />
          </DialogContent>

          <DialogActions
            sx={{
              px: 3,
              py: 2,
              borderTop: "1px solid #e2e8f0",
              bgcolor: "#f8fafc",
              gap: 1,
            }}
          >
            <Button
              onClick={onClose}
              variant="outlined"
              disabled={submitting}
              sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 700 }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={submitting}
              sx={{
                bgcolor: "#0028b8",
                "&:hover": { bgcolor: "#001f8f" },
                borderRadius: "10px",
                textTransform: "none",
                fontWeight: 700,
                px: 3,
              }}
            >
              {submitting ? "Submitting Request..." : "Submit Legal Enquiry"}
            </Button>
          </DialogActions>
        </form>
      )}
    </Dialog>
  );
}
