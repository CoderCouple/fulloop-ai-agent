import React, { useEffect } from "react";
import LandingPageTopBar from "./LandingPageTopBar";

const PrivacyPolicyPage: React.FC = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="bg-primary-100">
      <LandingPageTopBar />
      <div className="container mx-auto p-4">
        <h1 className="text-3xl font-bold mb-4">PRIVACY POLICY</h1>
        <p className="mb-4">Effective Date: June 15, 2024</p>
        <p className="mb-4">
          Thank you for choosing Fulloop ("Company", "we", "us", "our") as your
          online platform for competitive examination preparation. We are
          dedicated to protecting your privacy and safeguarding your personal
          information. This privacy policy outlines how we collect, use, and
          protect the information you provide to us. If you have any questions
          or concerns regarding this policy or our practices, please contact us
          at{" "}
          <a
            href="mailto:support@fulloop.ai"
            className="text-blue-600 underline"
          >
            support@fulloop.ai
          </a>
          .
        </p>
        <p className="mb-4">
          By using our website, mobile application, and related services
          (collectively, the "Services"), you acknowledge that you have read and
          understood this privacy policy. If you do not agree with any part of
          this policy, please refrain from using our Services.
        </p>
        <h2 className="text-2xl font-bold mb-2">TABLE OF CONTENTS</h2>
        <ol className="list-decimal list-inside mb-4">
          <li>INFORMATION WE COLLECT</li>
          <li>HOW WE USE YOUR INFORMATION</li>
          <li>HOW WE PROTECT YOUR INFORMATION</li>
          <li>INFORMATION SHARING</li>
          <li>COOKIES AND SIMILAR TECHNOLOGIES</li>
          <li>YOUR RIGHTS AND CHOICES</li>
          <li>UPDATES TO THIS PRIVACY POLICY</li>
          <li>CONTACT US</li>
        </ol>
        <h2 className="text-2xl font-bold mb-2">1. INFORMATION WE COLLECT</h2>
        <p className="mb-4">
          We collect and process the following types of information:
        </p>
        <ul className="list-disc list-inside mb-4">
          <li>
            Personal Information: When you create an account on Fulloop, we may
            collect personal information such as your name, email address, phone
            number, and other relevant details required for registration and
            user identification.
          </li>
          <li>
            Usage Data: We collect information about your interaction with our
            Services, including your browsing activity, access times, and device
            information. This data helps us improve the user experience and
            optimize our Services.
          </li>
          <li>
            User Content: You may choose to submit various forms of content,
            including comments, reviews, and study materials, to our platform.
            This information will be stored and displayed according to your
            preferences and the functionality of the Services.
          </li>
          <li>
            Payment Information: If you make a purchase on Fulloop, we collect
            and process payment details to complete the transaction securely. We
            do not store or have access to your complete payment card details as
            this information is handled by trusted third-party payment
            processors.
          </li>
        </ul>
        <h2 className="text-2xl font-bold mb-2">
          2. HOW WE USE YOUR INFORMATION
        </h2>
        <p className="mb-4">
          We use the information we collect for the following purposes:
        </p>
        <ul className="list-disc list-inside mb-4">
          <li>
            Providing and Improving Services: We utilize your personal
            information to deliver and enhance our Services, personalize your
            learning experience, and optimize our platform's functionality.
          </li>
          <li>
            Communication: We may use your email address or other provided
            contact information to send you important updates, notifications,
            and promotional offers related to Fulloop. You can opt out of
            receiving marketing communications at any time.
          </li>
          <li>
            Analytics and Research: We analyze user data to gain insights into
            user behavior and preferences. This data helps us improve our
            Services, develop new features, and make data-driven decisions.
          </li>
          <li>
            Compliance and Legal Obligations: We may process your information to
            comply with applicable laws, regulations, or legal processes.
          </li>
        </ul>
        <h2 className="text-2xl font-bold mb-2">
          3. HOW WE PROTECT YOUR INFORMATION
        </h2>
        <p className="mb-4">
          We implement robust security measures to protect your personal
          information from unauthorized access, alteration, disclosure, or
          destruction. These measures include encryption, secure network
          protocols, access controls, and regular system updates. However,
          please be aware that no method of transmission over the internet or
          electronic storage is entirely secure, and we cannot guarantee
          absolute data security.
        </p>
        <h2 className="text-2xl font-bold mb-2">4. INFORMATION SHARING</h2>
        <p className="mb-4">
          We do not sell, trade, or rent your personal information to third
          parties for marketing purposes. However, we may share your information
          in the following circumstances:
        </p>
        <ul className="list-disc list-inside mb-4">
          <li>
            Service Providers: We engage trusted third-party service providers
            to perform certain functions necessary to deliver our Services, such
            as hosting, data storage, customer support, and payment processing.
            These providers are bound by contractual obligations to protect your
            information.
          </li>
          <li>
            Legal Compliance: We may disclose your information if required by
            law, governmental request, or to protect our rights, property, or
            safety, or that of others.
          </li>
          <li>
            Aggregated and De-Identified Data: We may aggregate and anonymize
            user data for statistical analysis, research, or other purposes.
            This data does not personally identify you and cannot be traced back
            to you.
          </li>
        </ul>
        <h2 className="text-2xl font-bold mb-2">
          5. COOKIES AND SIMILAR TECHNOLOGIES
        </h2>
        <p className="mb-4">
          We use cookies and similar technologies to collect and store certain
          information about your interaction with our Services. These
          technologies help us analyze trends, administer the website, track
          users' movements, and provide a personalized browsing experience. You
          have the option to disable cookies through your browser settings, but
          this may limit your access to certain features of our Services.
        </p>
        <h2 className="text-2xl font-bold mb-2">6. YOUR RIGHTS AND CHOICES</h2>
        <p className="mb-4">
          You have certain rights regarding the personal information we hold
          about you. These rights may include accessing, correcting, or deleting
          your information, as well as objecting to or restricting certain data
          processing activities. To exercise these rights or request further
          information, please contact us using the provided contact details.
        </p>
        <h2 className="text-2xl font-bold mb-2">
          7. UPDATES TO THIS PRIVACY POLICY
        </h2>
        <p className="mb-4">
          We may update this privacy policy from time to time to reflect changes
          in our practices, legal requirements, or the Services we offer. The
          revised policy will be effective immediately upon posting on our
          website or mobile application. We encourage you to review this policy
          periodically to stay informed about how we handle your information.
        </p>
        <h2 className="text-2xl font-bold mb-2">8. CONTACT US</h2>
        <p className="mb-4">
          If you have any questions, concerns, or requests regarding this
          privacy policy or our privacy practices, please contact us at{" "}
          <a
            href="mailto:support@fulloop.ai"
            className="text-blue-600 underline"
          >
            support@fulloop.ai
          </a>
          . We will do our best to address your inquiries in a timely manner.
        </p>
        <p className="text-sm text-gray-600">
          Thank you for entrusting Fulloop with your educational journey.
        </p>
      </div>
    </div>
  );
};

export default PrivacyPolicyPage;
