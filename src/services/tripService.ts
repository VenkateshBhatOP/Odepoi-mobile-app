import { apiRequest } from "./api";

export interface Trip {
    id: string;
    title: string;
    coverUrl?: string;
    startDate?: string;
    endDate?: string;
    likeCount?: number;
}

export async function getTrips(sort: "popular" | "newest" | "upcoming" = "newest"): Promise<Trip[]> {
    const query = sort === "newest" ? "" : `?sort=${sort}`;
    return apiRequest<Trip[]>(`/trips${query}`);
}
