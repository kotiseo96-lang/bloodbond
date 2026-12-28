"use client";

import type React from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";

import { useDonors } from "@/hooks/useDonors";
import type { Donor } from "@/hooks/useDonors";
import { useLocations } from "@/hooks/useLocations";
import { useAuth } from "@/src/contexts/AuthContext";

import { Modal } from "@/src/components/ui/modal";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";

import Header from "@/src/components/site/Header";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/components/ui/table";
import Footer from "@/src/components/site/Footer";

const Page: React.FC = () => {
  const router = useRouter();
  const { user } = useAuth();

  const [showInquiryModal, setShowInquiryModal] = useState(false);
  const [selectedDonor, setSelectedDonor] = useState<Donor | null>(null);

  const [modalState, setModalState] = useState<"success" | "error" | null>(
    null,
  );
  const [modalMessage, setModalMessage] = useState("");

  const [inquiryForm, setInquiryForm] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [filters, setFilters] = useState({ blood_group:"", state:"", city:"", area:"", available:false });
  const [appliedFilters, setAppliedFilters] = useState(filters);

  const { donors, isLoading, error, recordDonorInquiry } = useDonors(appliedFilters);
  const { states, cities, areas, fetchCitiesByState, fetchAreasByCity } = useLocations();

  // ✅ ONLY LOGIC YOU NEED
  const handleBecomeDonor = () => {
    if (!user) {
      router.push("/signup/donor");
    } else {
      router.push("/dashboard");
    }
  };

  

  const validateInquiryForm = () => {
    if (!inquiryForm.name.trim()) return "Name is required";
    if (!inquiryForm.email.trim()) return "Email is required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inquiryForm.email.trim())) return "Please enter a valid email";
    if (!inquiryForm.phone.trim()) return "Phone is required";
    if (!/^\+?[0-9]{10,15}$/.test(inquiryForm.phone.trim())) return "Please enter a valid phone number, digits only";
    if (inquiryForm.name.trim().length > 200) return "Name is too long";
    if (inquiryForm.message.length > 5000) return "Message is too long";
    return null;
  };

  const handleInquiry = async () => {
    if (!selectedDonor) return;

    const error = validateInquiryForm();
    if (error) {
      setModalState("error");
      setModalMessage(error);
      return;
    }

    const result = await recordDonorInquiry(selectedDonor.id, {
      name: inquiryForm.name.trim(),
      email: inquiryForm.email.trim(),
      phone: inquiryForm.phone.trim(),
      message: inquiryForm.message.trim(),
    });

    if (result.success) {
      setModalState("success");
      setModalMessage(
        "Your request has been sent to our team. If it is approved, the donor will see your message and contact details.",
      );
      setInquiryForm({ name: "", email: "", phone: "", message: "" });
      setShowInquiryModal(false);
    } else {
      setModalState("error");
      setModalMessage(result.error || "Failed");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <>
      <Header />
      <div className="min-h-screen bg-background">
        
        {/* CONTENT */}
        <div className="pt-4 px-4">
          <div className="container mx-auto">
            <div className="container mx-auto px-4 h-16 flex justify-between items-center">
              {/* ✅ ONLY REDIRECT BUTTON */}
              <Button onClick={handleBecomeDonor}>Become Donor</Button>
            </div>

            <h1 className="text-3xl font-bold text-center mb-6">
              Find Blood Donors
            </h1>
            <div className="grid md:grid-cols-4 gap-4 mb-6">
          <select
            className="border rounded p-2"
            onChange={(e) =>
              setFilters({
                ...filters,
                blood_group: e.target.value,
              })
            }
          >
            <option value="">All Blood Groups</option>

            <option>A+</option>

            <option>A-</option>

            <option>B+</option>

            <option>B-</option>

            <option>O+</option>

            <option>O-</option>

            <option>AB+</option>

            <option>AB-</option>
          </select>

          <select
            aria-label="State"
            className="border rounded p-2 min-w-0 disabled:opacity-50"
            value={filters.state}
            onChange={(e) => {
              setFilters({ ...filters, state: e.target.value, city: "", area: "" });
              fetchCitiesByState(states.find((item) => item.name === e.target.value)?.id || "");
            }}
          >
            <option value="">All States</option>
            {states.map((item) => (
              <option key={item.id} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>

          <select
            aria-label="City"
            className="border rounded p-2 min-w-0 disabled:opacity-50"
            value={filters.city}
            disabled={!filters.state}
            onChange={(e) => {
              setFilters({ ...filters, city: e.target.value, area: "" });
              fetchAreasByCity(cities.find((item) => item.name === e.target.value)?.id || "");
            }}
          >
            <option value="">All Cities</option>
            {cities.map((item) => (
              <option key={item.id} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Area"
            className="border rounded p-2 min-w-0 disabled:opacity-50"
            value={filters.area}
            disabled={!filters.city || areas.length === 0}
            onChange={(e) => {
              setFilters({ ...filters, area: e.target.value });
            }}
          >
            <option value="">{filters.city && areas.length === 0 ? "No areas listed for this city" : "All Areas"}</option>
            {areas.map((item) => (
              <option key={item.id} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>

          <label>
            <input
              type="checkbox"
              onChange={(e) =>
                setFilters({
                  ...filters,
                  available: e.target.checked,
                })
              }
            />
            Available Now
          </label>

          <button
type="button"
className="
bg-red-600
text-white
px-5
py-2
rounded-lg
"
onClick={()=>{
 setAppliedFilters(filters);
}}
>
Apply Filters
</button>

<button
type="button"
className="
border
px-5
py-2
rounded-lg
"
onClick={()=>{

const empty={
blood_group:"",
state:"",
city:"",
area:"",
available:false
};

setFilters(empty);
setAppliedFilters(empty);
fetchCitiesByState("");

}}
>
Clear
</button>

        </div>

            {error ? (
              <p className="text-center">Could not load donors. Please try again.</p>
            ) : donors.length === 0 ? (
              <p className="text-center">No donors found</p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Blood Group</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Available</TableHead>
                      <TableHead>Action</TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {donors.map((donor) => (
                      <TableRow key={donor.id}>
                        <TableCell>{donor.blood_group}</TableCell>
                        <TableCell>
                          {[donor.area, donor.city].filter(Boolean).join(", ") || "—"}
                        </TableCell>
                        <TableCell>
                          {donor.is_available ? "Yes" : "No"}
                        </TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            onClick={() => {
                              setSelectedDonor(donor);
                              setShowInquiryModal(true);
                            }}
                          >
                            Contact
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </div>

        {/* INQUIRY MODAL ONLY */}
        {showInquiryModal && selectedDonor && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4">
            <div className="bg-white p-6 rounded-lg w-full max-w-md relative">
              <button
                onClick={() => setShowInquiryModal(false)}
                className="absolute top-3 right-3 text-gray-500 hover:text-black"
              >
                ✕
              </button>

              <h2 className="text-lg font-semibold mb-4">
                Contact a {selectedDonor.blood_group} donor
              </h2>
              <div className="space-y-3">
                <Input
                  placeholder="Your Name"
                  value={inquiryForm.name}
                  onChange={(e) =>
                    setInquiryForm({ ...inquiryForm, name: e.target.value })
                  }
                />

                <Input
                  placeholder="Your Email"
                  className="mt-3"
                  value={inquiryForm.email}
                  onChange={(e) =>
                    setInquiryForm({ ...inquiryForm, email: e.target.value })
                  }
                />

                <Input
                  placeholder="Your Phone"
                  className="mt-3"
                  value={inquiryForm.phone}
                  onChange={(e) =>
                    setInquiryForm({ ...inquiryForm, phone: e.target.value })
                  }
                />

                <Input
                  placeholder="Message (optional)"
                  className="mt-3"
                  value={inquiryForm.message}
                  onChange={(e) =>
                    setInquiryForm({ ...inquiryForm, message: e.target.value })
                  }
                />
              </div>

              <p className="text-sm text-gray-500 mt-3">
                Our team checks every request. If it is approved, the donor will see your name, phone, email and
                message.
              </p>

              <div className="flex justify-center mt-4">
                <Button onClick={handleInquiry}>Send</Button>
              </div>
            </div>
          </div>
        )}

        {/* STATUS MODAL */}
        {modalState && (
          <Modal
            isOpen={true}
            onClose={() => setModalState(null)}
            title={modalState === "success" ? "Success" : "Error"}
            message={modalMessage}
            type={modalState}
          />
        )}
      </div>
      <Footer />
    </>
  );
};

export default Page;
