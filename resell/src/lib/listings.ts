export type ListingQueryParams = {
  search?: string;
  category?: string;
  condition?: string;
  listingType?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: string;
  includeSold?: boolean;
  includeInactive?: boolean;
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Builds a MongoDB filter object from marketplace discovery query parameters.
 */
export function buildListingFilter(params: ListingQueryParams): Record<string, unknown> {
  const filter: Record<string, unknown> = {};

  if (!params.includeSold) {
    filter.status = { $ne: "Sold" };
  }

  if (!params.includeInactive) {
    filter.isActive = { $ne: false };
  }

  const trimmedSearch = params.search?.trim();
  if (trimmedSearch) {
    const regex = escapeRegex(trimmedSearch);
    filter.$or = [
      { title: { $regex: regex, $options: "i" } },
      { description: { $regex: regex, $options: "i" } },
    ];
  }

  if (params.category && params.category !== "All") {
    filter.category = params.category;
  }

  if (params.condition && params.condition !== "All") {
    filter.condition = params.condition;
  }

  if (params.listingType && params.listingType !== "All") {
    filter.listingType = params.listingType;
  }

  const hasMin = params.minPrice !== undefined && params.minPrice !== "" && !Number.isNaN(Number(params.minPrice));
  const hasMax = params.maxPrice !== undefined && params.maxPrice !== "" && !Number.isNaN(Number(params.maxPrice));

  if (hasMin || hasMax) {
    const priceFilter: Record<string, number> = {};
    if (hasMin) priceFilter.$gte = Number(params.minPrice);
    if (hasMax) priceFilter.$lte = Number(params.maxPrice);
    filter.price = priceFilter;
  }

  return filter;
}

/**
 * Returns the MongoDB sort specification for a given sort key.
 */
export function getListingSortOption(sort?: string): Record<string, 1 | -1> {
  if (sort === "price-low") {
    return { price: 1, createdAt: -1 };
  }
  if (sort === "price-high") {
    return { price: -1, createdAt: -1 };
  }
  return { createdAt: -1 };
}

/**
 * Ranks listings by search relevance (title matches prioritized over description matches).
 */
export function sortByRelevance<T extends { title?: string; description?: string; createdAt?: string | Date }>(
  listings: T[],
  search?: string
): T[] {
  const query = search?.trim().toLowerCase();
  if (!query) return listings;

  const terms = query.split(/\s+/).filter(Boolean);

  const scoreItem = (item: T): number => {
    const title = (item.title || "").toLowerCase();
    const description = (item.description || "").toLowerCase();
    let score = 0;

    if (title.includes(query)) score += 10;
    if (title.startsWith(query)) score += 5;
    if (description.includes(query)) score += 3;

    for (const term of terms) {
      if (title.includes(term)) score += 4;
      if (description.includes(term)) score += 1;
    }

    return score;
  };

  return [...listings].sort((a, b) => {
    const diff = scoreItem(b) - scoreItem(a);
    if (diff !== 0) return diff;
    const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return dateB - dateA;
  });
}
