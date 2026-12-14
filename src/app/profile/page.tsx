"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Loader2, Save, UserRound } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

interface ProfileFormProps {
  user: {
    name: string;
    email: string;
    image?: string | null;
    role?: string;
  };
  refetch: () => Promise<unknown>;
}

function ProfileForm({ user, refetch }: ProfileFormProps) {
  const [name, setName] = useState(user.name || "");
  const [image, setImage] = useState(user.image || "");
  const [saving, setSaving] = useState(false);

  const role = user.role || "customer";

  const hasChanges =
    name.trim() !== (user.name || "").trim() ||
    image.trim() !== (user.image || "").trim();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!hasChanges) return;

    const trimmedName = name.trim();
    const trimmedImage = image.trim();

    if (trimmedName.length < 2) {
      toast.error("Name must contain at least 2 characters.");
      return;
    }

    if (trimmedName.length > 80) {
      toast.error("Name cannot exceed 80 characters.");
      return;
    }

    if (trimmedImage) {
      try {
        const url = new URL(trimmedImage);

        if (!["http:", "https:"].includes(url.protocol)) {
          throw new Error("Invalid image URL");
        }
      } catch {
        toast.error("Please enter a valid profile image URL.");
        return;
      }
    }

    try {
      setSaving(true);

      const updateData: { name?: string; image?: string } = {};

      if (trimmedName !== (user.name || "").trim()) {
        updateData.name = trimmedName;
      }

      if (trimmedImage !== (user.image || "").trim()) {
        updateData.image = trimmedImage;
      }

      const { error } = await authClient.updateUser(updateData);

      if (error) {
        throw new Error(error.message || "Failed to update profile.");
      }

      await refetch();

      toast.success("Profile updated successfully!");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="min-h-screen bg-[#fffaf3] px-4 py-12 dark:bg-[#211b18] sm:px-6">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-[#29231f] dark:text-[#fffaf3]">
            Profile Settings
          </h1>

          <p className="mt-2 text-sm text-[#786f67] dark:text-[#c7b8a9]">
            Manage your personal information and profile image.
          </p>
        </div>

        <div className="rounded-2xl border border-[#eee2d5] bg-white p-6 shadow-sm dark:border-[#51443a] dark:bg-[#382820] sm:p-8">
          <div className="mb-8 flex flex-col items-center">
            <div className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-[#fff1df] dark:bg-[#49372c]">
              {image ? (
                <Image
                  src={image}
                  alt="Profile image"
                  fill
                  unoptimized
                  className="object-cover"
                />
              ) : (
                <UserRound size={42} className="text-[#c92f24]" />
              )}
            </div>

            <h2 className="mt-4 text-xl font-bold text-[#29231f] dark:text-[#fffaf3]">
              {name || user.name}
            </h2>

            <p className="mt-1 text-sm capitalize text-[#786f67] dark:text-[#c7b8a9]">
              {role}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-semibold text-[#29231f] dark:text-[#fffaf3]"
              >
                Full Name
              </label>

              <input
                id="name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
                minLength={2}
                maxLength={80}
                className="w-full rounded-xl border border-[#eee2d5] bg-[#fffaf3] px-4 py-3 text-sm text-[#29231f] outline-none focus:border-[#c92f24] dark:border-[#51443a] dark:bg-[#211b18] dark:text-[#fffaf3]"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-[#29231f] dark:text-[#fffaf3]"
              >
                Email Address
              </label>

              <input
                id="email"
                type="email"
                value={user.email}
                disabled
                className="w-full cursor-not-allowed rounded-xl border border-[#eee2d5] bg-gray-100 px-4 py-3 text-sm text-gray-500 dark:border-[#51443a] dark:bg-[#211b18] dark:text-gray-400"
              />

              <p className="mt-2 text-xs text-[#786f67] dark:text-[#c7b8a9]">
                Email address cannot be changed here.
              </p>
            </div>

            <div>
              <label
                htmlFor="image"
                className="mb-2 block text-sm font-semibold text-[#29231f] dark:text-[#fffaf3]"
              >
                Profile Image URL
              </label>

              <input
                id="image"
                type="url"
                value={image}
                onChange={(event) => setImage(event.target.value)}
                placeholder="https://example.com/profile.jpg"
                className="w-full rounded-xl border border-[#eee2d5] bg-[#fffaf3] px-4 py-3 text-sm text-[#29231f] outline-none focus:border-[#c92f24] dark:border-[#51443a] dark:bg-[#211b18] dark:text-[#fffaf3]"
              />

              <p className="mt-2 text-xs text-[#786f67] dark:text-[#c7b8a9]">
                Enter a public image URL. Leave blank to remove your current
                image.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#29231f] dark:text-[#fffaf3]">
                Account Role
              </label>

              <input
                value={role}
                disabled
                className="w-full cursor-not-allowed rounded-xl border border-[#eee2d5] bg-gray-100 px-4 py-3 text-sm capitalize text-gray-500 dark:border-[#51443a] dark:bg-[#211b18] dark:text-gray-400"
              />
            </div>

            <button
              type="submit"
              disabled={saving || !hasChanges}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#c92f24] px-5 py-3 font-semibold text-white transition hover:bg-[#a9231b] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Saving Changes...
                </>
              ) : (
                <>
                  <Save size={18} />
                  Save Changes
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

export default function ProfilePage() {
  const router = useRouter();

  const { data: session, isPending, refetch } = authClient.useSession();

  useEffect(() => {
    if (!isPending && !session) {
      router.replace("/login");
    }
  }, [isPending, session, router]);

  if (isPending || !session) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <Loader2 className="animate-spin text-red-600" size={36} />
      </div>
    );
  }

  return (
    <ProfileForm
      user={session.user as ProfileFormProps["user"]}
      refetch={refetch}
    />
  );
}
