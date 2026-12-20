import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { authClient } from "#/lib/auth-client";
import { AuthForm } from "#/lib/auth-form";
import { site } from "#/lib/site";

export const Route = createFileRoute("/sign-up")({
	head: () => ({
		meta: [
			{ title: `Sign up · ${site.name}` },
			{ name: "description", content: "Create an account." },
		],
	}),
	component: SignUp,
});

function SignUp() {
	const router = useRouter();
	return (
		<AuthForm
			title="Sign up"
			submitLabel="Create account"
			withName
			onSubmit={async ({ name, email, password }) => {
				const { error } = await authClient.signUp.email({
					name,
					email,
					password,
				});
				if (error) return error.message ?? "Sign-up failed";
				await router.invalidate();
				await router.navigate({ to: "/" });
				return null;
			}}
			footer={
				<>
					Have an account? <Link to="/sign-in">Sign in</Link>
				</>
			}
		/>
	);
}
