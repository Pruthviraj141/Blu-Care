// src/pages/SignInPage.jsx
import React from 'react';
import { SignIn } from '@clerk/clerk-react';
import AuthShell, { getClerkAppearance, useAuthTheme } from '../components/auth/AuthShell';

const SignInPage = () => {
  const { theme, toggleTheme } = useAuthTheme();
  const isDark = theme === 'dark';

  return (
    <AuthShell
      subtitle="Sign in to access your clinical symptom history and triage workspace"
      theme={theme}
      onToggleTheme={toggleTheme}
    >
      <SignIn
        key={theme}
        routing="path"
        path="/sign-in"
        signUpUrl="/sign-up"
        fallbackRedirectUrl="/app/chat"
        localization={{
          signIn: {
            start: {
              title: 'Sign in to BluCare+',
              subtitle: 'Welcome back. Continue to your clinical triage workspace.',
            },
          },
        }}
        appearance={getClerkAppearance(isDark)}
      />
    </AuthShell>
  );
};

export default SignInPage;
