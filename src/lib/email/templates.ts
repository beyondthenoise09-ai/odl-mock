function esc(val: string): string {
  return val
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function layout(title: string, bodyHtml: string): string {
  return `
  <div style="background:#F7F9FC;padding:24px 12px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#172033;">
    <div style="max-width:520px;margin:0 auto;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:16px;overflow:hidden;">
      <div style="background:#101D3A;padding:18px 22px;color:#FFFFFF;">
        <div style="font-size:18px;font-weight:800;letter-spacing:0.3px;">ODL MOCK</div>
        <div style="font-size:11px;color:#93C5FD;">ODISHA LEARNERS • Your Board Exam. Before the Board Exam.</div>
      </div>
      <div style="padding:22px;font-size:14px;line-height:1.6;">
        <h2 style="margin:0 0 12px;color:#101D3A;font-size:18px;">${esc(title)}</h2>
        ${bodyHtml}
      </div>
      <div style="padding:14px 22px;background:#F7F9FC;border-top:1px solid #E2E8F0;font-size:11px;color:#64748B;">
        ODL MOCK • Odisha Board Preparation Platform
      </div>
    </div>
  </div>`;
}

export function welcomeVerifyEmailTemplate(params: {
  name: string;
  email: string;
  verifyUrl: string;
  appUrl: string;
}): string {
  return layout(
    `Welcome to ODL MOCK, ${params.name}!`,
    `
    <p>Your student account is ready. Here are your account details:</p>
    <div style="background:#EFF6FF;border-radius:12px;padding:12px 14px;margin:12px 0;">
      <div><strong>Name:</strong> ${esc(params.name)}</div>
      <div><strong>Login Email:</strong> ${esc(params.email)}</div>
      <div><strong>Portal:</strong> <a href="${esc(params.appUrl)}/login">${esc(params.appUrl)}/login</a></div>
    </div>
    <p>Please verify your email address to keep your account secure:</p>
    <p style="margin:18px 0;">
      <a href="${esc(params.verifyUrl)}" style="display:inline-block;background:#2563EB;color:#FFFFFF;text-decoration:none;font-weight:700;padding:11px 22px;border-radius:9999px;">Verify Email Address</a>
    </p>
    <p style="font-size:12px;color:#64748B;">Start with Syllabus, Books, Chapter-wise MCQ Practice, and Mock Tests anytime.</p>
    `
  );
}

export function ownerNewStudentEmailTemplate(params: {
  name: string;
  email: string;
  ip: string;
  timestamp: string;
}): string {
  return layout(
    "New Student Registered on ODL MOCK",
    `
    <p>A new student just signed up on ODL MOCK:</p>
    <div style="background:#F7F9FC;border:1px solid #E2E8F0;border-radius:12px;padding:12px 14px;margin:12px 0;">
      <div><strong>Student Name:</strong> ${esc(params.name)}</div>
      <div><strong>Email:</strong> ${esc(params.email)}</div>
      <div><strong>IP Address:</strong> ${esc(params.ip)}</div>
      <div><strong>Signed Up At:</strong> ${esc(params.timestamp)}</div>
    </div>
    `
  );
}

export function loginAlertEmailTemplate(params: {
  name: string;
  email: string;
  ip: string;
  timestamp: string;
  appUrl: string;
}): string {
  return layout(
    "New Login to Your ODL MOCK Account",
    `
    <p>Hi ${esc(params.name)}, a new sign-in was detected on your account (${esc(params.email)}):</p>
    <div style="background:#F7F9FC;border:1px solid #E2E8F0;border-radius:12px;padding:12px 14px;margin:12px 0;">
      <div><strong>Time:</strong> ${esc(params.timestamp)}</div>
      <div><strong>IP Address:</strong> ${esc(params.ip)}</div>
    </div>
    <p style="font-size:12px;color:#64748B;">If this wasn't you, reset your password immediately at <a href="${esc(params.appUrl)}/forgot-password">Forgot Password</a>.</p>
    `
  );
}

export function resetPasswordEmailTemplate(params: { resetUrl: string }): string {
  return layout(
    "Reset Your ODL MOCK Password",
    `
    <p>We received a request to reset your password. This verification link is valid for <strong>1 hour</strong>:</p>
    <p style="margin:18px 0;">
      <a href="${esc(params.resetUrl)}" style="display:inline-block;background:#2563EB;color:#FFFFFF;text-decoration:none;font-weight:700;padding:11px 22px;border-radius:9999px;">Reset Password</a>
    </p>
    <p style="font-size:12px;color:#64748B;">If you didn't request this, you can safely ignore this email.</p>
    `
  );
}

export function passwordChangedEmailTemplate(params: { email: string; timestamp: string }): string {
  return layout(
    "Your Password Was Updated",
    `
    <p>The password for <strong>${esc(params.email)}</strong> was successfully reset on ${esc(params.timestamp)}.</p>
    <p style="font-size:12px;color:#64748B;">All previous sessions have been logged out for your security.</p>
    `
  );
}
