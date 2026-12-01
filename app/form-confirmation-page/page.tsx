import type { Metadata } from "next";
import ConfirmationContent from "../components/ConfirmationContent";

export const metadata: Metadata = {
  title: "Pendaftaran Berhasil!",
  robots: { index: false, follow: false },
};

export default function FormConfirmationPage() {
  return (
    <main className="form-confirmation-page">
      <div className="form-confirmation-card">
        <ConfirmationContent />
      </div>
    </main>
  );
}
