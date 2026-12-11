// src/pages/SignUpPage.jsx
import React from 'react';
import { SignUp } from '@clerk/clerk-react';
import AuthShell, { getClerkAppearance, useAuthTheme } from '../components/auth/AuthShell';

const SignUpPage = () => {
  const { theme, toggleTheme } = useAuthTheme();
  const isDark = theme === 'dark';

  return (
    <AuthShell
      subtitle="Create your account to save assessments and find nearby clinics"
      theme={theme}
      onToggleTheme={toggleTheme}
    >
      <SignUp
        key={theme}
        routing="path"
        path="/sign-up"
        signInUrl="/sign-in"
        fallbackRedirectUrl="/app/chat"
        localization={{
          signUp: {
            start: {
              title: 'Create your BluCare+ account',
              subtitle: 'Start your clinical symptom check in seconds.',
            },
          },
        }}
        appearance={getClerkAppearance(isDark)}
      />
    </AuthShell>
  );
};

export default SignUpPage;
