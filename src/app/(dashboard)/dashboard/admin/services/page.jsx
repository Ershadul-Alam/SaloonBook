"use client";

import { useState } from "react";

const CATEGORIES = [
  "Haircut & Styling",
  "Facial & Skincare",
  "Hair Coloring",
  "Hair Treatment",
  "Nail Care",
  "Massage & Spa",
];

export default function AdminServicesPage() {
  const [serviceName, setServiceName] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [duration, setDuration] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [status, setStatus] = useState("active");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [createdService, setCreatedService] = useState(null);



  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setCreatedService(null);

    const parsedPrice = Number(price);
    const parsedDuration = Number(duration);

    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setError("Price must be a positive number.");
      return;
    }

    if (!Number.isFinite(parsedDuration) || parsedDuration <= 0) {
      setError("Estimated duration must be a positive number.");
      return;
    }

    if (!imageFile) {
      setError("Please upload a service image.");
      return;
    }

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
    if (!apiKey) {
      setError("ImgBB API key (NEXT_PUBLIC_IMGBB_API_KEY) is not configured.");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("image", imageFile);

      const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
        method: "POST",
        body: formData,
      });
      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result?.error?.message || "Image upload failed.");
      }

      const serviceData = {
        serviceName: serviceName.trim(),
        category,
        description: description.trim(),
        price: parsedPrice,
        duration: parsedDuration,
        image: result.data.url,
        status,
      };

      setCreatedService(serviceData);
      setServiceName("");
      setCategory(CATEGORIES[0]);
      setDescription("");
      setPrice("");
      setDuration("");
      setImageFile(null);
      setStatus("active");
    } catch (err) {
      setError(err.message || "Something went wrong while creating the service.");
    } finally {
      setLoading(false);
    }

      const data = {serviceName, category, description, price, duration, imageFile, status};
      console.log(data);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[var(--espresso)]">
          Manage Services
        </h2>
        <p className="mt-1 text-sm text-[var(--espresso)]/75">
          Add a new salon service to your catalog.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border border-[var(--blush)] bg-[var(--ivory)] p-6 shadow-sm"
      >
        {error && (
          <p
            role="alert"
            className="rounded-md border border-[var(--mauve)] bg-[var(--blush)]/30 px-3 py-2 text-sm text-[var(--espresso)]"
          >
            {error}
          </p>
        )}

        {createdService && (
          <div
            role="status"
            className="rounded-md border border-[var(--sage)] bg-[var(--sage)]/10 px-3 py-2 text-sm text-[var(--espresso)]"
          >
            Service <strong>{createdService.serviceName}</strong> prepared with
            image hosted on ImgBB.
          </div>
        )}

        <div>
          <label
            htmlFor="serviceName"
            className="block text-sm font-medium text-[var(--espresso)]"
          >
            Service Name
          </label>
          <input
            id="serviceName"
            name="serviceName"
            type="text"
            required
            value={serviceName}
            onChange={(e) => setServiceName(e.target.value)}
            placeholder="e.g., Signature Haircut & Blowout"
            className="mt-1 w-full rounded-md border border-[var(--blush)] bg-[var(--ivory)] px-3 py-2 text-sm text-[var(--espresso)] placeholder:text-[var(--espresso)]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mauve)]"
          />
        </div>

        <div>
          <label
            htmlFor="category"
            className="block text-sm font-medium text-[var(--espresso)]"
          >
            Service Category
          </label>
          <select
            id="category"
            name="category"
            required
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-1 w-full rounded-md border border-[var(--blush)] bg-[var(--ivory)] px-3 py-2 text-sm text-[var(--espresso)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mauve)]"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="description"
            className="block text-sm font-medium text-[var(--espresso)]"
          >
            Description
          </label>
          <textarea
            id="description"
            name="description"
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what is included in this service..."
            className="mt-1 w-full rounded-md border border-[var(--blush)] bg-[var(--ivory)] px-3 py-2 text-sm text-[var(--espresso)] placeholder:text-[var(--espresso)]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mauve)]"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="price"
              className="block text-sm font-medium text-[var(--espresso)]"
            >
              Price ($)
            </label>
            <input
              id="price"
              name="price"
              type="number"
              min="0.01"
              step="0.01"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="45.00"
              className="mt-1 w-full rounded-md border border-[var(--blush)] bg-[var(--ivory)] px-3 py-2 text-sm text-[var(--espresso)] placeholder:text-[var(--espresso)]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mauve)]"
            />
          </div>

          <div>
            <label
              htmlFor="duration"
              className="block text-sm font-medium text-[var(--espresso)]"
            >
              Estimated Duration (minutes)
            </label>
            <input
              id="duration"
              name="duration"
              type="number"
              min="1"
              step="1"
              required
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="60"
              className="mt-1 w-full rounded-md border border-[var(--blush)] bg-[var(--ivory)] px-3 py-2 text-sm text-[var(--espresso)] placeholder:text-[var(--espresso)]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mauve)]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="image"
            className="block text-sm font-medium text-[var(--espresso)]"
          >
            Service Image
          </label>
          <input
            id="image"
            name="image"
            type="file"
            accept="image/*"
            required
            onChange={(e) => setImageFile(e.target.files?.[0] || null)}
            className="mt-1 block w-full text-sm text-[var(--espresso)] file:mr-4 file:rounded-md file:border-0 file:bg-[var(--blush)]/40 file:px-3 file:py-2 file:text-sm file:font-medium file:text-[var(--espresso)] hover:file:bg-[var(--blush)]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mauve)]"
          />
          <p className="mt-1 text-xs text-[var(--espresso)]/70">
            Upload an image file (hosted via ImgBB).
          </p>
        </div>

        <div>
          <label
            htmlFor="status"
            className="block text-sm font-medium text-[var(--espresso)]"
          >
            Service Status
          </label>
          <select
            id="status"
            name="status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="mt-1 w-full rounded-md border border-[var(--blush)] bg-[var(--ivory)] px-3 py-2 text-sm text-[var(--espresso)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mauve)]"
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-[var(--mauve)] px-4 py-2.5 text-sm font-medium text-[var(--ivory)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mauve)]"
        >
          {loading ? "Uploading & Saving..." : "Add Service"}
        </button>
      </form>
    </div>
  );
}
