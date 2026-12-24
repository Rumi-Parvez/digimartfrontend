"use client";

import { useQuery } from "@tanstack/react-query";
import { api, ApiResponse } from "@/lib/api";
import { ProductCardData } from "@/components/products/product-card";

export interface FeaturedCreatorData {
  id: string;
  name: string;
  image?: string | null;
  storeName?: string | null;
  bio?: string | null;
  verified?: boolean;
  productsCount: number;
  totalSales: number;
  avgRating: number;
}

export interface HomeReviewData {
  id: string;
  productId: string;
  productName?: string;
  productSlug?: string;
  buyerName: string;
  buyerImage?: string | null;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface HomePayload {
  featured: ProductCardData[];
  trending: ProductCardData[];
  recent: ProductCardData[];
  featuredCreators: FeaturedCreatorData[];
  customerReviews: HomeReviewData[];
  stats: {
    approvedProducts: number;
    sellers: number;
    buyers: number;
    assetTypes: number;
    totalReviews: number;
    averageRating: number;
  };
}

export function useHomeData() {
  return useQuery({
    queryKey: ["public", "home"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<HomePayload>>("/home");
      return res.data.data;
    },
    staleTime: 60 * 1000,
    retry: 1,
  });
}
