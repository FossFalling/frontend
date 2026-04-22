"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cartApi, productApi } from "@/lib/api/services";
import type { ProductDetail } from "@/lib/api/types";
import { getErrorMessage } from "@/lib/api/client";
import { formatCurrency } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const auth = useAuth();
  const id = params?.id;

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      return;
    }

    const loadProduct = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await productApi.getProductById(id);
        setProduct(response);
      } catch (loadError) {
        setError(getErrorMessage(loadError, "Could not load product details"));
      } finally {
        setIsLoading(false);
      }
    };

    void loadProduct();
  }, [id]);

  const activeImage = useMemo(() => product?.images?.[selectedImage]?.imageUrl, [product, selectedImage]);

  const handleAddToCart = async () => {
    if (!product) {
      return;
    }

    if (!auth.accessToken) {
      router.push("/login");
      return;
    }

    setIsAdding(true);
    setNotice(null);
    setError(null);

    try {
      await cartApi.addItem(auth.accessToken, {
        productId: product.id,
        quantity
      });
      setNotice("Product added to cart.");
    } catch (addError) {
      setError(getErrorMessage(addError, "Unable to add product"));
    } finally {
      setIsAdding(false);
    }
  };

  if (isLoading) {
    return <Card className="py-16 text-center text-sm text-slate">Loading product...</Card>;
  }

  if (error || !product) {
    return (
      <Card className="space-y-3 border-rose-200 bg-rose-50 p-6">
        <p className="font-semibold text-rose-700">{error ?? "Product not found."}</p>
        <Link href="/" className="text-sm font-semibold text-ink underline">
          Back to catalog
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      <Link href="/" className="text-sm font-semibold text-slate underline">
        Back to catalog
      </Link>

      <section className="grid gap-5 lg:grid-cols-2">
        <Card className="space-y-3">
          <div className="h-80 overflow-hidden rounded-xl bg-mist">
            {activeImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={activeImage} alt={product.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate">No image</div>
            )}
          </div>

          <div className="grid grid-cols-4 gap-2">
            {(product.images.length ? product.images : [{ id: "fallback", imageUrl: "" }]).map((image, index) => (
              <button
                key={image.id}
                className={`h-16 overflow-hidden rounded-lg border ${
                  selectedImage === index ? "border-moss" : "border-slate/20"
                }`}
                onClick={() => setSelectedImage(index)}
              >
                {image.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={image.imageUrl} alt={`${product.name}-${index + 1}`} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-slate">No image</div>
                )}
              </button>
            ))}
          </div>
        </Card>

        <Card className="space-y-4">
          <div className="space-y-2">
            <Badge tone={product.status === "active" ? "success" : "warning"}>{product.status}</Badge>
            <h1 className="font-heading text-3xl font-black text-ink">{product.name}</h1>
            <p className="text-sm text-slate">{product.description}</p>
          </div>

          <div className="space-y-1 rounded-xl border border-slate/20 bg-mist p-4">
            <p className="text-3xl font-black text-ink">{formatCurrency(Number(product.price))}</p>
            <p className="text-sm text-slate">
              Category: {product.category?.name ?? "Uncategorized"} | Stock: {product.stock}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-[120px_1fr]">
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-[0.14em] text-slate">Quantity</label>
              <Input
                type="number"
                min={1}
                max={Math.max(1, product.stock)}
                value={quantity}
                onChange={(event) => setQuantity(Number(event.target.value || 1))}
              />
            </div>
            <div className="flex items-end">
              <Button
                className="w-full"
                disabled={product.stock < 1}
                loading={isAdding}
                onClick={handleAddToCart}
              >
                {product.stock < 1 ? "Out of stock" : "Add to cart"}
              </Button>
            </div>
          </div>

          {notice ? <p className="text-sm font-semibold text-emerald-700">{notice}</p> : null}
          {error ? <p className="text-sm font-semibold text-rose-700">{error}</p> : null}
        </Card>
      </section>
    </div>
  );
}
