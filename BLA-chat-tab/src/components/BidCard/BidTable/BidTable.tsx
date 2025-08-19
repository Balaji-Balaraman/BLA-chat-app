import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@fluentui/react-components";
import { useState } from "react";
import { TruncatedText } from "../../CustomComponents";
import "./BidTable.css";

type BidTableProps = {
  disabled?: boolean;
  rows: Record<string, any>[];
  businessNote?: Array<string>;
};

export default function BidTable({
  rows,
  businessNote,
  disabled,
}: BidTableProps) {
  const [isBusinessNoteOpen, setIsBusinessNoteOpen] = useState(false);
  const excludedHeaders = ["Flag", "reason_for_confidence_score", "Source"];
  const headers =
    rows.length > 0
      ? Object.keys(rows[0]).filter((key) => !excludedHeaders.includes(key))
      : [];

  const toggleBusinessNote = () => {
    setIsBusinessNoteOpen(!isBusinessNoteOpen);
  };

  return (
    <div className="bid-table-container">
      <div className="bid-table-scroll-wrapper">
        <Table className="bid-table">
          <TableHeader>
            <TableRow>
              <TableCell
                colSpan={headers.length}
                className="bid-table-row-header-wrapper"
              >
                <div
                  className="bid-table-row-header bid-table-header-row"
                  style={{
                    gridTemplateColumns: `repeat(${headers.length}, minmax(120px, 1fr))`,
                  }}
                >
                  {headers.map((header, i) => (
                    <div
                      key={i}
                      className={`bid-table-cell ${
                        header.toLowerCase().replace(/_/g, " ") ===
                        "target audience"
                          ? "align-left"
                          : ""
                      }`}
                    >
                      {header
                        .replace(/_/g, " ")
                        .replace(/\b\w/g, (char) => char.toUpperCase())}
                    </div>
                  ))}
                </div>
              </TableCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row, rowIndex) => (
              <TableRow key={rowIndex}>
                <TableCell colSpan={headers.length}>
                  <div
                    className={`bid-table-row ${
                      rowIndex % 2 !== 0 ? "alt" : ""
                    } ${disabled ? "disabled" : ""}`}
                    style={{
                      gridTemplateColumns: `repeat(${headers.length}, minmax(120px, 1fr))`,
                    }}
                  >
                    {headers.map((key, cellIndex) => (
                      <div
                        key={cellIndex}
                        className={"bid-table-cell"}
                        style={
                          key === "Target_Audience" ? { textAlign: "left" } : {}
                        }
                      >
                        {row[key] !== null && row[key] !== undefined ? (
                          key.toLowerCase().replace(/_/g, " ") ===
                          "confidence score" ? (
                            `${row[key]}%` // append % if Confidence Score
                          ) : // Note: Using TruncatedText for long text fields will be added later
                          key === "TruncatedText" ? (
                            <TruncatedText
                              text={row[key].toString()}
                              maxLines={2}
                              className="target-audience-text"
                              tooltipClassName="target-audience-tooltip"
                            />
                          ) : (
                            row[key].toString()
                          )
                        ) : (
                          "—"
                        )}
                      </div>
                    ))}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Business Note Block */}
      {businessNote && businessNote.length > 0 && (
        <div className="business-note">
          <div className="business-note-header" onClick={toggleBusinessNote}>
            <h4>Business Note</h4>
            <div
              className={`accordion-icon ${isBusinessNoteOpen ? "open" : ""}`}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M6 12L10 8L6 4"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
          <div
            className={`business-note-content ${
              isBusinessNoteOpen ? "open" : ""
            }`}
          >
            <ul className="note-list">
              {businessNote.reduce((rows: JSX.Element[], note, index) => {
                if (index % 2 === 0) {
                  const secondNote = businessNote[index + 1];
                  rows.push(
                    <li key={index} className="note-row">
                      <span className="note-item">{note}</span>
                      {secondNote && (
                        <span className="note-item">{secondNote}</span>
                      )}
                    </li>
                  );
                }
                return rows;
              }, [])}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
