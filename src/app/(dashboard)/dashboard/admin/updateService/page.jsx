"use client";

import { getToken } from "@/lib/core/server";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Toaster, toast } from "@/components/ui/toast";

const fieldClassName =
  "mt-1 w-full rounded-md border border-[var(--blush)] bg-[var(--ivory)] px-3 py-2 text-sm text-[var(--espresso)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mauve)]";

export default function UpdateServicePage() {
  const router = useRouter();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);
  const [editingService, setEditingService] = useState(null);
  const [editError, setEditError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    let isActive = true;

    async function loadServices() {
      setLoading(true);
      setError("");

      try {
        const apiBaseUri = process.env.NEXT_PUBLIC_SERVER_BASE_URI;
        if (!apiBaseUri) {
          throw new Error(
            "Server base URI (NEXT_PUBLIC_SERVER_BASE_URI) is not configured."
          );
        }

        const token = await getToken();
        const response = await fetch(`${apiBaseUri}/getAllServices`, {
          cache: "no-store",
          headers: {
            authorization: `Bearer ${token}`,
          },
        });
        if (response.status === 401 || response.status === 403) {
          router.replace("/unauthorized");
          return;
        }
        if (!response.ok) {
          throw new Error(`Failed to load services (${response.status}).`);
        }

        const data = await response.json();
        if (
          !Array.isArray(data) ||
          data.some((service) => !service || service._id == null)
        ) {
          throw new Error("The services response has an unexpected format.");
        }

        if (isActive) {
          setServices(data);
        }
      } catch (loadError) {
        if (isActive) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Something went wrong while loading services."
          );
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    }

    loadServices();
    return () => {
      isActive = false;
    };
  }, [reloadCount, router]);

  function startEditing(service) {
    setEditError("");
    setEditingService({
      ...service,
      serviceName: service.serviceName ?? "",
      category: service.category ?? "",
      description: service.description ?? "",
      price: service.price ?? "",
      duration: service.duration ?? "",
      image: service.image ?? "",
      status: service.status ?? "active",
    });
  }

  function updateEditingField(field, value) {
    setEditingService((current) => ({ ...current, [field]: value }));
  }

  async function handleEdit(event) {
    event.preventDefault();
    if (!editingService) return;

    const price = Number(editingService.price);
    const duration = Number(editingService.duration);
    if (!Number.isFinite(price) || price <= 0) {
      setEditError("Price must be a positive number.");
      return;
    }
    if (!Number.isFinite(duration) || duration <= 0) {
      setEditError("Estimated duration must be a positive number.");
      return;
    }

    const serviceData = {
      serviceName: editingService.serviceName.trim(),
      category: editingService.category,
      description: editingService.description.trim(),
      price,
      duration,
      image: editingService.image,
      status: editingService.status,
    };

    setSaving(true);
    setEditError("");
    try {
      const apiBaseUri = process.env.NEXT_PUBLIC_SERVER_BASE_URI;
      if (!apiBaseUri) {
        throw new Error(
          "Server base URI (NEXT_PUBLIC_SERVER_BASE_URI) is not configured."
        );
      }

      const token = await getToken();
      const response = await fetch(
        `${apiBaseUri}/services/${encodeURIComponent(editingService._id)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(serviceData),
        }
      );
      if (response.status === 401 || response.status === 403) {
        router.replace("/unauthorized");
        return;
      }
      if (!response.ok) {
        throw new Error(`Failed to update service (${response.status}).`);
      }

      setServices((current) =>
        current.map((service) =>
          service._id === editingService._id
            ? { ...service, ...serviceData }
            : service
        )
      );
      setEditingService(null);
      toast.add({
        title: "Service updated",
        description: `${serviceData.serviceName} was updated successfully.`,
        type: "success",
      });
    } catch (saveError) {
      setEditError(
        saveError instanceof Error
          ? saveError.message
          : "Something went wrong while updating the service."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(service) {
    if (!window.confirm(`Delete "${service.serviceName}"? This cannot be undone.`)) {
      return;
    }

    setDeletingId(service._id);
    setError("");
    try {
      const apiBaseUri = process.env.NEXT_PUBLIC_SERVER_BASE_URI;
      if (!apiBaseUri) {
        throw new Error(
          "Server base URI (NEXT_PUBLIC_SERVER_BASE_URI) is not configured."
        );
      }

      const token = await getToken();
      const response = await fetch(
        `${apiBaseUri}/services/${encodeURIComponent(service._id)}`,
        {
          method: "DELETE",
          headers: {
            authorization: `Bearer ${token}`,
          },
        }
      );
      if (response.status === 401 || response.status === 403) {
        router.replace("/unauthorized");
        return;
      }
      if (!response.ok) {
        throw new Error(`Failed to delete service (${response.status}).`);
      }

      setServices((current) =>
        current.filter((item) => item._id !== service._id)
      );
      toast.add({
        title: "Service deleted",
        description: `${service.serviceName} was deleted successfully.`,
        type: "success",
      });
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Something went wrong while deleting the service."
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <Toaster />
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[var(--espresso)]">
          Update Services
        </h2>
        <p className="mt-1 text-sm text-[var(--espresso)]/75">
          View, edit, or remove services from your catalog.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-md border border-[var(--mauve)] bg-[var(--blush)]/30 px-3 py-2 text-sm text-[var(--espresso)]"
        >
          <p>{error}</p>
          {!loading && (
            <Button
              type="button"
              variant="outline"
              className="mt-2 border-[var(--mauve)] text-[var(--espresso)]"
              onClick={() => setReloadCount((count) => count + 1)}
            >
              Try again
            </Button>
          )}
        </div>
      )}

      {loading ? (
        <p role="status" className="text-sm text-[var(--espresso)]/75">
          Loading services...
        </p>
      ) : services.length === 0 && !error ? (
        <p className="text-sm text-[var(--espresso)]/75">
          No services have been added yet.
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {services.map((service) => (
            <Card
              key={service._id}
              size="sm"
              className="gap-3 border border-[var(--blush)] bg-[var(--ivory)] text-[var(--espresso)]"
            >
              {service.image && (
                <img
                  src={service.image}
                  alt={service.serviceName || "Salon service"}
                  className="h-32 w-full object-cover"
                />
              )}
              <CardHeader className="gap-0">
                <CardTitle className="text-base font-semibold text-[var(--espresso)]">
                  {service.serviceName || "Untitled service"}
                </CardTitle>
                <p className="text-sm text-[var(--espresso)]/70">
                  {service.category || "Uncategorized"}
                </p>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                <p className="text-sm text-[var(--espresso)]/80">
                  {service.description || "No description provided."}
                </p>
                <dl className="grid grid-cols-2 gap-1 text-sm">
                  <div>
                    <dt className="text-[var(--espresso)]/65">Price</dt>
                    <dd className="font-medium">
                      {Number.isFinite(Number(service.price))
                        ? `$${Number(service.price).toFixed(2)}`
                        : service.price}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--espresso)]/65">Duration</dt>
                    <dd className="font-medium">
                      {service.duration} minutes
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--espresso)]/65">Status</dt>
                    <dd className="font-medium capitalize">
                      {service.status || "active"}
                    </dd>
                  </div>
                </dl>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    className="flex-1 bg-[var(--mauve)] text-[var(--ivory)] hover:opacity-90"
                    onClick={() => startEditing(service)}
                  >
                    Edit
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="flex-1 border-[var(--mauve)] text-[var(--espresso)] hover:bg-[var(--blush)]/30"
                    disabled={deletingId === service._id}
                    onClick={() => handleDelete(service)}
                  >
                    {deletingId === service._id ? "Deleting..." : "Delete"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={Boolean(editingService)}
        onOpenChange={(open) => {
          if (!open && !saving) {
            setEditingService(null);
            setEditError("");
          }
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto border border-[var(--blush)] bg-[var(--ivory)] text-[var(--espresso)] sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit service</DialogTitle>
            <DialogDescription>
              Update the service details in your catalog.
            </DialogDescription>
          </DialogHeader>
          {editingService && (
            <form onSubmit={handleEdit} className="space-y-4">
              {editError && (
                <p
                  role="alert"
                  className="rounded-md border border-[var(--mauve)] bg-[var(--blush)]/30 px-3 py-2 text-sm text-[var(--espresso)]"
                >
                  {editError}
                </p>
              )}
              <div>
                <label htmlFor="edit-service-name" className="text-sm font-medium">
                  Service name
                </label>
                <input
                  id="edit-service-name"
                  required
                  value={editingService.serviceName}
                  onChange={(event) =>
                    updateEditingField("serviceName", event.target.value)
                  }
                  className={fieldClassName}
                />
              </div>
              <div>
                <label htmlFor="edit-service-category" className="text-sm font-medium">
                  Category
                </label>
                <input
                  id="edit-service-category"
                  required
                  value={editingService.category}
                  onChange={(event) =>
                    updateEditingField("category", event.target.value)
                  }
                  className={fieldClassName}
                />
              </div>
              <div>
                <label htmlFor="edit-service-description" className="text-sm font-medium">
                  Description
                </label>
                <textarea
                  id="edit-service-description"
                  required
                  rows={3}
                  value={editingService.description}
                  onChange={(event) =>
                    updateEditingField("description", event.target.value)
                  }
                  className={fieldClassName}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="edit-service-price" className="text-sm font-medium">
                    Price ($)
                  </label>
                  <input
                    id="edit-service-price"
                    type="number"
                    min="0.01"
                    step="0.01"
                    required
                    value={editingService.price}
                    onChange={(event) =>
                      updateEditingField("price", event.target.value)
                    }
                    className={fieldClassName}
                  />
                </div>
                <div>
                  <label htmlFor="edit-service-duration" className="text-sm font-medium">
                    Duration (minutes)
                  </label>
                  <input
                    id="edit-service-duration"
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={editingService.duration}
                    onChange={(event) =>
                      updateEditingField("duration", event.target.value)
                    }
                    className={fieldClassName}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="edit-service-image" className="text-sm font-medium">
                  Image URL
                </label>
                <input
                  id="edit-service-image"
                  type="url"
                  required
                  value={editingService.image}
                  onChange={(event) =>
                    updateEditingField("image", event.target.value)
                  }
                  className={fieldClassName}
                />
              </div>
              <div>
                <label htmlFor="edit-service-status" className="text-sm font-medium">
                  Status
                </label>
                <select
                  id="edit-service-status"
                  value={editingService.status}
                  onChange={(event) =>
                    updateEditingField("status", event.target.value)
                  }
                  className={fieldClassName}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  className="border-[var(--mauve)] text-[var(--espresso)]"
                  disabled={saving}
                  onClick={() => {
                    setEditingService(null);
                    setEditError("");
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-[var(--mauve)] text-[var(--ivory)] hover:opacity-90"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save changes"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
