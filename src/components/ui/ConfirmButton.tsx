"use client";

/** A submit button that asks for confirmation first. Use inside a <form action={serverAction}>. */
export function ConfirmButton({ message, className = "btn-danger btn-sm", children }: { message: string; className?: string; children: React.ReactNode }) {
  return (
    <button
      type="submit"
      className={className}
      onClick={(e) => {
        if (!confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
