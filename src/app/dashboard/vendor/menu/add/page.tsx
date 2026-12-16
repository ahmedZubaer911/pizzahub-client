"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ImagePlus, Loader2, Plus, X } from "lucide-react";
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

export default function AddMenuItemPage() {
  const router = useRouter();

  const [itemName, setItemName] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [location, setLocation] = useState("");
  const [images, setImages] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [customCategory, setCustomCategory] = useState("");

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

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (images.length === 0) {
      toast.error("Please select at least one image.");
      return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    const invalidImage = images.find(
      (image) => !allowedTypes.includes(image.type),
    );

    if (invalidImage) {
      toast.error("Only JPG, PNG, and WEBP images are allowed.");
      return;
    }

    try {
      setLoading(true);

      // Get authenticated vendor's JWT
      const token = await getToken();

      const finalCategory =
        category === "Other" ? customCategory.trim() : category;

      if (!finalCategory) {
        toast.warning("Please enter a category.");
        return;
      }

      const numericPrice = Number(price);

      if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
        toast.warning("Price must be greater than zero.");
        return;
      }

      // Upload all selected images to ImgBB
      const imageURLs: string[] = [];

      for (const image of images) {
        const formData = new FormData();
        formData.append("image", image);

        const uploadResponse = await fetch(`${API_URL}/api/upload/image`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        });

        const uploadResult = await uploadResponse.json();

        if (!uploadResponse.ok || !uploadResult.data?.url) {
          throw new Error(
            uploadResult.message || `Failed to upload ${image.name}.`,
          );
        }

        imageURLs.push(uploadResult.data.url);
      }

      // Submit the menu item with all image URLs
      const response = await fetch(`${API_URL}/api/menu`, {
        method: "POST",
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
          images: imageURLs,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to add menu item.");
      }

      toast.success("Menu item submitted for admin approval!");

      router.push("/dashboard/vendor/menu");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setLoading(false);
    }
  };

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

          <h1 className="mt-2 text-3xl font-extrabold text-[#29231f] dark:text-[#fffaf3] sm:text-4xl">
            Add New Menu Item
          </h1>

          <p className="mt-2 text-sm text-[#786f67] dark:text-[#c7b8a9]">
            Add a delicious item to your restaurant menu.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-[#eee2d5] bg-white p-5 shadow-sm dark:border-[#51443a] dark:bg-[#30241e] sm:p-8"
        >
          {/* Item Name */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#29231f] dark:text-[#fffaf3]">
              Pizza Name *
            </label>
            <input
              type="text"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              placeholder="e.g. Classic Margherita Pizza"
              required
              maxLength={100}
              className="w-full rounded-xl border border-[#eee2d5] bg-[#fffaf3] px-4 py-3 text-sm outline-none transition focus:border-[#c92f24] dark:border-[#51443a] dark:bg-[#211b18] dark:text-white"
            />
          </div>

          {/* Category and Price */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#29231f] dark:text-[#fffaf3]">
                Category *
              </label>

              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setCustomCategory("");
                }}
                required
                className="w-full rounded-xl border border-[#eee2d5] bg-[#fffaf3] px-4 py-3 text-sm outline-none focus:border-[#c92f24] dark:border-[#51443a] dark:bg-[#211b18] dark:text-white"
              >
                <option value="">Select category</option>
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item === "Other" ? "Add Custom Category" : item}
                  </option>
                ))}
              </select>

              {category === "Other" && (
                <input
                  type="text"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  placeholder="Enter your custom category"
                  maxLength={50}
                  required
                  className="mt-3 w-full rounded-xl border border-[#eee2d5] bg-[#fffaf3] px-4 py-3 text-sm outline-none focus:border-[#c92f24] dark:border-[#51443a] dark:bg-[#211b18] dark:text-white"
                />
              )}
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#29231f] dark:text-[#fffaf3]">
                Price (৳) *
              </label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="450"
                min="0.01"
                step="0.01"
                required
                className="w-full rounded-xl border border-[#eee2d5] bg-[#fffaf3] px-4 py-3 text-sm outline-none focus:border-[#c92f24] dark:border-[#51443a] dark:bg-[#211b18] dark:text-white"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#29231f] dark:text-[#fffaf3]">
              Description *
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the ingredients and taste of your pizza..."
              rows={4}
              maxLength={1000}
              required
              className="w-full resize-none rounded-xl border border-[#eee2d5] bg-[#fffaf3] px-4 py-3 text-sm outline-none focus:border-[#c92f24] dark:border-[#51443a] dark:bg-[#211b18] dark:text-white"
            />
          </div>

          {/* Location */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#29231f] dark:text-[#fffaf3]">
              Restaurant Location *
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Dhanmondi, Dhaka"
              maxLength={150}
              required
              className="w-full rounded-xl border border-[#eee2d5] bg-[#fffaf3] px-4 py-3 text-sm outline-none focus:border-[#c92f24] dark:border-[#51443a] dark:bg-[#211b18] dark:text-white"
            />
          </div>

          {/* Image */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#29231f] dark:text-[#fffaf3]">
              Pizza Images *
            </label>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#e8cdb9] bg-[#fffaf3] px-5 py-9 text-center transition hover:border-[#c92f24] dark:border-[#51443a] dark:bg-[#211b18]">
              <ImagePlus size={32} className="text-[#c92f24]" />

              <p className="mt-3 text-sm font-semibold text-[#29231f] dark:text-[#fffaf3]">
                Click to upload pizza images
              </p>

              <p className="mt-1 text-xs text-[#786f67] dark:text-[#c7b8a9]">
                Select multiple JPG, PNG or WebP images · Maximum 5 MB each
              </p>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                className="hidden"
                onChange={(e) => {
                  const selectedImages = Array.from(e.target.files || []);
                  const allowedTypes = [
                    "image/jpeg",
                    "image/png",
                    "image/webp",
                  ];

                  const validImages: File[] = [];

                  for (const selectedImage of selectedImages) {
                    if (!allowedTypes.includes(selectedImage.type)) {
                      toast.error(
                        `${selectedImage.name}: Only JPG, PNG, and WebP are allowed.`,
                      );
                      continue;
                    }

                    if (selectedImage.size > 5 * 1024 * 1024) {
                      toast.error(
                        `${selectedImage.name}: Image size must be 5 MB or less.`,
                      );
                      continue;
                    }

                    validImages.push(selectedImage);
                  }

                  setImages((previous) => {
                    const combinedImages = [...previous];

                    for (const newImage of validImages) {
                      const alreadySelected = combinedImages.some(
                        (existingImage) =>
                          existingImage.name === newImage.name &&
                          existingImage.size === newImage.size &&
                          existingImage.lastModified === newImage.lastModified,
                      );

                      if (!alreadySelected) {
                        combinedImages.push(newImage);
                      }
                    }

                    return combinedImages;
                  });

                  if (validImages.length > 0) {
                    toast.success(
                      `${validImages.length} image(s) selected successfully!`,
                    );
                  }

                  // Allow selecting the same files again if needed
                  e.target.value = "";
                }}
              />
            </label>

            {images.length > 0 && (
              <div className="mt-4 space-y-2">
                <p className="text-sm font-semibold text-[#29231f] dark:text-[#fffaf3]">
                  Selected Images ({images.length})
                </p>

                {images.map((selectedImage, index) => (
                  <div
                    key={`${selectedImage.name}-${selectedImage.lastModified}-${index}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#e8cdb9] bg-[#fffaf3] p-3 dark:border-[#51443a] dark:bg-[#211b18]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <ImagePlus
                        size={20}
                        className="shrink-0 text-[#c92f24]"
                      />

                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#29231f] dark:text-[#fffaf3]">
                          {selectedImage.name}
                        </p>

                        <p className="text-xs text-[#786f67] dark:text-[#c7b8a9]">
                          {(selectedImage.size / (1024 * 1024)).toFixed(2)} MB
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setImages((previous) =>
                          previous.filter((_, i) => i !== index),
                        );

                        toast.info("Image removed.");
                      }}
                      className="shrink-0 text-red-600 transition hover:text-red-700"
                      aria-label={`Remove ${selectedImage.name}`}
                    >
                      <X size={18} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Approval Notice */}
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/20">
            <p className="text-sm font-semibold text-amber-800 dark:text-amber-400">
              <Plus size={15} className="mr-1 inline" />
              Admin approval required
            </p>
            <p className="mt-1 text-xs leading-5 text-amber-700 dark:text-amber-500">
              Your menu item will remain pending until an administrator reviews
              and approves it.
            </p>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#c92f24] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#a9231b] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Uploading and submitting...
              </>
            ) : (
              <>
                <Plus size={18} />
                Submit Menu Item
              </>
            )}
          </button>
        </form>
      </div>
    </main>
  );
}
