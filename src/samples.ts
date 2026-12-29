export const demo = {
  name: "Featured walkthrough",
  text: "Your account will be suspended within 48 hours.\nLog in immediately at https://example.com/login\nto verify your information.",
  revised:
    "Please review your account information by\n15 January 2027.\n\nOpen the Example app directly and navigate to\nSettings → Account Verification to review this notice.\n\nIf you do not complete the review by the stated\ndate, your account access will be suspended.",
};
export const samples = [
  demo,
  {
    name: "Statutory privacy",
    text: "From: Example Privacy Team\nPlease review the scheduled removal of inactive profile data by 20 February 2027. Open the Example app directly and navigate to Privacy. If you do not act, eligible inactive profile data will be erased.",
  },
  {
    name: "Account verification",
    text: "From: Example Accounts\nVerify your details by tomorrow. Open the Example app directly and navigate to Account.",
  },
  {
    name: "Password reset",
    text: "From: Example Support\nReset your password at https://example.test/reset within 30 minutes. Never share your verification code.",
  },
  {
    name: "Data retention",
    text: "From: Example Records\nNo action required. Your archived preferences will be deleted by March 14, 2027.",
  },
  {
    name: "Account suspension",
    text: "Final warning: your account will be suspended. Act now.",
  },
  {
    name: "Consent renewal",
    text: "From: Example Privacy Team\nPlease renew your preferences by 15 March 2027. Open the Example app directly and navigate to Privacy. If you do not renew, optional updates will stop.",
  },
  {
    name: "Security incident",
    text: "From: Example Security\nPlease review recent activity. Open the Example app directly and navigate to Security. Never share your OTP. If you take no action, your current settings will remain in place.",
  },
  {
    name: "Independently verifiable",
    text: demo.revised + "\n— Example Account Team",
  },
];
