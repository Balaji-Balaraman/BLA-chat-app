import { useState } from "react";
import "./BidCardMessage.css";

type RowData = {
  market: string;
  audience: string;
  ir: string;
  loi: string;
  source: string;
  complete: number;
  cpi: number;
  confidence: string;
  profit: string;
};

const initialData: RowData[] = [
  {
    market: "🇮🇳",
    audience: "Car Owners",
    ir: "30-40%",
    loi: "20 min",
    source: "BA",
    complete: 100,
    cpi: 22.0,
    confidence: "90%",
    profit: "90%",
  },
  {
    market: "🇮🇳",
    audience: "Car Owners",
    ir: "30-40%",
    loi: "20 min",
    source: "API",
    complete: 300,
    cpi: 22.0,
    confidence: "80%",
    profit: "80%",
  },
];

export default function BidCardMessage() {
  const [showModal, setShowModal] = useState(false);
  const [data, setData] = useState<RowData[]>(initialData);
  const [editedData, setEditedData] = useState<RowData[]>([]);
  const [submitted, setSubmitted] = useState(false);

  const handleEditClick = () => {
    setEditedData(JSON.parse(JSON.stringify(data))); // Deep clone
    setShowModal(true);
    setSubmitted(false);
  };

  const handleCancel = () => {
    setShowModal(false);
  };

  const handleInputChange = (
    index: number,
    field: keyof RowData,
    value: string
  ) => {
    const newData = [...editedData];
    if (field === "complete" || field === "cpi") {
      newData[index][field] = parseFloat(value) || 0;
    } else {
      newData[index][field] = value;
    }
    setEditedData(newData);
  };

  const handleSave = () => {
    setData(editedData);
    setShowModal(false);
    setSubmitted(true);
  };

  const getTotalCost = (complete: number, cpi: number) =>
    (complete * cpi).toFixed(2);

  return (
    <div className="bid-message">
      <div className="header">
        <span className="agent">Bid Estimation Agent</span>
        <span className="timestamp">Today 7:00 am</span>
      </div>

      <div className="card">
        <div className="title-row">
          <h3>New Bid estimated for Review</h3>
          <span className="badge">✅ Inputs clarified by Rishabh Rakhecha</span>
        </div>
        <p className="meta">Bid ID – Client Name – Industry – Field of study</p>

        <table className="bid-table">
          <thead>
            <tr>
              <th>Market</th>
              <th>Target Audience</th>
              <th>IR (%)</th>
              <th>LOI (mins)</th>
              <th>Source</th>
              <th>Complete</th>
              <th>CPI (USD)</th>
              <th>Total Cost (USD)</th>
              <th>Confidence</th>
              <th>Profit</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row, index) => (
              <tr key={index} className={index === 1 ? "highlighted" : ""}>
                <td>{row.market}</td>
                <td>{row.audience}</td>
                <td>{row.ir}</td>
                <td>{row.loi}</td>
                <td>{row.source}</td>
                <td>{row.complete}</td>
                <td>{row.cpi.toFixed(2)}</td>
                <td>{getTotalCost(row.complete, row.cpi)}</td>
                <td>{row.confidence}</td>
                <td>{row.profit}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="tags">Market = Asia → Updated to India</div>

        <div className="actions">
          <button className="approve">Approve</button>
          <button className="edit" onClick={handleEditClick}>
            Edit
          </button>
          <button className="reestimate">Re-estimate</button>
          <button className="reject">Reject</button>
        </div>

        {submitted && (
          <div className="confirmation">✅ Changes submitted successfully.</div>
        )}
      </div>

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3>Edit Bid Details</h3>
            <table className="bid-table editable">
              <thead>
                <tr>
                  <th>Market</th>
                  <th>Target Audience</th>
                  <th>IR (%)</th>
                  <th>LOI (mins)</th>
                  <th>Complete</th>
                  <th>CPI (USD)</th>
                  <th>Total Cost</th>
                </tr>
              </thead>
              <tbody>
                {editedData.map((row, index) => (
                  <tr key={index}>
                    <td>{row.market}</td>
                    <td>
                      <input
                        value={row.audience}
                        onChange={(e) =>
                          handleInputChange(index, "audience", e.target.value)
                        }
                      />
                    </td>
                    <td>
                      <input
                        value={row.ir}
                        onChange={(e) =>
                          handleInputChange(index, "ir", e.target.value)
                        }
                      />
                    </td>
                    <td>
                      <input
                        value={row.loi}
                        onChange={(e) =>
                          handleInputChange(index, "loi", e.target.value)
                        }
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        value={row.complete}
                        onChange={(e) =>
                          handleInputChange(index, "complete", e.target.value)
                        }
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        value={row.cpi}
                        onChange={(e) =>
                          handleInputChange(index, "cpi", e.target.value)
                        }
                      />
                    </td>
                    <td>{getTotalCost(row.complete, row.cpi)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="modal-actions">
              <button onClick={handleCancel}>Cancel</button>
              <button onClick={handleSave}>Save & Submit</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
