import { useHydrated } from "@tanstack/react-router";
import { type FormEvent, type ReactNode, useState } from "react";

interface AuthFormProps {
	title: string;
	submitLabel: string;
	withName?: boolean;
	onSubmit: (fields: {
		name: string;
		email: string;
		password: string;
	}) => Promise<string | null>;
	footer: ReactNode;
}

// Shared by sign-in and sign-up. onSubmit resolves to an error message, or null on success.
export function AuthForm({
	title,
	submitLabel,
	withName = false,
	onSubmit,
	footer,
}: AuthFormProps) {
	const [error, setError] = useState<string | null>(null);
	const [pending, setPending] = useState(false);
	// Before hydration a click would do a native form submit. Keep the button off until
	// React owns the form, and use POST so an early submit never puts the password in a URL.
	const hydrated = useHydrated();

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const form = new FormData(event.currentTarget);
		setPending(true);
		const message = await onSubmit({
			name: String(form.get("name") ?? ""),
			email: String(form.get("email") ?? ""),
			password: String(form.get("password") ?? ""),
		});
		setPending(false);
		setError(message);
	}

	return (
		<form method="post" onSubmit={handleSubmit}>
			<h1>{title}</h1>
			{withName && (
				<label>
					Name
					<input name="name" autoComplete="name" required />
				</label>
			)}
			<label>
				Email
				<input name="email" type="email" autoComplete="email" required />
			</label>
			<label>
				Password
				<input
					name="password"
					type="password"
					autoComplete="current-password"
					minLength={8}
					required
				/>
			</label>
			{error && <p role="alert">{error}</p>}
			<button type="submit" disabled={!hydrated || pending}>
				{submitLabel}
			</button>
			<p>{footer}</p>
		</form>
	);
}
