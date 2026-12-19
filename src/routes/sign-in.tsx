import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { authClient } from "#/lib/auth-client";
import { AuthForm } from "#/lib/auth-form";

export const Route = createFileRoute("/sign-in")({ component: SignIn });

function SignIn() {
	const router = useRouter();
	return (
		<AuthForm
			title="Sign in"
			submitLabel="Sign in"
			onSubmit={async ({ email, password }) => {
				const { error } = await authClient.signIn.email({ email, password });
				if (error) return error.message ?? "Sign-in failed";
				await router.invalidate();
				await router.navigate({ to: "/" });
				return null;
			}}
			footer={
				<>
					New here? <Link to="/sign-up">Sign up</Link>
				</>
			}
		/>
	);
}
