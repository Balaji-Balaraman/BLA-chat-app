import React, { useState } from "react";
import "./BidTableCard.css";

type BidRow = {
  market: string;
  audience: string;
  ir: string;
  loi: string;
  source: string;
  complete: number;
  cpi: number;
};

const initialRows: BidRow[] = [
  { market: "🇺🇸", audience: "Car Owners", ir: "30-40%", loi: "20 min", source: "API", complete: 300, cpi: 22 },
  { market: "🇩🇪", audience: "Car Owners", ir: "30-40%", loi: "20 min", source: "BA", complete: 100, cpi: 22 },
];

const BidTableCard: React.FC = () => {
  const [rows, setRows] = useState<BidRow[]>(initialRows);

  const handleChange = (index: number, field: keyof BidRow, value: string) => {
    const updatedRows = [...rows];
    if (field === "complete" || field === "cpi") {
      updatedRows[index][field] = parseFloat(value) || 0;
    }
    setRows(updatedRows);
  };

  return (
    <div className="bid-table-card">
      <h2>New Bid estimated for Review</h2>
      <p>Bid ID – Client Name – Industry – Field of study</p>

      <table>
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
          {rows.map((row, idx) => {
            const totalCost = (row.complete * row.cpi).toFixed(2);
            return (
              <tr key={idx}>
                <td>{row.market}</td>
                <td>{row.audience}</td>
                <td>{row.ir}</td>
                <td>{row.loi}</td>
                <td>{row.source}</td>
                <td>
                  <input
                    type="number"
                    value={row.complete}
                    onChange={(e) => handleChange(idx, "complete", e.target.value)}
                  />
                </td>
                <td>
                  <input
                    type="number"
                    value={row.cpi}
                    onChange={(e) => handleChange(idx, "cpi", e.target.value)}
                  />
                </td>
                <td>{totalCost}</td>
                <td>{row.source === "API" ? "80%" : "90%"}</td>
                <td>{row.source === "API" ? "80%" : "90%"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className="actions">
        <button className="save">Save</button>
        <button className="reestimate">Re-estimate</button>
      </div>
    </div>
  );
};

export default BidTableCard;
