"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

type AuthUser = {
  name: string;
  email: string;
};

type UnreadEnquiry = {
  _id: string;
  status: string;
  sellerResponse?: string;
  listingId?: {
    _id: string;
    title: string;
  };
};

export default function NavbarAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [unread, setUnread] = useState<UnreadEnquiry[]>([]);
  const [showNotifs, setShowNotifs] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    let active = true;
    async function checkAuth() {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        const result = await res.json();
        if (!active) return;

        const currentUser = result.data || null;
        setUser(currentUser);
        setLoaded(true);

        if (currentUser) {
          const notifRes = await fetch("/api/enquiries?unreadOnly=true", {
            cache: "no-store",
          });
          const notifData = await notifRes.json();
          if (active && notifRes.ok) {
            setUnread(notifData.data || []);
          }
        } else {
          setUnread([]);
        }
      } catch {
        if (active) setLoaded(true);
      }
    }
    checkAuth();
    return () => {
      active = false;
    };
  }, [pathname]);

  async function markAsRead(id: string) {
    try {
      const res = await fetch(`/api/enquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "markRead" }),
      });
      if (res.ok) {
        setUnread((prev) => prev.filter((item) => item._id !== id));
      }
    } catch {
      // Ignore
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setUnread([]);
    setShowNotifs(false);
    router.refresh();
  }

  if (!loaded) {
    return <div className="w-20 h-8" />;
  }

  if (!user) {
    return (
      <Link
        href="/login"
        className="text-sm font-medium text-[#315C50] border border-[#315C50] px-4 py-2 rounded-lg hover:bg-[#315C50] hover:text-white transition"
      >
        Sign In
      </Link>
    );
  }

  return (
    <div className="relative flex items-center gap-3">
      {/* Notification Bell */}
      <button
        type="button"
        onClick={() => setShowNotifs((prev) => !prev)}
        className="relative px-2.5 py-1.5 rounded-lg border border-gray-200 text-sm text-gray-700 hover:border-[#315C50]"
        title="Enquiry notifications"
      >
        🔔
        {unread.length > 0 && (
          <span className="ml-1 inline-flex items-center justify-center rounded-full bg-red-600 text-white text-xs font-bold px-1.5 py-0.5">
            {unread.length}
          </span>
        )}
      </button>

      {showNotifs && (
        <div className="absolute right-0 top-11 z-50 w-80 bg-white border border-gray-200 rounded-xl shadow-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-semibold text-[#202522]">
              Enquiry Updates
            </h4>
            <Link
              href="/dashboard"
              onClick={() => setShowNotifs(false)}
              className="text-xs text-[#315C50] hover:underline"
            >
              Open Dashboard
            </Link>
          </div>

          {unread.length === 0 ? (
            <p className="text-xs text-gray-500 py-2">
              No new enquiry responses.
            </p>
          ) : (
            <ul className="space-y-3 max-h-64 overflow-y-auto">
              {unread.map((item) => (
                <li
                  key={item._id}
                  className="border border-gray-100 rounded-lg p-2.5 bg-[#F7F8F5] text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-gray-800 truncate">
                      {item.listingId?.title || "Listing"}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full font-medium ${
                        item.status === "Accepted"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  {item.sellerResponse && (
                    <p className="text-gray-600 mt-1">{item.sellerResponse}</p>
                  )}
                  <button
                    type="button"
                    onClick={() => markAsRead(item._id)}
                    className="mt-2 text-[#315C50] font-medium hover:underline"
                  >
                    Mark as read
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <Link
        href="/profile"
        className="text-sm font-medium text-gray-700 hover:text-[#315C50] truncate max-w-[140px]"
        title={user.email}
      >
        {user.name}
      </Link>
      <button
        type="button"
        onClick={handleLogout}
        className="text-xs text-gray-500 hover:text-red-600"
      >
        Sign Out
      </button>
    </div>
  );
}

