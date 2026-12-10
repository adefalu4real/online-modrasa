
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";

// Standard CR80 student ID card dimensions.
const CARD_W = 428;
const CARD_H = 270;
const CARD_MM_W = 85.6;
const CARD_MM_H = 53.98;

const C = {
  green: "#035e07",
  greenDeep: "#0f2b22",
  gold: "#c9a24a",
  paper: "#fbfbf6",
  mist: "#f7f8f2",
  ink: "#16231e",
  muted: "#6b7a73",
};

type StudentIdCardOption = {
  id: string;
  categoryLabel: string;
  matricNumber: string;
  subjectNames: string;
};

export type StudentIdCardProps = {
  fullName: string;
  matricNumber?: string;
  course?: string;
  email: string;
  phone: string;
  status: string;
  passportUrl: string;
  options?: StudentIdCardOption[];
  schoolName?: string;
  schoolAddress?: string;
  logoUrl?: string;
  session?: string;
  validUntil?: string;
  verifyBaseUrl?: string;
};

/**
 * Creates a deterministic card serial number.
 */
function makeSerial(matric: string, email: string) {
  let hash = 0x811c9dc5;

  const input = `${matric.trim().toUpperCase()}|${email
    .trim()
    .toLowerCase()}`;

  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }

  const code = hash
    .toString(36)
    .toUpperCase()
    .padStart(7, "0")
    .slice(-6);

  return `${code.slice(0, 3)}-${code.slice(3)}`;
}

