import ProductCard from "./ProductCard";

type Listing = {
  _id: string;
  title: string;
  price: number;
  category: string;
  condition: string;
  listingType: string;
  images: string[];
  status: string;
};

type ProductGridProps = {
  products: Listing[];
  emptyMessage?: string;
};

export default function ProductGrid({
  products,
  emptyMessage = "No listings found matching your criteria.",
}: ProductGridProps) {
  if (!products || products.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
        <p className="text-gray-600 text-lg font-medium">{emptyMessage}</p>
        <p className="text-gray-400 text-sm mt-2">
          Try adjusting your search keywords or clearing some filters.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {products.map((product) => (
        <ProductCard
          key={product._id}
          id={product._id}
          title={product.title}
          price={product.price}
          category={product.category}
          condition={product.condition}
          listingType={product.listingType}
          image={product.images?.[0] || ""}
          status={product.status}
        />
      ))}
    </div>
  );
}
