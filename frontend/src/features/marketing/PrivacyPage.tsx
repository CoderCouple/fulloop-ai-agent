import { runtimeConfig } from "@/lib/config";
import { LegalPage } from "./LegalPage";

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy" updated="December 22, 2026">
      <p>This page explains what we collect when you use Fulloop Interview, why we collect it, and the choices you have.</p>
      <h2>What we collect</h2>
      <ul>
        <li>Account details from sign-in: your email address and, if you use Google or GitHub, basic profile information.</li>
        <li>Interview content: your setup choices, answers, code, any resume or job description you provide, and the generated feedback.</li>
        <li>Saved résumés, if you choose to save one for reuse: the text extracted from the file (the file itself isn't kept).</li>
        <li>Usage data needed to run the service, such as token counts and error logs. Logs never include your answers or resume.</li>
      </ul>
      <h2>How we use it</h2>
      <p>We use your data to run interviews, score them and show you your history. Interview content is sent to the AI model provider you choose (Anthropic or OpenAI) to generate interviewer responses and feedback. Code you run executes in an isolated sandbox. When voice is on and this deployment uses ElevenLabs for speech, your recorded answers and the interviewer's replies are sent to ElevenLabs to transcribe and read them aloud.</p>
      <h2>Sharing</h2>
      <p>We don't sell your data or share it with recruiters or employers. Your interviews are visible only to your account.</p>
      <h2>Retention and deletion</h2>
      <p>You can delete any interview at any time, which removes its transcript, code, resume text and report. Saved résumés are kept until you delete them in Settings. You can delete all your data, including saved résumés, from Settings.</p>
      <h2>Contact</h2>
      <p>{runtimeConfig.contactEmail ? <>Questions? Email <a className="text-brand underline" href={`mailto:${runtimeConfig.contactEmail}`}>{runtimeConfig.contactEmail}</a>.</> : "Questions? Contact the operator of this deployment."}</p>
    </LegalPage>
  );
}
