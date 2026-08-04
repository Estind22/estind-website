import React from "react";
import { Paper, Typography, Divider } from "@mui/material";

export default function ServiceOrderCard({ order }) {
  const getStatusBgColor = (status) => {
    switch (status) {
      case "Pending": return "bg-amber-50 text-amber-700 border-amber-200";
      case "Accepted": return "bg-blue-50 text-blue-700 border-blue-200";
      case "In Progress": return "bg-indigo-50 text-indigo-700 border-indigo-200";
      case "Completed": return "bg-green-50 text-green-700 border-green-200";
      case "Cancelled": return "bg-red-50 text-red-700 border-red-200";
      default: return "bg-zinc-50 text-zinc-700 border-zinc-200";
    }
  };

  return (
    <Paper
      elevation={0}
      sx={{ p: 3, borderRadius: 3, border: 1, borderColor: "grey.200", bgcolor: "white" }}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Left Side: Order & Payment Details */}
        <div className="space-y-4 md:border-r md:border-zinc-100 md:pr-6 flex flex-col justify-between">
          <div className="space-y-3">
            <div>
              <span className="text-[10px] text-zinc-400 font-bold block">ORDER NUMBER</span>
              <span className="font-mono text-sm font-black text-zinc-800">{order.orderId}</span>
            </div>
            
            <div>
              <span className="text-[10px] text-zinc-400 font-bold block">BOOKED ON</span>
              <span className="text-xs font-semibold text-zinc-700">
                {new Date(order.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })} at {new Date(order.createdAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
              </span>
            </div>

            <div className="h-[1px] bg-zinc-100 w-full" />

            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-400 font-bold">Payment Status:</span>
                <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${
                  order.paymentStatus === "Paid"
                    ? "bg-green-50 text-green-700 border-green-200"
                    : order.paymentStatus === "Failed"
                    ? "bg-red-50 text-red-700 border-red-200"
                    : "bg-amber-50 text-amber-700 border-amber-200"
                }`}>
                  {order.paymentStatus}
                </span>
              </div>
              {order.paymentDetails?.razorpayPaymentId && (
                <div className="text-[11px] text-zinc-500">
                  Payment ID: <span className="font-mono font-semibold text-zinc-700">{order.paymentDetails.razorpayPaymentId}</span>
                </div>
              )}
              {order.paymentDetails?.paidAt && (
                <div className="text-[11px] text-zinc-500">
                  Paid On: <span className="font-semibold text-zinc-700">{new Date(order.paymentDetails.paidAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })} at {new Date(order.paymentDetails.paidAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}</span>
                </div>
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-zinc-100 flex justify-between items-center w-full">
            <span className="text-sm font-bold text-zinc-800">Total Paid</span>
            <span className="text-lg font-black text-zinc-950">₹{order.total}</span>
          </div>
        </div>

        {/* Right Side: Service Item Details */}
        <div className="flex flex-col justify-between">
          <div className="space-y-3">
            <span className="text-[10px] text-zinc-400 font-bold block">SERVICES IN ORDER</span>
            <div className="space-y-3">
              {order.items?.map((item) => (
                <div
                  key={item._id}
                  className="flex justify-between items-center gap-4 p-3 bg-zinc-50 rounded-xl border border-zinc-100 hover:border-zinc-200 transition duration-150"
                >
                  <div className="space-y-0.5">
                    <h4 className="font-bold text-sm text-zinc-900 leading-snug">
                      {item.service?.name || "Service Package"}
                    </h4>
                    <p className="text-xs text-zinc-500">
                      Price Snapshot: ₹{item.priceAtBooking}
                    </p>
                  </div>
                  <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${getStatusBgColor(item.orderStatus)}`}>
                    {item.orderStatus}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </Paper>
  );
}
