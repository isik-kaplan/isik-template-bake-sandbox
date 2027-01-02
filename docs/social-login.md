# Social login

People sign up and in with Google, GitHub, Apple or any other provider allauth ships, or with a company's own identity
provider over OpenID Connect. They connect and disconnect providers on the profile's Connections tab.

## Switching it

`TEST_PROJECT__SOCIAL_LOGIN__ENABLED`, on by default, and
`TEST_PROJECT__SOCIAL_LOGIN__PROVIDERS`, the providers offered. Each needs its credentials:

```
TEST_PROJECT__SOCIAL_LOGIN__PROVIDERS=google,openid_connect:corp
TEST_PROJECT__OAUTH__GOOGLE__CLIENT_ID=...
TEST_PROJECT__OAUTH__GOOGLE__CLIENT_SECRET=...
TEST_PROJECT__OAUTH__CORP__CLIENT_ID=...
TEST_PROJECT__OAUTH__CORP__CLIENT_SECRET=...
TEST_PROJECT__OAUTH__CORP__SERVER_URL=https://id.example.com
TEST_PROJECT__OAUTH__CORP__NAME=Example
```

[SETUP.md](../SETUP.md#5-social-login-providers) has the redirect address to register with each. The rest is in
[settings](settings.md#social_login): `ONLY` turns passwords off, `ADMIN_ONLY` keeps a provider's button to the admin's
sign-in page, and `ICONS` gives a button its picture.

The app shows native buttons for Google and Apple, and no others. What its build needs is in
[the mobile app](mobile.md).

## A button's picture

Google, Apple, GitHub, Microsoft, Facebook, Slack, X and LinkedIn have theirs, in
`apps/web/src/components/app-auth/icons/brands.tsx`. For another, name a file or a URL:

```
TEST_PROJECT__SOCIAL_LOGIN__ICONS=corp=/icons/corp.svg
```

`/icons/corp.svg` is a file in `test_project-frontend/apps/web/public/`.

## Watch out for

- A provider whose address matches an existing account doesn't sign in to it. The person signs in their usual way and
  connects it, so nobody takes an account over by an address.
- An address the provider hasn't confirmed is confirmed by mail before its person can sign in. Before offering a new
  provider, check whether its word can be trusted: some never say, and allauth believes them all the same.
- With `ONLY` on, a superuser still signs in to the admin with a password, so an outage at the provider locks nobody
  out for good.
- A first sign-in lands on a page asking for the names this project wants and showing the legal documents.
- Signing in again at a provider proves who somebody is only where it reports when it last asked them: see
  [sensitive actions](sensitive-actions.md).
