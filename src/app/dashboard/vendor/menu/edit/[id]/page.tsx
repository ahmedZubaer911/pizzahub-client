"use client";

import { useEffect, useState, FormEvent, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ImagePlus, Loader2, Save } from "lucide-react";
import { toast } from "sonner";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const categories = [
  "Classic",
  "Vegetarian",
  "Meat Lovers",
  "Specialty",
  "Sides",
  "Beverages",
  "Other",
];

interface MenuItem {
  _id: string;
  itemName: string;
  category: string;
  description: string;
  price: number;
  location: string;
  images: string[];
  status: "pending" | "approved" | "rejected";
}

function EditMenuContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const id = searchParams.get("id") || "";

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [itemName, setItemName] = useState("");
  const [category, setCategory] = useState("");
  const [customCategory, setCustomCategory] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [location, setLocation] = useState("");
  const [existingImage, setExistingImage] = useState("");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [originalData, setOriginalData] = useState({
    itemName: "",
    category: "",
    description: "",
    price: "",
    location: "",
    image: "",
  });

  // Get the vendor's JWT
  const getToken = async () => {
    const response = await fetch(`${API_URL}/api/auth/token`, {
      credentials: "include",
    });

    const result = await response.json();

    if (!response.ok || !result.token) {
      throw new Error("Authentication failed. Please sign in again.");
    }

    return result.token as string;
  };

  // Fetch the vendor's menu and find the selected item
  useEffect(() => {
    const fetchMenuItem = async () => {
      try {
        setLoading(true);

        const token = await getToken();

        const response = await fetch(`${API_URL}/api/menu/my-menu`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load menu item.");
        }

        const item: MenuItem | undefined = result.data?.find(
          (menuItem: MenuItem) => menuItem._id === id,
        );

        if (!item) {
          throw new Error("Menu item not found.");
        }

        setItemName(item.itemName);
        setDescription(item.description);
        setPrice(String(item.price));
        setLocation(item.location);
        setExistingImage(item.images?.[0] || "");

        setOriginalData({
          itemName: item.itemName,
          category: item.category,
          description: item.description,
          price: String(item.price),
          location: item.location,
          image: item.images?.[0] || "",
        });

        if (categories.includes(item.category)) {
          setCategory(item.category);
        } else {
          setCategory("Other");
          setCustomCategory(item.category);
        }
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Something went wrong.",
        );
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchMenuItem();
  }, [id]);

  const finalCategory =
    category === "Other" ? customCategory.trim() : category.trim();

  const hasChanges =
    itemName.trim() !== originalData.itemName ||
    finalCategory !== originalData.category ||
    description.trim() !== originalData.description ||
    price !== originalData.price ||
    location.trim() !== originalData.location ||
    selectedImage !== null;

  // Submit updated menu item
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const finalCategory =
      category === "Other" ? customCategory.trim() : category.trim();

    const numericPrice = Number(price);

    if (
      !itemName.trim() ||
      !finalCategory ||
      !description.trim() ||
      !location.trim() ||
      !Number.isFinite(numericPrice) ||
      numericPrice <= 0
    ) {
      toast.warning("Please provide valid details for all fields.");
      return;
    }

    try {
      setSaving(true);

      const token = await getToken();

      let imageUrl = existingImage;

      // Upload a replacement image only if the vendor selected one
      if (selectedImage) {
        const formData = new FormData();
        formData.append("image", selectedImage);

        const uploadResponse = await fetch(`${API_URL}/api/upload/image`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        });

        const uploadResult = await uploadResponse.json();

        if (!uploadResponse.ok || !uploadResult.data?.url) {
          throw new Error(uploadResult.message || "Image upload failed.");
        }

        imageUrl = uploadResult.data.url;
      }

      if (!imageUrl) {
        toast.warning("Please select a menu item image.");
        return;
      }

      const response = await fetch(`${API_URL}/api/menu/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          itemName: itemName.trim(),
          category: finalCategory,
          description: description.trim(),
          price: numericPrice,
          location: location.trim(),
          images: [imageUrl],
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update menu item.");
      }

      toast.success("Menu item updated and submitted for approval!");
      router.push("/dashboard/vendor/menu");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#fffaf3] dark:bg-[#211b18]">
        <Loader2 className="animate-spin text-[#c92f24]" size={36} />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fffaf3] px-4 py-10 dark:bg-[#211b18] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/dashboard/vendor/menu"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#786f67] transition hover:text-[#c92f24] dark:text-[#c7b8a9] dark:hover:text-[#ffad65]"
        >
          <ArrowLeft size={17} />
          Back to My Menu
        </Link>

        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-[#c92f24] dark:text-[#ffad65]">
            Vendor Dashboard
          </p>

          <h1 className="mt-2 text-3xl font-extrabold text-[#29231f] dark:text-[#fffaf3]">
            Edit Menu Item
          </h1>

          <p className="mt-2 text-sm text-[#786f67] dark:text-[#c7b8a9]">
            Update your menu item details and submit the changes for review.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-[#eee2d5] bg-white p-5 shadow-sm dark:border-[#51443a] dark:bg-[#30241e] sm:p-8"
        >
          {/* Item Name */}
          <div>
            <label
              htmlFor="itemName"
              className="mb-2 block text-sm font-bold text-[#29231f] dark:text-[#fffaf3]"
            >
              Item Name
            </label>

            <input
              id="itemName"
              type="text"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              required
              className="w-full rounded-xl border border-[#eee2d5] bg-[#fffaf3] px-4 py-3 text-sm text-[#29231f] outline-none transition focus:border-[#c92f24] dark:border-[#51443a] dark:bg-[#211b18] dark:text-[#fffaf3]"
            />
          </div>

          {/* Category */}
          <div>
            <label
              htmlFor="category"
              className="mb-2 block text-sm font-bold text-[#29231f] dark:text-[#fffaf3]"
            >
              Category
            </label>

            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
              className="w-full rounded-xl border border-[#eee2d5] bg-[#fffaf3] px-4 py-3 text-sm text-[#29231f] outline-none focus:border-[#c92f24] dark:border-[#51443a] dark:bg-[#211b18] dark:text-[#fffaf3]"
            >
              <option value="" disabled>
                Select a category
              </option>

              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            {category === "Other" && (
              <input
                type="text"
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                placeholder="Enter your custom category"
                required
                className="mt-3 w-full rounded-xl border border-[#eee2d5] bg-[#fffaf3] px-4 py-3 text-sm text-[#29231f] outline-none focus:border-[#c92f24] dark:border-[#51443a] dark:bg-[#211b18] dark:text-[#fffaf3]"
              />
            )}
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="description"
              className="mb-2 block text-sm font-bold text-[#29231f] dark:text-[#fffaf3]"
            >
              Description
            </label>

            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={4}
              className="w-full resize-none rounded-xl border border-[#eee2d5] bg-[#fffaf3] px-4 py-3 text-sm text-[#29231f] outline-none focus:border-[#c92f24] dark:border-[#51443a] dark:bg-[#211b18] dark:text-[#fffaf3]"
            />
          </div>

          {/* Price and Location */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="price"
                className="mb-2 block text-sm font-bold text-[#29231f] dark:text-[#fffaf3]"
              >
                Price (৳)
              </label>

              <input
                id="price"
                type="number"
                min="0.01"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
                className="w-full rounded-xl border border-[#eee2d5] bg-[#fffaf3] px-4 py-3 text-sm text-[#29231f] outline-none focus:border-[#c92f24] dark:border-[#51443a] dark:bg-[#211b18] dark:text-[#fffaf3]"
              />
            </div>

            <div>
              <label
                htmlFor="location"
                className="mb-2 block text-sm font-bold text-[#29231f] dark:text-[#fffaf3]"
              >
                Location
              </label>

              <input
                id="location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
                className="w-full rounded-xl border border-[#eee2d5] bg-[#fffaf3] px-4 py-3 text-sm text-[#29231f] outline-none focus:border-[#c92f24] dark:border-[#51443a] dark:bg-[#211b18] dark:text-[#fffaf3]"
              />
            </div>
          </div>

          {/* Current Image */}
          <div>
            <label className="mb-2 block text-sm font-bold text-[#29231f] dark:text-[#fffaf3]">
              Menu Item Image
            </label>

            {selectedImage ? (
              <p className="mb-3 text-sm text-[#786f67] dark:text-[#c7b8a9]">
                Selected replacement: {selectedImage.name}
              </p>
            ) : existingImage ? (
              <div className="relative mb-4 h-52 w-full overflow-hidden rounded-xl">
                <Image
                  src={existingImage}
                  alt="Current menu item"
                  fill
                  sizes="(max-width: 768px) 100vw, 768px"
                  className="object-cover"
                />
              </div>
            ) : (
              <p className="mb-3 text-sm text-[#786f67] dark:text-[#c7b8a9]">
                No current image available.
              </p>
            )}

            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#c92f24] bg-[#fffaf3] px-4 py-4 text-sm font-semibold text-[#c92f24] transition hover:bg-[#fff1df] dark:bg-[#211b18] dark:hover:bg-[#49372c]">
              <ImagePlus size={18} />
              {selectedImage ? "Choose Another Image" : "Replace Image"}

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];

                  if (!file) return;

                  if (
                    !["image/jpeg", "image/png", "image/webp"].includes(
                      file.type,
                    )
                  ) {
                    toast.error("Only JPG, PNG, and WebP images are allowed.");
                    e.target.value = "";
                    return;
                  }

                  if (file.size > 5 * 1024 * 1024) {
                    toast.error("Image size must be 5 MB or less.");
                    e.target.value = "";
                    return;
                  }

                  setSelectedImage(file);
                  toast.success("Replacement image selected successfully!");
                }}
              />
            </label>

            <p className="mt-2 text-xs text-[#786f67] dark:text-[#c7b8a9]">
              Accepted formats: JPG, PNG, WebP. Maximum size: 5 MB. Leave
              unchanged to keep the current image.
            </p>
          </div>

          {/* Submit */}
          <div className="flex flex-col-reverse gap-3 border-t border-[#eee2d5] pt-6 dark:border-[#51443a] sm:flex-row sm:justify-end">
            <Link
              href="/dashboard/vendor/menu"
              className="inline-flex items-center justify-center rounded-full border border-[#eee2d5] px-6 py-3 text-sm font-bold text-[#786f67] transition hover:bg-[#fff1df] dark:border-[#51443a] dark:text-[#c7b8a9] dark:hover:bg-[#49372c]"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={saving || !hasChanges}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#c92f24] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#a9231b] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {saving ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Saving Changes...
                </>
              ) : (
                <>
                  <Save size={17} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

export default function EditMenuPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#fffaf3] dark:bg-[#211b18]">
          <Loader2 className="animate-spin text-[#c92f24]" size={36} />
        </main>
      }
    >
      <EditMenuContent />
    </Suspense>
  );
}
