import type {Metadata} from "next";

import {TrustPage} from "../components/trust-page";

export const metadata: Metadata = {
  alternates: {canonical: "/privacy"},
  description:
    "Plain-language privacy information for the public Papple documentation website and Papple contact emails.",
  title: {absolute: "Papple Privacy"},
};

export default function PrivacyPage() {
  return (
    <TrustPage
      description="Plain-language context for the public Papple documentation website and the contact addresses listed here."
      title="Papple Privacy"
    >
      <section>
        <h2>Scope of this page</h2>
        <p>
          This page applies to the public Papple documentation website, including the About,
          Contact, and Privacy pages, and to messages people choose to send to the contact addresses
          published on this site. Papple primarily uses this website to publish documentation and
          resources for its open-source React web and React Native UI libraries. Browsing these
          public pages does not require a Papple account.
        </p>
      </section>
      <section>
        <h2>Information you choose to share</h2>
        <p>
          If you email <a href="mailto:sales@example.com">sales@example.com</a> or{" "}
          <a href="mailto:junior@example.com">junior@example.com</a>, you control what you include
          in the message. Do not send passwords, authentication tokens, financial account details,
          government identification numbers, or other sensitive personal information by email.
        </p>
      </section>
      <section>
        <h2>Analytics and cookies</h2>
        <p>
          The Papple documentation site sets no analytics. It does not load analytics scripts, and
          it does not record page views, IP addresses, or installation events. This page does not
          claim a retention period or other processing detail that Papple has not published.
        </p>
      </section>
      <section>
        <h2>Library use and questions</h2>
        <p>
          Using Papple components in an application is separate from visiting this documentation
          website. Developers who build with Papple are responsible for the privacy practices of
          their own applications and for explaining those practices to their users. For a
          privacy-related question about this website or email sent to the addresses above, contact{" "}
          <a href="mailto:junior@example.com">junior@example.com</a>. If you need a detail that is
          not documented here, ask directly rather than assuming a policy or practice.
        </p>
      </section>
    </TrustPage>
  );
}
