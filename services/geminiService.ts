import { InvoiceData } from "../types";
import jsQR from "jsqr";

// --- QR Code & ZATCA Parsing Helpers ---

/**
 * Scans an image (base64 string) for a QR code using jsQR.
 * Renders the image to a canvas to access pixel data.
 */
const scanQrFromImage = async (base64Image: string): Promise<string | null> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      // Create a canvas to draw the image and get pixel data
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      
      if (!ctx) {
        resolve(null);
        return;
      }

      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      
      // Attempt to find QR code
      const code = jsQR(imageData.data, imageData.width, imageData.height);
      
      if (code) {
        resolve(code.data);
      } else {
        resolve(null);
      }
    };
    img.onerror = () => {
      console.warn("Failed to load image for QR scanning");
      resolve(null);
    };
    img.src = base64Image;
  });
};

const getTagName = (tag: number): string => {
  switch (tag) {
    case 1: return "Seller Name";
    case 2: return "VAT Reg Number";
    case 3: return "Timestamp";
    case 4: return "Total Amount";
    case 5: return "VAT Amount";
    case 6: return "XML Hash";
    case 7: return "ECDSA Signature";
    case 8: return "Public Key";
    case 9: return "Signature";
    default: return `Tag ${tag}`;
  }
};

/**
 * Parses ZATCA (Saudi E-Invoice) QR Code Data.
 * Returns parsed fields and a debug string containing all found tags.
 */
const parseZatcaData = (base64Data: string): { data: Partial<InvoiceData>, log: string } | null => {
  try {
    // 1. Decode Base64 to Binary String
    const binaryString = atob(base64Data);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }

    // 2. Parse TLV Structure
    const tags: { [key: number]: string } = {};
    const logLines: string[] = ["--- Decoded ZATCA TLV Data ---"];
    
    let i = 0;
    while (i < bytes.length) {
      const tag = bytes[i];
      const length = bytes[i + 1];
      
      if (i + 2 + length > bytes.length) break; // Safety break
      
      const valueBytes = bytes.slice(i + 2, i + 2 + length);
      // Use TextDecoder to handle UTF-8 characters (Arabic) correctly
      const value = new TextDecoder("utf-8").decode(valueBytes);
      
      tags[tag] = value;
      logLines.push(`[Tag ${tag}] ${getTagName(tag)}: ${value}`);
      
      i += 2 + length;
    }

    // Check if we extracted meaningful data (Seller & Amount are critical for ZATCA)
    // Even if we just get one tag, it's worth returning if it matches ZATCA structure
    if (tags[1] || tags[2] || tags[4]) {
      const data: Partial<InvoiceData> = {
        sellerName: tags[1],
        vatNumber: tags[2], // Tag 2 is VAT Number
        totalAmount: tags[4] ? parseFloat(tags[4]) : 0,
        taxAmount: tags[5] ? parseFloat(tags[5]) : 0,
        date: tags[3], // Raw timestamp, e.g., 2023-10-25T14:30:00
        currency: "SAR"
      };
      return { data, log: logLines.join("\n") };
    }
  } catch (error) {
    // If it's not a valid Base64 ZATCA string, it might be a URL or plain text
    // console.debug("Not a ZATCA encoded string", error);
  }
  return null;
};


export const extractInvoiceData = async (base64Image: string): Promise<InvoiceData> => {
  try {
    // Step 1: Attempt Local QR Scan
    const qrRaw = await scanQrFromImage(base64Image);
    
    if (!qrRaw) {
      throw new Error("No QR code detected. Please ensure the image contains a clear QR code.");
    }

    let extractedData: Partial<InvoiceData> = {};
    let debugLog = "";

    // Step 2: Try to parse as ZATCA TLV
    const zatcaResult = parseZatcaData(qrRaw);

    if (zatcaResult) {
      extractedData = zatcaResult.data;
      debugLog = `RAW QR CONTENT:\n${qrRaw}\n\n${zatcaResult.log}`;
    } else {
      // Step 3: Fallback for non-ZATCA QR codes (Plain text)
      debugLog = `RAW QR CONTENT:\n${qrRaw}\n\n(Not a valid ZATCA/Base64 TLV format)`;
      // We can't really extract fields from a random string without AI, so we leave them empty
      // but we populate rawText so the user can see it.
    }

    // Step 4: Construct Final Object (Without AI)
    return {
      id: crypto.randomUUID(),
      sellerName: extractedData.sellerName || "",
      vatNumber: extractedData.vatNumber || "",
      totalAmount: extractedData.totalAmount || 0,
      taxAmount: extractedData.taxAmount || 0,
      date: extractedData.date ? extractedData.date.split('T')[0] : new Date().toISOString().split('T')[0],
      invoiceNumber: `SCAN-${Math.floor(Math.random() * 10000)}`, // Placeholder as QR doesn't usually have invoice #
      currency: extractedData.currency || "SAR",
      rawText: debugLog
    };

  } catch (error) {
    console.error("Extraction Error:", error);
    throw error;
  }
};