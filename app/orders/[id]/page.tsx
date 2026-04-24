"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
import { StatusPill } from "@/components/order/status-pill";
import { getErrorMessage } from "@/lib/api/client";
import { orderApi } from "@/lib/api/services";
import type { Order } from "@/lib/api/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useRequireAuth } from "@/hooks/use-require-auth";

export default function OrderDetailPage() {
  const auth = useRequireAuth();
  const params = useParams<{ id: string }>();
  const orderId = params?.id;

  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!auth.isAuthenticated || !auth.accessToken || !orderId) {
      return;
    }
    const loadOrder = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await orderApi.getById(auth.accessToken!, orderId);
        setOrder(response);
      } catch (loadError) {
        setError(getErrorMessage(loadError, "Could not load order"));
      } finally {
        setIsLoading(false);
      }
    };

    void loadOrder();
  }, [auth.accessToken, auth.isAuthenticated, orderId]);

  if (!auth.isReady || isLoading) {
    return <Card className="py-14 text-center text-sm text-slate">Loading order...</Card>;
  }

  if (!order || error) {
    return (
      <Card className="space-y-2 border-rose-200 bg-rose-50 p-6">
        <p className="font-semibold text-rose-700">{error ?? "Order not found."}</p>
        <Link href="/orders" className="text-sm font-semibold text-ink underline">
          Back to orders
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      <SectionHeading
        eyebrow="Order Detail"
        title={order.orderCode}
        description={`Created ${formatDate(order.createdAt)}`}
        rightSlot={<StatusPill status={order.orderStatus} />}
      />

      <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
        <div className="space-y-4">
          <Card className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.17em] text-slate">Items</p>
            <div className="space-y-3">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-slate/20 bg-cloud p-3"
                >
                  <div>
                    <p className="font-semibold text-ink">{item.productNameSnapshot}</p>
                    <p className="text-xs text-slate">
                      {item.quantity} x {formatCurrency(item.unitPriceSnapshot)}
                    </p>
                  </div>
                  <p className="font-semibold text-ink">{formatCurrency(item.subtotal)}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.17em] text-slate">Status Timeline</p>
            {order.statusHistory?.length ? (
              <div className="space-y-2">
                {order.statusHistory.map((history) => (
                  <div key={history.id} className="rounded-xl border border-slate/20 bg-cloud p-3">
                    <p className="text-sm font-semibold text-ink">
                      {history.fromStatus ?? "none"} to {history.toStatus}
                    </p>
                    <p className="text-xs text-slate">{history.note || "No note"}</p>
                    <p className="text-xs text-slate">{formatDate(history.createdAt)}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate">No status history records.</p>
            )}
          </Card>
        </div>

        <Card className="space-y-4">
          <p className="text-xs font-bold uppercase tracking-[0.17em] text-slate">Shipment</p>
          <div className="space-y-1 text-sm text-slate">
            <p className="font-semibold text-ink">{order.shippingAddress.fullName}</p>
            <p>{order.shippingAddress.phone}</p>
            <p>{order.shippingAddress.address}</p>
            <p>
              {[order.shippingAddress.ward, order.shippingAddress.district, order.shippingAddress.city]
                .filter(Boolean)
                .join(", ")}
            </p>
          </div>
          <div className="border-t border-slate/20 pt-3 text-sm">
            <p className="text-slate">
              Payment: <span className="font-semibold text-ink">{order.paymentMethod}</span>
            </p>
            <p className="text-slate">
              Payment status: <span className="font-semibold text-ink">{order.paymentStatus}</span>
            </p>
            <p className="mt-2 text-xl font-black text-ink">{formatCurrency(order.totalAmount)}</p>
          </div>
          <Link href="/orders">
            <Button variant="ghost" className="w-full">
              Back to orders
            </Button>
          </Link>
        </Card>
      </div>
    </div>
  );
}