function currentSession() {
  const now = new Date();

  const start =
    now.getMonth() >= 8
      ? now.getFullYear()
      : now.getFullYear() - 1;

  return {
    label: `${start}/${start + 1}`,
    end: new Date(start + 1, 6, 31),
  };
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default function StudentIdCard({
  fullName,
  matricNumber,
  course,
  email,
  phone,
  status,
  passportUrl,
  options = [],
  schoolName = "Noorul Ilm Online Madrasah",
  schoolAddress = "Noorul Ilm Online Madrasah",
  logoUrl = "/images/noorul-ilm-logo.png",
  session,
  validUntil,
  verifyBaseUrl,
}: StudentIdCardProps) {
  const frontRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  const [scale, setScale] = useState(1);
  const [side, setSide] = useState<"front" | "back">("front");
  const [busy, setBusy] = useState(false);
  const [photoFailed, setPhotoFailed] = useState(false);

  const [selectedOptionId, setSelectedOptionId] = useState(
    options[0]?.id ?? ""
  );

  // Select the requested category registration.
  const selectedOption =
    options.find((option) => option.id === selectedOptionId) ??
    options[0];

  const displayMatricNumber =
    selectedOption?.matricNumber ?? matricNumber ?? "—";

  const displayCourse =
    selectedOption
      ? `Course of Study: ${selectedOption.categoryLabel}`
      : course ?? "—";

  const serial = useMemo(
    () => makeSerial(displayMatricNumber, email),
    [displayMatricNumber, email]
  );

  const sess = useMemo(() => currentSession(), []);

  const sessionLabel = session ?? sess.label;

  const expiry =
    validUntil ??
    sess.end.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  const qrValue = verifyBaseUrl
    ? `${verifyBaseUrl}${verifyBaseUrl.includes("?") ? "&" : "?"}id=${serial}`
    : `ID:${serial}|MATRIC:${displayMatricNumber}`;

  const isActive = /active|enrol|registered|paid|approved/i.test(status);

  // Fit the card into the available width.
  useEffect(() => {
    const element = wrapRef.current;

    if (!element) return;

    const resizeObserver = new ResizeObserver(() => {
      setScale(Math.min(1, element.clientWidth / CARD_W));
    });

    resizeObserver.observe(element);

    return () => resizeObserver.disconnect();
  }, []);

  // Generate the front and back of the ID card as a PDF.
  async function downloadPdf() {
    if (!frontRef.current || !backRef.current) return;

    setBusy(true);

    try {
      const [{ toPng }, { jsPDF }] = await Promise.all([
        import("html-to-image"),
        import("jspdf"),
      ]);

      const options = {
        pixelRatio: 4,
        cacheBust: true,
        width: CARD_W,
        height: CARD_H,
      };

      const [frontImage, backImage] = await Promise.all([
        toPng(frontRef.current, options),
        toPng(backRef.current, options),
      ]);

      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: [CARD_MM_H, CARD_MM_W],
      });

      pdf.addImage(
        frontImage,
        "PNG",
        0,
        0,
        CARD_MM_W,
        CARD_MM_H
      );

      pdf.addPage([CARD_MM_H, CARD_MM_W], "landscape");

      pdf.addImage(
        backImage,
        "PNG",
        0,
        0,
        CARD_MM_W,
        CARD_MM_H
      );

      const safeMatricNumber = displayMatricNumber.replace(
        /[^\w-]+/g,
        "_"
      );

      pdf.save(`ID-${safeMatricNumber}.pdf`);
    } catch (error) {
      console.error("ID card export failed:", error);

      alert(
        "Could not create the PDF. If your photo is hosted on another domain, allow CORS on it and try again."
      );
    } finally {
      setBusy(false);
    }
  }

  // FRONT OF THE ID CARD.
  const front = (
    <div
      ref={frontRef}
      style={{
        width: CARD_W,
        height: CARD_H,
        background: C.paper,
        color: C.ink,
        borderRadius: 14,
        overflow: "hidden",
        position: "relative",
        fontFamily:
          "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif",
        boxShadow: "0 0 0 1px rgba(23,62,49,.12)",
      }}
    >
      {/* Header */}
      <div
        style={{
          background: C.green,
          height: 58,
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "0 16px",
          color: "#fff",
        }}
      >
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 8,
            background: "#fff",
            display: "grid",
            placeItems: "center",
            overflow: "hidden",
            flexShrink: 0,
          }}
        >
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoUrl}
              alt="Noorul Ilm logo"
              crossOrigin="anonymous"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
              }}
            />
          ) : (
            <span
              style={{
                color: C.green,
                fontWeight: 800,
                fontSize: 14,
              }}
            >
              {initials(schoolName)}
            </span>
          )}
        </div>

        <div style={{ lineHeight: 1.15, minWidth: 0 }}>
          <div
            style={{
              fontSize: 14,
              fontWeight: 700,
              letterSpacing: 0.2,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {schoolName}
          </div>

          <div
            style={{
              fontSize: 10,
              opacity: 0.8,
              marginTop: 2,
            }}
          >
            Student identity card · {sessionLabel}
          </div>
        </div>
      </div>

      <div style={{ height: 3, background: C.gold }} />

      {/* Card body */}
      <div
        style={{
          display: "flex",
          gap: 16,
          padding: "14px 16px 0",
        }}
      >
        {/* Passport photo */}
        <div style={{ width: 92, flexShrink: 0 }}>
          <div
            style={{
              width: 92,
              height: 116,
              borderRadius: 8,
              overflow: "hidden",
              background: C.mist,
              border: `2px solid ${C.green}`,
              display: "grid",
              placeItems: "center",
            }}
          >
            {passportUrl && !photoFailed ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={passportUrl}
                alt={fullName}
                crossOrigin="anonymous"
                onError={() => setPhotoFailed(true)}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
              />
            ) : (
              <span
                style={{
                  fontSize: 28,
                  fontWeight: 700,
                  color: C.green,
                }}
              >
                {initials(fullName)}
              </span>
            )}
          </div>

          <div
            style={{
              marginTop: 8,
              textAlign: "center",
              fontSize: 10,
              fontWeight: 700,
              padding: "3px 0",
              borderRadius: 999,
              background: isActive ? "#e3f1e8" : "#f6ead3",
              color: isActive ? "#1d6b43" : "#8a6516",
            }}
          >
            {status}
          </div>
        </div>

        {/* Student details */}
        <div style={{ minWidth: 0, flex: 1 }}>
          <div
            style={{
              fontSize: 19,
              fontWeight: 800,
              lineHeight: 1.15,
              color: C.green,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {fullName.toUpperCase()}
          </div>

          <div
            style={{
              fontSize: 11.5,
              color: C.muted,
              marginTop: 4,
              lineHeight: 1.3,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {displayCourse}
          </div>

          <div style={{ marginTop: 10 }}>
            <div style={{ fontSize: 9.5, color: C.muted }}>
              Matric number
            </div>

            <div
              style={{
                fontSize: 17,
                fontWeight: 800,
                letterSpacing: 0.6,
                fontVariantNumeric: "tabular-nums",
                color: C.ink,
              }}
            >
              {displayMatricNumber}
            </div>
          </div>

          <div
            style={{
              marginTop: 8,
              fontSize: 10.5,
              lineHeight: 1.5,
              color: C.ink,
            }}
          >
            <div
              style={{
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {email}
            </div>

            <div>{phone}</div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 30,
          background: C.mist,
          borderTop: "1px solid rgba(23,62,49,.1)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 16px",
          fontSize: 10,
          color: C.muted,
        }}
      >
        <span>
          Card no.{" "}
          <b style={{ color: C.green, letterSpacing: 0.8 }}>
            {serial}
          </b>
        </span>

        <span>
          Valid until{" "}
          <b style={{ color: C.green }}>{expiry}</b>
        </span>
      </div>
    </div>
  );

  // BACK OF THE ID CARD.
  const back = (
    <div
      ref={backRef}
      style={{
        width: CARD_W,
        height: CARD_H,
        background: C.paper,
        color: C.ink,
        borderRadius: 14,
        overflow: "hidden",
        position: "relative",
        fontFamily:
          "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif",
        boxShadow: "0 0 0 1px rgba(23,62,49,.12)",
      }}
    >
      <div style={{ height: 34, background: C.green }} />
      <div style={{ height: 3, background: C.gold }} />

      <div
        style={{
          display: "flex",
          gap: 16,
          padding: "14px 16px 0",
        }}
      >
        {/* QR code */}
        <div style={{ textAlign: "center", flexShrink: 0 }}>
          <div
            style={{
              padding: 6,
              background: "#fff",
              border: "1px solid rgba(23,62,49,.15)",
              borderRadius: 8,
            }}
          >
            <QRCodeSVG
              value={qrValue}
              size={96}
              level="M"
              fgColor={C.greenDeep}
            />
          </div>

          <div
            style={{
              fontSize: 9,
              color: C.muted,
              marginTop: 5,
            }}
          >
            Scan to verify
          </div>
        </div>

        {/* Terms */}
        <div
          style={{
            flex: 1,
            fontSize: 9.5,
            lineHeight: 1.5,
            color: C.ink,
          }}
        >
          <div
            style={{
              fontWeight: 700,
              color: C.green,
              fontSize: 11,
              marginBottom: 3,
            }}
          >
            Terms of use
          </div>

          <ul style={{ margin: 0, paddingLeft: 12 }}>
            <li>
              This card belongs to {schoolName} and cannot be transferred.
            </li>
            <li>Carry it on campus and show it when asked.</li>
            <li>
              Report a lost card to the administration office right away.
            </li>
            <li>
              Misuse of this card may lead to disciplinary action.
            </li>
          </ul>
        </div>
      </div>

      {/* Signature and return information */}
      <div
        style={{
          position: "absolute",
          left: 16,
          right: 16,
          bottom: 14,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: 16,
        }}
      >
        <div style={{ flex: 1 }}>
          <div
            style={{
              borderBottom: `1px solid ${C.ink}`,
              height: 22,
            }}
          />

          <div
            style={{
              fontSize: 9,
              color: C.muted,
              marginTop: 3,
            }}
          >
            Cardholder’s signature
          </div>
        </div>

        <div
          style={{
            textAlign: "right",
            fontSize: 9,
            color: C.muted,
            lineHeight: 1.4,
          }}
        >
          If found, please return to

          <div style={{ color: C.green, fontWeight: 600 }}>
            {schoolAddress}
          </div>

          <div style={{ marginTop: 2 }}>
            Card no.{" "}
            <b style={{ color: C.green }}>{serial}</b>
          </div>
        </div>
      </div>
    </div>
  );

  // COMPONENT RENDER.
  return (
    <div className="space-y-3">
      {/* Category registration selector */}
      {options.length > 1 && (
        <div className="space-y-2">
          <label
            htmlFor="id-card-category"
            className="block text-sm font-semibold text-gray-700"
          >
            Select the category for your ID card
          </label>

          <select
            id="id-card-category"
            value={selectedOption?.id ?? ""}
            onChange={(event) =>
              setSelectedOptionId(event.target.value)
            }
            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-800 outline-none focus:border-[#173e31] focus:ring-2 focus:ring-[#173e31]/10"
          >
            {options.map((option) => (
              <option key={option.id} value={option.id}>
                {option.categoryLabel} — {option.matricNumber}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Front/back tabs */}
      <div className="inline-flex rounded-xl border border-gray-200 bg-white p-1 text-sm font-medium">
        {(["front", "back"] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setSide(item)}
            className={`rounded-lg px-4 py-1.5 capitalize transition-colors ${
              side === item
                ? "bg-[#173e31] text-white"
                : "text-[#173e31] hover:bg-[#f7f8f2]"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {/* Scaled card preview */}
      <div ref={wrapRef} className="w-full">
        <div
          style={{
            width: CARD_W * scale,
            height: CARD_H * scale,
            position: "relative",
          }}
        >
          <div
            style={{
              transform: `scale(${scale})`,
              transformOrigin: "top left",
              width: CARD_W,
              height: CARD_H,
              position: "absolute",
              top: 0,
              left: 0,
            }}
          >
            {/* Keep both sides mounted for PDF export */}
            <div
              style={
                side === "front"
                  ? { display: "block" }
                  : {
                      position: "absolute",
                      left: -9999,
                      top: 0,
                    }
              }
            >
              {front}
            </div>

            <div
              style={
                side === "back"
                  ? { display: "block" }
                  : {
                      position: "absolute",
                      left: -9999,
                      top: 0,
                    }
              }
            >
              {back}
            </div>
          </div>
        </div>
      </div>

      {/* PDF download */}
      <button
        type="button"
        onClick={downloadPdf}
        disabled={busy || !displayMatricNumber || displayMatricNumber === "—"}
        className="rounded-xl bg-[#173e31] px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy ? "Preparing PDF…" : "Download ID card (PDF)"}
      </button>
    </div>
  );
}
