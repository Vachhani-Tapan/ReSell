import { Suspense } from "react";
import Link from "next/link";
import NavbarAuth from "./NavbarAuth";

export default function Navbar() {
  return (
    <nav className="w-full bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">

        {/* Logo */}
        <Link href="/" className="text-2xl font-bold text-[#315C50]">
          CampusCart
        </Link>

        {/* Navigation Links */}
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="text-gray-700 hover:text-[#315C50]"
          >
            Explore
          </Link>

          <Link
            href="/favorites"
            className="text-gray-700 hover:text-[#315C50]"
          >
            Favorites
          </Link>

          <Link
            href="/dashboard"
            className="text-gray-700 hover:text-[#315C50]"
          >
            My Dashboard
          </Link>
        </div>

        {/* Auth & Add Listing */}
        <div className="flex items-center gap-4">
          <Suspense fallback={<div className="w-20 h-8" />}>
            <NavbarAuth />
          </Suspense>

          <Link
            href="/add-listing"
            className="bg-[#315C50] text-white px-5 py-2.5 rounded-lg hover:bg-[#26483F]"
          >
            + Add Listing
          </Link>
        </div>

      </div>
    </nav>
  );
}
