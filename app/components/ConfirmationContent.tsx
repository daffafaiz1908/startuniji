import Image from "next/image";

export default function ConfirmationContent() {
  return (
    <>
      <h1 id="form-confirmation-title" className="form-confirmation-title">Pendaftaran Berhasil!</h1>
      <p className="form-confirmation-message">
        Terima kasih sudah mendaftar. Kamu akan segera dihubungi oleh tim kami.&nbsp;<span aria-hidden="true">&nbsp;</span>
      </p>
      <div className="form-confirmation-logo">
        <Image
          src="/cloned-assets/1jiqizf-white_104901h000000000000028.png"
          alt=""
          width={153}
          height={53}
          unoptimized
        />
      </div>
    </>
  );
}
