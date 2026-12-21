"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import { useForm } from "react-hook-form";
import { AvatarCropper } from "@/components/AvatarCropper";
import { FieldError, FieldLabel } from "@/components/FormPrimitives";
import { MagneticButton, SmartImage } from "@/components/MotionPrimitives";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";
import { blobToDataUrl, validateAvatarFile, type AvatarEncodeResult } from "@/lib/avatar";
import {
  fetchUserOrders,
  getGoogleAvatarUrl,
  removeStoredAvatar,
  updateUserProfileInfo,
  uploadAvatarFile,
} from "@/lib/store-service";
import {
  ORDER_STATUS_FLOW,
  ORDER_STATUS_META,
  type OrderDoc,
} from "@/types/store";

interface ProfileFormValues {
  displayName: string;
  address: string;
  city: string;
  postalCode: string;
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "Y";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function CameraIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 8h3l2-2.5h6L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" />
      <circle cx="12" cy="13.5" r="3.2" />
    </svg>
  );
}

function OrderCard({ order }: { order: OrderDoc }) {
  const meta = ORDER_STATUS_META[order.status];
  const activeStepIdx = ORDER_STATUS_FLOW.indexOf(order.status);
  const created = new Date(order.createdAt);

  return (
    <article className="order-card">
      <header className="order-head">
        <div>
          <span className="order-num">Order {order.orderNumber}</span>
          <p className="order-amount">
            ${order.total}{" "}
            <span className="order-amount-sub">
              · {order.items.length} item{order.items.length === 1 ? "" : "s"}
            </span>
          </p>
          <span className="order-date">
            Placed on{" "}
            {created.toLocaleDateString(undefined, {
              year: "numeric",
              month: "short",
              day: "numeric",
            })}
          </span>
        </div>
        <span className="pill-badge" style={{ background: meta.bg, color: meta.color }}>
          {meta.label}
        </span>
      </header>

      <div className="order-summary">
        <div>
          <span className="order-sum-label">Payment</span>
          <b>{order.paymentMethod === "cod" ? "Cash on delivery" : "Card"}</b>
        </div>
        <div>
          <span className="order-sum-label">Delivery fee</span>
          <b>{order.deliveryFee > 0 ? `$${order.deliveryFee}` : "Free"}</b>
        </div>
        <div className="order-summary-ship">
          <span className="order-sum-label">Ship to</span>
          <b>
            {order.shippingAddress.city || "—"}
            {order.shippingAddress.postalCode
              ? ` ${order.shippingAddress.postalCode}`
              : ""}
          </b>
        </div>
      </div>

      <p className="order-desc">{meta.description}</p>

      {order.status !== "cancelled" ? (
        <div className="order-steps" aria-label="Order progress">
          {ORDER_STATUS_FLOW.map((step, idx) => (
            <div
              key={step}
              className={`order-step ${activeStepIdx >= idx ? "done" : ""}`}
            >
              <span className="step-dot" />
              <span>{ORDER_STATUS_META[step].label}</span>
            </div>
          ))}
        </div>
      ) : null}

      <ul className="order-items">
        {order.items.map((item, idx) => (
          <li className="order-item" key={`${item.productId}-${idx}`}>
            <span className="order-thumb">
              <SmartImage
                src={item.imageUrl}
                imageIndexOrId={item.imageIndex}
                alt={item.name}
                width={160}
              />
            </span>
            <span className="order-item-info">
              <b className="order-item-name">{item.name}</b>
              <span className="order-item-meta">
                Qty {item.quantity} · ${item.price}
                {item.size ? ` · Size ${item.size}` : ""}
              </span>
            </span>
            <b className="order-item-price">${item.price * item.quantity}</b>
          </li>
        ))}
      </ul>

      <div className="order-totals">
        <div className="order-total-row">
          <span>Subtotal</span>
          <span>${order.subtotal}</span>
        </div>
        <div className="order-total-row">
          <span>Delivery</span>
          <span>{order.deliveryFee > 0 ? `$${order.deliveryFee}` : "Free"}</span>
        </div>
        <div className="order-total-row is-grand">
          <span>Total</span>
          <span>${order.total}</span>
        </div>
      </div>

      {order.statusHistory?.length > 0 ? (
        <div className="order-timeline">
          <p className="order-timeline-title">Order timeline</p>
          <ul className="order-timeline-list">
            {[...order.statusHistory].reverse().map((ev, idx) => (
              <li key={`${ev.status}-${idx}`}>
                <b>{ORDER_STATUS_META[ev.status]?.label || ev.status}</b> —{" "}
                {new Date(ev.updatedAt).toLocaleString()}
                {ev.note ? ` · ${ev.note}` : ""}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </article>
  );
}

export default function ProfilePage() {
  const router = useRouter();
  const {
    user,
    profile,
    loading,
    isAdmin,
    resendVerification,
    refreshProfile,
    logout,
  } = useAuth();
  const { showToast } = useStore();

  const [orders, setOrders] = useState<OrderDoc[]>([]);
  const [ordersFetchedFor, setOrdersFetchedFor] = useState<string | null>(null);
  const [tab, setTab] = useState<"orders" | "account">("orders");
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [photoError, setPhotoError] = useState("");
  const photoInputRef = useRef<HTMLInputElement>(null);

  const profileForm = useForm<ProfileFormValues>({
    values: {
      displayName: profile?.displayName ?? "",
      address: profile?.savedAddress?.address ?? "",
      city: profile?.savedAddress?.city ?? "",
      postalCode: profile?.savedAddress?.postalCode ?? "",
    },
  });

  const signedOut = !loading && (!user || !profile);

  // Signed-in customers live at /profile; send everyone else to /login.
  useEffect(() => {
    if (signedOut) router.replace("/login");
  }, [signedOut, router]);

  const ordersLoading = Boolean(
    user && profile && ordersFetchedFor !== user.uid
  );

  useEffect(() => {
    if (!user || !profile) return;
    let active = true;
    fetchUserOrders(user.uid, profile.email)
      .then((list) => {
        if (active) setOrders(list);
      })
      .catch(() => {
        if (active) setOrders([]);
      })
      .finally(() => {
        if (active) setOrdersFetchedFor(user.uid);
      });
    return () => {
      active = false;
    };
  }, [user, profile]);

  const pickPhoto = () => photoInputRef.current?.click();

  const onPhotoFileSelected = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const error = validateAvatarFile(file);
    if (error) {
      setPhotoError(error);
      showToast(error);
      return;
    }
    setPhotoError("");
    setCropFile(file);
  };

  const saveCroppedPhoto = async (result: AvatarEncodeResult): Promise<boolean> => {
    if (!user || !profile) return false;
    try {
      const file = new File([result.blob], "profile-photo.jpg", {
        type: "image/jpeg",
      });
      let url: string;
      try {
        url = await uploadAvatarFile(user.uid, file);
      } catch {
        // Storage policy not installed yet — keep the photo on the profile row.
        url = await blobToDataUrl(result.blob);
      }
      const previous = profile.photoURL;
      await updateUserProfileInfo(user.uid, { photoURL: url });
      await refreshProfile();
      if (previous && previous !== url) void removeStoredAvatar(previous);
      setCropFile(null);
      setPhotoError("");
      showToast("Profile photo updated ✓");
      return true;
    } catch {
      return false;
    }
  };

  const removePhoto = async () => {
    if (!user || !profile) return;
    try {
      const fallback =
        profile.authProvider === "google" ? await getGoogleAvatarUrl() : null;
      const previous = profile.photoURL;
      await updateUserProfileInfo(user.uid, { photoURL: fallback ?? null });
      await refreshProfile();
      if (previous && previous !== fallback) void removeStoredAvatar(previous);
      showToast(fallback ? "Reverted to your Google photo ✓" : "Profile photo removed ✓");
    } catch {
      showToast("Could not remove the profile photo.");
    }
  };

  const handleVerify = async () => {
    try {
      await resendVerification();
      showToast("Verification email resent ✓");
    } catch {
      showToast("Could not resend the verification email.");
    }
  };

  const handleSignOut = async () => {
    await logout();
    showToast("Signed out");
    router.replace("/login");
  };

  const onSaveProfile = async (values: ProfileFormValues) => {
    if (!user) return;
    try {
      await updateUserProfileInfo(user.uid, {
        displayName: values.displayName.trim(),
        savedAddress: {
          address: values.address.trim(),
          city: values.city.trim(),
          postalCode: values.postalCode.trim(),
        },
      });
      await refreshProfile();
      showToast("Account details saved ✓");
    } catch {
      showToast("Could not update profile.");
    }
  };

  if (loading) {
    return (
      <main>
        <header className="ph">
          <span
            className="mut"
            style={{ fontWeight: 600, letterSpacing: ".12em", fontSize: 13 }}
          >
            ACCOUNT
          </span>
          <h1 className="d">Loading...</h1>
        </header>
      </main>
    );
  }

  if (signedOut || !user || !profile) {
    return null;
  }

  const photoUrl = profile.photoURL;
  const initials = initialsOf(profile.displayName);

  return (
    <main className="acct">
      <header className="ph">
        <span
          className="mut"
          style={{ fontWeight: 600, letterSpacing: ".12em", fontSize: 13 }}
        >
          PLAYER ACCOUNT
        </span>
        <h1 className="d">My Account</h1>
        <p>
          Track your orders, manage delivery details, and keep your account
          information up to date.
        </p>
      </header>

      <div className="wrap acct-wrap">
        <section className="acct-hero" aria-label="Account summary">
          <button
            type="button"
            className="acct-photo"
            onClick={pickPhoto}
            aria-label="Change profile photo"
            title="Change profile photo"
          >
            {photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- customer photos are plain, unoptimized URLs
              <img src={photoUrl} alt="" className="acct-photo-img" />
            ) : (
              <span className="acct-initials" aria-hidden="true">
                {initials}
              </span>
            )}
            <span className="acct-photo-badge" aria-hidden="true">
              <CameraIcon />
            </span>
          </button>

          <div className="acct-hero-id">
            <p className="acct-hero-kicker">Signed in as</p>
            <h2 className="acct-hero-name">{profile.displayName}</h2>
            <div className="acct-hero-meta">
              <span className="acct-hero-email">{profile.email}</span>
              {user.emailVerified ? (
                <span className="pill-badge acct-verified">Verified</span>
              ) : (
                <button type="button" className="acct-linkbtn" onClick={handleVerify}>
                  Verify email
                </button>
              )}
              <span className="acct-provider">
                {profile.authProvider === "google" ? "Google" : "Email"} account
              </span>
            </div>
          </div>

          <div className="acct-hero-actions">
            {isAdmin ? (
              <Link href="/admin" className="acct-chip">
                Admin dashboard ↗
              </Link>
            ) : null}
            <button type="button" className="acct-chip" onClick={handleSignOut}>
              Sign out
            </button>
          </div>
        </section>

        <div className="acct-tabs" role="tablist" aria-label="Account sections">
          <button
            type="button"
            role="tab"
            id="tab-orders"
            aria-controls="panel-orders"
            aria-selected={tab === "orders"}
            className={`acct-tab ${tab === "orders" ? "on" : ""}`}
            onClick={() => setTab("orders")}
          >
            My Orders
            <span className="acct-tab-count">{orders.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            id="tab-account"
            aria-controls="panel-account"
            aria-selected={tab === "account"}
            className={`acct-tab ${tab === "account" ? "on" : ""}`}
            onClick={() => setTab("account")}
          >
            Account Information
          </button>
        </div>

        {tab === "orders" ? (
          <section
            className="acct-panel"
            id="panel-orders"
            role="tabpanel"
            aria-labelledby="tab-orders"
          >
            {ordersLoading ? (
              <div className="acct-empty">
                <p className="acct-empty-title">Loading your orders…</p>
              </div>
            ) : orders.length === 0 ? (
              <div className="acct-empty">
                <span className="acct-empty-icon" aria-hidden="true">
                  <svg
                    width="26"
                    height="26"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 8h14l1 13H4L5 8Z" />
                    <path d="M9 9V6a3 3 0 0 1 6 0v3" />
                  </svg>
                </span>
                <p className="acct-empty-title">No orders yet</p>
                <p className="acct-empty-text">
                  Once you place an order with {profile.email}, you can track
                  every step from confirmation to delivery here.
                </p>
                <Link href="/shop" className="btn">
                  Start shopping
                </Link>
              </div>
            ) : (
              orders.map((order) => <OrderCard key={order.id} order={order} />)
            )}
          </section>
        ) : (
          <section
            className="acct-panel acct-grid"
            id="panel-account"
            role="tabpanel"
            aria-labelledby="tab-account"
          >
            <aside className="acct-card photo-card">
              <div className="acct-card-head">
                <h3 className="acct-card-title">Profile photo</h3>
                <p className="mut acct-card-sub">
                  A clear, face-focused photo works best.
                </p>
              </div>

              <div className="photo-preview">
                {photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- customer photos are plain, unoptimized URLs
                  <img src={photoUrl} alt="Your profile photo" className="photo-img" />
                ) : (
                  <span className="photo-initials" aria-hidden="true">
                    {initials}
                  </span>
                )}
              </div>

              <p className="photo-hint">
                We crop to your face and always save the result as a JPEG under{" "}
                <b>200&nbsp;KB</b> — if a photo can’t get that small, we’ll ask
                you for a simpler one.
              </p>

              <div className="photo-actions">
                <button type="button" className="btn photo-btn" onClick={pickPhoto}>
                  {photoUrl ? "Change photo" : "Upload photo"}
                </button>
                {photoUrl ? (
                  <button type="button" className="ch" onClick={removePhoto}>
                    Remove
                  </button>
                ) : null}
              </div>

              {photoError ? (
                <p className="field-err" role="alert">
                  {photoError}
                </p>
              ) : null}
            </aside>

            <form
              className="acct-card form-card"
              onSubmit={profileForm.handleSubmit(onSaveProfile)}
              noValidate
            >
              <div className="acct-card-head">
                <h3 className="acct-card-title">Account Information</h3>
                <p className="mut acct-card-sub">
                  Used for order validation and delivery updates.
                </p>
              </div>

              <FieldLabel
                htmlFor="acc-email"
                label="Primary Email (used for validation & orders)"
              />
              <input
                className="fi fi-locked"
                id="acc-email"
                type="email"
                value={profile.email}
                readOnly
                aria-describedby="acc-email-hint"
              />
              <p className="field-hint" id="acc-email-hint">
                Contact support if you need to change your primary email.
              </p>

              <FieldLabel htmlFor="acc-name" label="Full name" required />
              <input
                className={`fi ${
                  profileForm.formState.errors.displayName ? "fi-err" : ""
                }`}
                id="acc-name"
                type="text"
                autoComplete="name"
                {...profileForm.register("displayName", {
                  required: "Full name is required.",
                  minLength: {
                    value: 2,
                    message: "Name must be at least 2 characters.",
                  },
                })}
              />
              <FieldError
                message={profileForm.formState.errors.displayName?.message}
              />

              <FieldLabel htmlFor="acc-addr" label="Default delivery address" />
              <input
                className="fi"
                id="acc-addr"
                type="text"
                placeholder="Street, apartment, landmark"
                autoComplete="street-address"
                {...profileForm.register("address")}
              />

              <div className="two-fields">
                <div>
                  <FieldLabel htmlFor="acc-city" label="City" />
                  <input
                    className="fi"
                    id="acc-city"
                    type="text"
                    autoComplete="address-level2"
                    {...profileForm.register("city")}
                  />
                </div>
                <div>
                  <FieldLabel htmlFor="acc-zip" label="Postal code" />
                  <input
                    className="fi"
                    id="acc-zip"
                    type="text"
                    inputMode="numeric"
                    autoComplete="postal-code"
                    {...profileForm.register("postalCode")}
                  />
                </div>
              </div>

              <div className="form-actions">
                <MagneticButton
                  type="submit"
                  className="btn"
                  disabled={profileForm.formState.isSubmitting}
                >
                  {profileForm.formState.isSubmitting
                    ? "Saving..."
                    : "Save account info"}
                </MagneticButton>
                <span className="mut form-actions-note">
                  Changes apply to future orders.
                </span>
              </div>
            </form>
          </section>
        )}
      </div>

      <input
        ref={photoInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="acct-file-input"
        tabIndex={-1}
        aria-hidden="true"
        onChange={onPhotoFileSelected}
      />

      {cropFile ? (
        <AvatarCropper
          key={`${cropFile.name}-${cropFile.size}-${cropFile.lastModified}`}
          file={cropFile}
          onCancel={() => setCropFile(null)}
          onPickAnother={pickPhoto}
          onSave={saveCroppedPhoto}
        />
      ) : null}
    </main>
  );
}
