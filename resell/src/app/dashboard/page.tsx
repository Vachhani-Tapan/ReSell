import Link from "next/link";
import Navbar from "@/components/Navbar";
import DashboardClient from "@/components/DashboardClient";

export default function DashboardPage() {
  return (
    <>
      <Navbar />

      <main className="min-h-[calc(100vh-73px)] bg-[#F7F8F5] px-6 py-10">
        <div className="max-w-7xl mx-auto">
          <Link href="/" className="text-[#315C50] hover:underline">
            ← Back to Explore
          </Link>

          <div className="mt-6 mb-8">
            <h1 className="text-3xl font-bold text-[#202522]">
              My Dashboard
            </h1>
            <p className="text-gray-600 mt-1">
              Manage your listings, respond to offers, and track your enquiries.
            </p>
          </div>

          <DashboardClient />
        </div>
      </main>
    </>
  );
}
