"use client";

import { useEffect, useRef } from "react";
import ConfirmationContent from "./ConfirmationContent";

const STATUS_ID = "pendaftaran-status";
const FORM_ID = "lp-pom-form-191";

const REQUIRED_MESSAGE = "This field is required.";
const INVALID_VALUE_MESSAGE = "Please enter a valid value.";
const INVALID_EMAIL_MESSAGE = "Please enter a valid email address.";
const COMPLETE_MESSAGE = "Please complete all required fields.";

type ValidatableField = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

function validatableFields(form: HTMLFormElement): ValidatableField[] {
  return Array.from(form.querySelectorAll<ValidatableField>("input, select, textarea")).filter(
    (field) => !field.disabled && field.type !== "hidden",
  );
}

function applyUnbounceValidity(form: HTMLFormElement) {
  for (const field of validatableFields(form)) {
    let message = "";

    if (field.required && field.validity.valueMissing) {
      message = REQUIRED_MESSAGE;
    } else if (field.validity.typeMismatch && field.type === "email") {
      message = INVALID_EMAIL_MESSAGE;
    } else if (field.validity.patternMismatch) {
      message = field.type === "tel" ? "Please enter a valid phone number." : INVALID_VALUE_MESSAGE;
    }

    field.setCustomValidity(message);
    field.setAttribute("aria-invalid", message ? "true" : "false");
  }
}

export default function RegistrationFormController() {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const formElement = document.querySelector<HTMLFormElement>(`#${FORM_ID} form`);
    if (!formElement) return;

    const form: HTMLFormElement = formElement;
    form.noValidate = true;

    let status = document.getElementById(STATUS_ID);
    if (!status) {
      status = document.createElement("p");
      status.id = STATUS_ID;
      status.setAttribute("role", "status");
      status.setAttribute("aria-live", "polite");
      status.className = "pendaftaran-status";
      form.appendChild(status);
    }

    const submit = form.querySelector<HTMLButtonElement>('button[type="submit"], input[type="submit"]');

    function refreshValidity() {
      applyUnbounceValidity(form);
    }

    async function onSubmit(event: SubmitEvent) {
      event.preventDefault();
      applyUnbounceValidity(form);

      if (!form.reportValidity()) return;

      const formData = new FormData(form);
      const payload = Object.fromEntries(formData.entries());
      const statusElement = document.getElementById(STATUS_ID);

      if (statusElement) statusElement.textContent = "";
      form.setAttribute("aria-busy", "true");
      if (submit) submit.disabled = true;

      try {
        const response = await fetch(form.action, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const result = (await response.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
        if (!response.ok || !result?.ok) {
          throw new Error(result?.error ?? COMPLETE_MESSAGE);
        }

        form.reset();
        for (const field of validatableFields(form)) {
          field.setCustomValidity("");
          field.setAttribute("aria-invalid", "false");
        }
        if (statusElement) statusElement.textContent = "";
        dialogRef.current?.showModal();
      } catch (error) {
        if (statusElement) {
          statusElement.textContent = error instanceof Error ? error.message : COMPLETE_MESSAGE;
        }
      } finally {
        form.removeAttribute("aria-busy");
        if (submit) submit.disabled = false;
      }
    }

    form.addEventListener("submit", onSubmit);
    form.addEventListener("input", refreshValidity);
    form.addEventListener("change", refreshValidity);

    return () => {
      form.removeEventListener("submit", onSubmit);
      form.removeEventListener("input", refreshValidity);
      form.removeEventListener("change", refreshValidity);
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const dialogElement: HTMLDialogElement = dialog;

    function onBackdropClick(event: MouseEvent) {
      if (event.target === dialogElement) dialogElement.close();
    }

    dialogElement.addEventListener("click", onBackdropClick);
    return () => dialogElement.removeEventListener("click", onBackdropClick);
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="form-confirmation-dialog"
      aria-labelledby="form-confirmation-title"
      onCancel={(event) => {
        event.preventDefault();
        event.currentTarget.close();
      }}
    >
      <div className="form-confirmation-card">
        <div className="form-confirmation-content">
          <ConfirmationContent />
        </div>
        <button type="button" className="form-confirmation-close" onClick={() => dialogRef.current?.close()}>
          Close
        </button>
      </div>
    </dialog>
  );
}
