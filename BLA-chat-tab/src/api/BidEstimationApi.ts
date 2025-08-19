import { API_ENDPOINTS } from "./constants/api";

// Toggle this to true to use the mock response instead of making the actual API call
const MOCK_ENABLED = false;

const MOCK_RESPONSE = {
  error: false,
  response: {
    confidence_score: 45,
    stage_scores: {
      bid_analysis: 12,
      channel_feasibility: 15,
      pricing: 18,
      summary: 0,
    },
    reason:
      "Bid Analysis scored low (12) due to the absence of any relevant cost data or benchmarks, resulting in very low confidence in pricing recommendations. Channel Feasibility scored fair (15) because only one vendor was available, providing partial completes with a mismatch in target audience and industry, leading to insufficient coverage. Pricing scored good (18) as calculations were correctly performed based on available data, but the lack of profit margin and incomplete vendor coverage limit confidence. Summary scored poor (0) because the summary table shows only partial completes (175 of 650) and no reconciliation or resolution of the shortfall, indicating incomplete validation. Overall confidence is low (45/100) due to missing data, incomplete vendor coverage, and unverified profit margin, flagging the bid as high risk and requiring further data collection and vendor engagement before proceeding.",
    summary_table: [
      {
        Market: "United States",
        Target_Audience: "Digital Media Consumers (age 18–45)",
        "LOI(mins)": "20",
        "IR(%)": "27",
        Source: "BA community",
        Completes: 175,
        CPI: "$50.00",
        CPC: "$50.00",
        Net_Cost: "$8,750.00",
        Revenue_Cost: "$8,750.00",
        "Profit(%)": 0,
        "Confidence score": 45,
        Flag: "true",
        reason_for_confidence_score: {
          bid_analysis:
            "No relevant cost data or benchmarks found for the specified market, incidence rate, and LOI, resulting in very low confidence in cost estimates.",
          channel_feasibility:
            "Only one vendor available with partial completes and mismatched audience/industry, causing insufficient feasibility and significant shortfall.",
          pricing:
            "Pricing calculations are mathematically correct but limited by missing profit margin and incomplete vendor coverage.",
          summary_validation:
            "Summary reflects partial completes only and does not resolve shortfall or validate full bid feasibility.",
          overall:
            "Low confidence due to missing data, incomplete vendor coverage, and unverified profit margin; bid flagged for further data and vendor engagement.",
        },
      },
    ],
    industry_type: "Media & Entertainment",
    field_of_study: "B2C",
    client_name: "Pinnacle Market Consulting",
    business_note: [
      "Significant shortfall of 475 completes against the required 650 indicates insufficient vendor coverage.",
      "Only one vendor provided partial completes with mismatched target audience and industry focus.",
      "Weighted average CPC is $50.00 with no profit margin applied, resulting in CPI equal to CPC.",
      "Cost estimates are limited by absence of historical data and benchmarks for this market and incidence rate.",
      "Multi-vendor blend recommended to fulfill remaining completes and better match target audience and industry.",
      "Confidence in cost and pricing estimates is very low due to missing data and vendor limitations.",
    ],
    key_note: {
      bid_analysis:
        "No relevant cost data or benchmarks were found for the USA market with a 27% incidence rate and 20-minute LOI, leading to very low confidence in pricing recommendations. The low incidence rate suggests higher screening effort and cost, but this remains unquantified.",
      channel_feasibility:
        "Only one vendor, FamilyFirst Research Panels, was available to provide partial completes (175) despite a mismatch in target audience and industry focus. This vendor was selected for its quality and availability, but a significant shortfall remains, indicating the need for additional vendors.",
      pricing:
        "Weighted average CPC was computed as $50.00 based on the single vendor's CPC and completes. With no profit margin data, CPI equals CPC at $50.00. Net and gross costs were calculated accordingly, but these figures are limited by incomplete vendor coverage and missing profit margin inputs.",
    },
  },
  response_type: "BID_SUMMARY_TABLE",
  user_id: "BA-001",
  session_id: "97e5ffc4-b42a-4f50-a53d-b6fe4182ead8",
  conversation_id: "462eb17e-934f-441c-9fa0-6e1ffef71bc3",
};

export const sendEmailToBidEstimation = async (
  files: File[],
  sessionId: string
) => {
  if (MOCK_ENABLED) {
    const parsedData = MOCK_RESPONSE.response;
    // Mock response used for development
    return {
      summary_table: parsedData.summary_table || [],
      business_note: parsedData.business_note || "",
      client_name: parsedData.client_name || "",
      industry_type: parsedData.industry_type || "",
      field_of_study: parsedData.field_of_study || "",
    };
  }

  const formData = new FormData();
  files.forEach((file) => {
    const isEML = file.name.toLowerCase().endsWith(".eml");
    if (isEML) {
      formData.append("eml_file", file);
    } else {
      formData.append("pdf_file", file);
    }
  });

  const response = await fetch(
    API_ENDPOINTS.EMAIL_TO_BID_ESTIMATION(sessionId),
    {
      method: "POST",
      body: formData,
      headers: { "user-id": "BA-001" },
    }
  );

  const data = await response.json();
  let parsedData;

  try {
    parsedData =
      typeof data.response === "string"
        ? JSON.parse(data.response)
        : data.response;
    // Response parsed successfully
  } catch (error) {
    console.error("Failed to parse response:", data.response, error);
    parsedData = {
      summary_table: [],
      business_note: "Invalid response format received from the server.",
    };
  }

  return {
    summary_table: parsedData.summary_table || [],
    business_note: parsedData.business_note || "",
    client_name: parsedData.client_name || "",
    industry_type: parsedData.industry_type || "",
    field_of_study: parsedData.field_of_study || "",
  };
};
