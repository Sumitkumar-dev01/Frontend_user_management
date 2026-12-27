import ConfirmationDialog, { type AccountPreviewChange } from "../components/ConfirmationDialog";
import { useConfirmation } from "../components/useConfirmation";
import { useEffect, useRef, useState } from "react";
import Navbar from "../components/Navbar";
import DirectoryState from "../components/DirectoryState";
import { useSuccessToast } from "../components/successToastContext";
import axios from "../config/axios";
import { userApiError } from "../feature/user/userApi";

type Profile = {
    name: string;
    email: string;
    phone: string | null;
    city: string | null;
    country: string | null;
    hasPhoto: boolean;
};

export default function MyProfile() {
    const [profile, setProfile] = useState<Profile>();
    const [draft, setDraft] = useState<Profile>();
    const [photo, setPhoto] = useState<Blob>();
    const photoImage = useRef<HTMLImageElement>(null);
    const [error, setError] = useState("");
    const [loadError, setLoadError] = useState("");
    const [attempt, setAttempt] = useState(0);
    const [busy, setBusy] = useState(false);
    const showSuccess = useSuccessToast();
    const { dialog, requestConfirmation } = useConfirmation();

    useEffect(() => {
        const controller = new AbortController();
        const config = { signal: controller.signal };
        void axios.get<{ data: Profile }>("/profile", config).then(async ({ data }) => {
            if (controller.signal.aborted) return;
            if (data.data.hasPhoto) {
                try {
                    const response = await axios.get<Blob>("/profile/photo", { ...config, responseType: "blob" });
                    if (!controller.signal.aborted) setPhoto(response.data);
                } catch (cause) {
                    if (!controller.signal.aborted) setError(userApiError(cause, "Couldn’t load your profile photo."));
                }
            }
            if (!controller.signal.aborted) {
                setProfile(data.data);
                setDraft(data.data);
            }
        }).catch(cause => {
            if (!controller.signal.aborted) setLoadError(userApiError(cause, "Couldn’t load your profile."));
        });
        return () => controller.abort();
    }, [attempt]);

    useEffect(() => {
        const element = photoImage.current;
        if (!photo || !element) return;
        const url = URL.createObjectURL(photo);
        element.src = url;
        return () => URL.revokeObjectURL(url);
    }, [photo]);

    async function perform(operation: () => Promise<void>, message: string) {
        setBusy(true);
        setError("");
        try {
            await operation();
            showSuccess(message);
        } catch (cause) {
            setError(userApiError(cause, "Couldn’t save your changes."));
        } finally {
            setBusy(false);
        }
    }

    async function upload(file: File) {
        if (!["image/png", "image/jpeg"].includes(file.type) || !file.size || file.size > 1024 * 1024) {
            setError("Choose a JPEG or PNG image up to 1 MB.");
            return;
        }
        await perform(async () => {
            await axios.put("/profile/photo", file, { headers: { "Content-Type": file.type } });
            setPhoto(file);
            setProfile(current => current && { ...current, hasPhoto: true });
        }, "Profile photo updated");
    }

    function removePhoto() {
        void perform(async () => {
            await axios.delete("/profile/photo");
            setPhoto(undefined);
            setProfile(current => current && { ...current, hasPhoto: false });
        }, "Profile photo removed");
    }

    function confirmDetails(previous: Profile, values: Profile) {
        if (busy) return;
        const labels = { name: "Name", phone: "Phone", city: "City", country: "Country" } as const;
        const changes: AccountPreviewChange[] = [];
        for (const field of ["name", "phone", "city", "country"] as const) {
            const before = previous[field] ?? "";
            const after = values[field]?.trim() ?? "";
            if (before !== after) {
                changes.push({ label: labels[field], before: before || "Not provided", after: after || "Not provided" });
            }
        }
        requestConfirmation({
            title: "Confirm your details",
            subject: previous.email,
            description: changes.length ? "Review your changes before saving." : "Your profile details are unchanged.",
            confirmLabel: changes.length ? "Save details" : "Done",
            changes,
            onConfirm: () => { if (changes.length) saveDetails(values); }
        });
    }

    function saveDetails(values: Profile) {
        void perform(async () => {
            const { data } = await axios.patch<{ data: Profile }>("/profile", {
                name: values.name.trim(),
                phone: values.phone?.trim() || null,
                city: values.city?.trim() || null,
                country: values.country?.trim() || null
            });
            setProfile(data.data);
            setDraft(data.data);
        }, "Profile details saved");
    }

    return (
        <div className="workspace-layout">
            <Navbar />
            <main className="workspace-content">
                <header className="workspace-heading"><h1>My profile</h1></header>
                {loadError ? (
                    <DirectoryState state="error" label="profile" message={loadError}
                        onRetry={() => { setLoadError(""); setAttempt(value => value + 1); }} />
                ) : !profile || !draft ? <DirectoryState state="loading" label="profile" /> : (
                    <>
                        {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
                        <section className="workspace-card mt-6" aria-labelledby="profile-photo-title">
                            <h2 id="profile-photo-title" className="mb-4 text-xl font-bold">Profile photo</h2>
                            <div className="flex flex-wrap items-center gap-4">
                                {photo ? (
                                    <img className="size-20 rounded-full object-cover" ref={photoImage} alt="Your profile photo" />
                                ) : (
                                    <span aria-hidden="true" className="avatar size-20">{profile.name.charAt(0).toUpperCase()}</span>
                                )}
                                <div>
                                    <label className="block">Upload a JPEG or PNG up to 1 MB
                                        <input type="file" accept="image/jpeg,image/png" disabled={busy}
                                            className="mt-2 block max-w-full" onChange={event => {
                                                const file = event.currentTarget.files?.[0];
                                                event.currentTarget.value = "";
                                                if (file) void upload(file);
                                            }} />
                                    </label>
                                    {profile.hasPhoto && (
                                        <button type="button" disabled={busy} className="mt-2 text-red-700 hover:underline"
                                            onClick={removePhoto}>Remove photo</button>
                                    )}
                                </div>
                            </div>
                        </section>
                        <section className="workspace-card workspace-form mt-6" aria-labelledby="profile-details-title">
                            <h2 id="profile-details-title" className="mb-4 text-xl font-bold">Profile details</h2>
                            <form onSubmit={event => { event.preventDefault(); confirmDetails(profile, draft); }}>
                                <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
                                    <label>Name
                                        <input className="mt-1 block w-full rounded border p-2" required autoComplete="name"
                                            minLength={2} maxLength={20} value={draft.name}
                                            onChange={event => setDraft({ ...draft, name: event.target.value })} />
                                    </label>
                                    <label>Sign-in email
                                        <input className="mt-1 block w-full rounded border p-2" value={profile.email} readOnly />
                                    </label>
                                    {(["phone", "city", "country"] as const).map(field => (
                                        <label key={field}>
                                            {field === "phone" ? "Phone" : field === "city" ? "City" : "Country"} (optional)
                                            <input type={field === "phone" ? "tel" : "text"}
                                                autoComplete={field === "phone" ? "tel" : field === "city" ? "address-level2" : "country-name"}
                                                className="mt-1 block w-full rounded border p-2" maxLength={field === "phone" ? 31 : 80}
                                                value={draft[field] ?? ""} onChange={event => setDraft({ ...draft, [field]: event.target.value })} />
                                        </label>
                                    ))}
                                </fieldset>
                                <button type="submit" className="button primary mt-5" disabled={busy}>
                                    {busy ? "Working…" : "Save details"}
                                </button>
                            </form>
                        </section>
                    </>
                )}
                {dialog && <ConfirmationDialog {...dialog} />}
            </main>
        </div>
    );
}
