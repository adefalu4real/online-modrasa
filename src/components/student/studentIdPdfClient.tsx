
"use client";

import { useState } from "react";

import {
  Document,
  Page,
  View,
  Text,
  Image,
  StyleSheet,
  pdf,
} from "@react-pdf/renderer";

type Props = {
  fullName: string;
  matricNumber: string;
  course: string;
  email: string;
  phone: string;
  status: string;
  passportUrl: string;
};

const CARD_WIDTH = 153;
const CARD_HEIGHT = 243;

const styles = StyleSheet.create({
  page: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    backgroundColor: "#fffefa",
    fontFamily: "Helvetica",
  },

  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    border: "1 solid #c5a45b",
    backgroundColor: "#fffefa",
    overflow: "hidden",
    flexDirection: "column",
  },

  header: {
    height: 52,
    backgroundColor: "#173e31",
    alignItems: "center",
    justifyContent: "center",
    borderBottom: "2 solid #c5a45b",
    paddingVertical: 4,
  },

  logo: {
    width: 25,
    height: 25,
    objectFit: "contain",
    backgroundColor: "#ffffff",
    borderRadius: 13,
    padding: 1,
    marginBottom: 3,
  },

  brandName: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#e8cf91",
    letterSpacing: 1,
  },

  brandSubtitle: {
    fontSize: 5,
    color: "#ffffff",
    letterSpacing: 1,
    marginTop: 2,
  },

  cardLabel: {
    fontSize: 5,
    color: "#e8cf91",
    letterSpacing: 1,
    marginTop: 3,
  },

  photoSection: {
    height: 76,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 5,
  },

  photoFrame: {
    width: 59,
    height: 66,
    padding: 2,
    border: "1.5 solid #c5a45b",
    backgroundColor: "#f3f0e7",
  },

  photo: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },

  studentSection: {
    alignItems: "center",
    paddingHorizontal: 10,
    paddingTop: 1,
    paddingBottom: 5,
  },

  studentName: {
    fontSize: 9,
    fontWeight: "bold",
    color: "#173e31",
    textAlign: "center",
    lineHeight: 1.2,
    maxLines: 2,
  },

  status: {
    marginTop: 4,
    paddingVertical: 3,
    paddingHorizontal: 9,
    borderRadius: 8,
    backgroundColor: "#e8efdf",
    color: "#236044",
    fontSize: 5.5,
    fontWeight: "bold",
  },

  divider: {
    height: 1,
    backgroundColor: "#e1d7bd",
    marginHorizontal: 12,
  },

  details: {
    flex: 1,
    paddingHorizontal: 13,
    paddingTop: 7,
    paddingBottom: 5,
  },

  field: {
    marginBottom: 7,
  },

  fieldLabel: {
    fontSize: 5,
    fontWeight: "bold",
    color: "#987938",
    letterSpacing: 0.6,
    marginBottom: 2,
  },

  fieldValue: {
    fontSize: 7.5,
    fontWeight: "bold",
    color: "#173e31",
    lineHeight: 1.2,
    maxLines: 2,
  },

  footer: {
    height: 34,
    backgroundColor: "#f5f2e9",
    borderTop: "1 solid #c5a45b",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 7,
  },

  contactText: {
    fontSize: 5,
    color: "#52645a",
    textAlign: "center",
    marginBottom: 2,
    maxLines: 1,
  },

  motto: {
    fontSize: 6,
    fontWeight: "bold",
    color: "#173e31",
    marginTop: 2,
    letterSpacing: 0.5,
  },

  mottoArabic: {
    fontSize: 7,
    color: "#a18443",
    marginTop: 1,
  },
});

function StudentIdPdfDocument({
  fullName,
  matricNumber,
  course,
  email,
  phone,
  status,
  passportUrl,
  logoUrl,
}: Props & { logoUrl: string }) {
  return (
    <Document
      title={`${fullName} - Student Identity Card`}
      author="Noorul Ilm Online Madrasah"
    >
      <Page
        size={[CARD_WIDTH, CARD_HEIGHT]}
        style={styles.page}
        wrap={false}
      >
        <View style={styles.card}>

          {/* INSTITUTION HEADER */}
          <View style={styles.header}>
            <Image
              src={logoUrl}
              style={styles.logo}
            />

            <Text style={styles.brandName}>
              NOORUL ILM
            </Text>

            <Text style={styles.brandSubtitle}>
              ONLINE MADRASAH
            </Text>

            <Text style={styles.cardLabel}>
              OFFICIAL STUDENT IDENTITY CARD
            </Text>
          </View>

          {/* STUDENT PHOTOGRAPH */}
          <View style={styles.photoSection}>
            <View style={styles.photoFrame}>
              <Image
                src={passportUrl}
                style={styles.photo}
              />
            </View>
          </View>

          {/* STUDENT NAME AND STATUS */}
          <View style={styles.studentSection}>
            <Text style={styles.studentName}>
              {fullName}
            </Text>

            <Text style={styles.status}>
              {(status || "ACTIVE").toUpperCase()}
            </Text>
          </View>

          <View style={styles.divider} />

          {/* STUDENT INFORMATION */}
          <View style={styles.details}>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>
                MATRICULATION NUMBER
              </Text>

              <Text style={styles.fieldValue}>
                {matricNumber}
              </Text>
            </View>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>
                PROGRAMME
              </Text>

              <Text style={styles.fieldValue}>
                {course}
              </Text>
            </View>

          </View>

          {/* FOOTER */}
          <View style={styles.footer}>
            <Text style={styles.contactText}>
              {email}
            </Text>

            <Text style={styles.contactText}>
              {phone}
            </Text>

            <Text style={styles.motto}>
              LIGHT OF KNOWLEDGE
            </Text>

            <Text style={styles.mottoArabic}>
              نور العلم
            </Text>
          </View>

        </View>
      </Page>
    </Document>
  );
}

export default function StudentIdPdf(props: Props) {
  const [generating, setGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const logoUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/images/noorul-ilm-logo.png`
      : "/images/noorul-ilm-logo.png";

  const handleDownload = async () => {
    try {
      setGenerating(true);
      setErrorMessage("");

      const pdfDocument = (
        <StudentIdPdfDocument
          {...props}
          logoUrl={logoUrl}
        />
      );

      const blob = await pdf(pdfDocument).toBlob();

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;

      link.download =
        `Noorul-Ilm-ID-${props.matricNumber.replace(/\//g, "-")}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 2000);

    } catch (error) {
      console.error("PDF generation failed:", error);

      setErrorMessage(
        "Unable to generate PDF. Please try again."
      );
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={handleDownload}
        disabled={generating}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#173e31] px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#245943] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {generating
          ? "Preparing Student ID PDF..."
          : "Download Student ID Card PDF"}
      </button>

      {errorMessage && (
        <p className="mt-2 text-center text-sm text-red-600">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
