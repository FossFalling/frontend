"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
import { StatusPill } from "@/components/order/status-pill";
import { Select } from "@/components/ui/select";
import { adminApi } from "@/lib/api/services";
import { getErrorMessage } from "@/lib/api/client";
import type { Order, OrderStatus } from "@/lib/api/types";
import { ORDER_STATUS_OPTIONS } from "@/lib/constants";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useRequireAuth } from "@/hooks/use-require-auth";

export default function AdminOrderDetailPage() {
  const auth = useRequireAuth({ adminOnly: true });
  const params = useParams<{ id: string }>();
  const orderId = params?.id;

  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadOrder = async () => {
    if (!auth.accessToken || !orderId) {
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const response = await adminApi.getOrderById(auth.accessToken, orderId);
      setOrder(response);
    } catch (loadError) {
      setError(getErrorMessage(loadError, "Could not load order"));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.accessToken, orderId]);

  const updateStatus = async (status: OrderStatus) => {
    if (!auth.accessToken || !order) {
      return;
    }
    setIsUpdating(true);
    setError(null);
    try {
      await adminApi.updateOrderStatus(auth.accessToken, order.id, status);
      await loadOrder();
    } catch (updateError) {
      setError(getErrorMessage(updateError, "Could not update order status"));
    } finally {
      setIsUpdating(false);
    }
  };

  if (!auth.isReady || isLoading) {
    return <Card className="py-14 text-center text-sm text-slate">Loading order detail...</Card>;
  }

  if (!order || error) {
    return (
      <Card className="space-y-2 border-rose-200 bg-rose-50 p-6">
        <p className="font-semibold text-rose-700">{error ?? "Order not found."}</p>
        <Link href="/admin/orders" className="text-sm font-semibold text-ink underline">
          Back to admin orders
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      <SectionHeading
        eyebrow="Admin"
        title={order.orderCode}
        description={`Created ${formatDate(order.createdAt)}`}
        rightSlot={<StatusPill status={order.orderStatus} />}
      />

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <Card className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate">Customer</p>
            {order.customer ? (
              <div className="text-sm text-slate">
                <p className="font-semibold text-ink">{order.customer.fullName}</p>
                <p>{order.customer.email}</p>
                <p>{order.customer.phone || "No phone"}</p>
              </div>
            ) : (
              <p className="text-sm text-slate">No customer data.</p>
            )}
          </Card>

          <Card className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate">Items</p>
            {order.items.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between rounded-xl border border-slate/20 bg-cloud p-3"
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
          </Card>
        </div>

        <Card className="space-y-4">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate">Manage</p>
          <Select
            value={order.orderStatus}
            disabled={isUpdating}
            onChange={(event) => void updateStatus(event.target.value as OrderStatus)}
          >
            {ORDER_STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </Select>
          <div className="text-sm text-slate">
            <p>Payment method: {order.paymentMethod}</p>
            <p>Payment status: {order.paymentStatus}</p>
            <p className="mt-2 text-xl font-black text-ink">{formatCurrency(order.totalAmount)}</p>
          </div>
          <Link href="/admin/orders">
            <Button variant="ghost" className="w-full">
              Back to list
            </Button>
          </Link>
        </Card>
      </div>
    </div>
  );
}
