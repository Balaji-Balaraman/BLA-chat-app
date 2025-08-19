// src/components/EditableBidTableModal.tsx
import React, { useState } from "react";
import {
  Dialog,
  DialogSurface,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@fluentui/react-components";
import "./BidTable.css";
import { CustomButton, TruncatedText } from "../../CustomComponents";

export interface BidRow {
  [key: string]: string | number;
}

interface EditableBidTableModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: BidRow[]) => void;
  headers: string[];
  rows: BidRow[];
  editableColumns: string[];
}

const EditableBidTableModal: React.FC<EditableBidTableModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  headers,
  rows,
  editableColumns,
}) => {
  const [editableRows, setEditableRows] = useState<BidRow[]>(rows);

  const handleChange = (rowIndex: number, key: string, value: string) => {
    const newRows = [...editableRows];
    newRows[rowIndex][key] = value;
    setEditableRows(newRows);
  };

  const handleSave = () => {
    onSubmit(editableRows);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(_, data) => !data.open && onClose()}>
      <DialogSurface
        style={{
          maxWidth: "60vw",
        }}
      >
        <DialogTitle>Edit Bid Table</DialogTitle>
        <DialogContent>
          <div className="bid-table-scroll-wrapper">
            <div
              className="bid-table"
              style={{
                maxHeight: "70vh",
                overflowY: "auto",
              }}
            >
              {/* Header Row */}
              <div
                className="bid-table-row-header bid-table-header-row"
                style={{
                  gridTemplateColumns: `repeat(${headers.length}, minmax(120px, 1fr))`,
                  position: "sticky",
                }}
              >
                {headers.map((header, index) => (
                  <div key={index} className="bid-table-cell">
                    {header
                      .replace(/_/g, " ")
                      .replace(/\b\w/g, (char) => char.toUpperCase())}
                  </div>
                ))}
              </div>

              {/* Editable Rows */}
              {editableRows.map((row, rowIndex) => (
                <div
                  key={rowIndex}
                  className={`bid-table-row ${rowIndex % 2 !== 0 ? "alt" : ""}`}
                  style={{
                    gridTemplateColumns: `repeat(${headers.length}, minmax(120px, 1fr))`,
                  }}
                >
                  {headers.map((key, cellIndex) => (
                    <div key={cellIndex} className="bid-table-cell">
                      {editableColumns.includes(key) ? (
                        <input
                          type="text"
                          value={row[key]?.toString() || ""}
                          onChange={(e) =>
                            handleChange(rowIndex, key, e.target.value)
                          }
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            fontSize: "14px",
                            borderRadius: "4px",
                            border: editableColumns.includes(key)
                              ? "1px solid #ccc"
                              : "1px solid transparent",
                            minHeight: "38px",
                            margin: editableColumns.includes(key)
                              ? "5px"
                              : "0px",
                            textAlign: "center",
                            backgroundColor: "transparent",
                            color: editableColumns.includes(key)
                              ? "#000"
                              : "#999",
                            cursor: editableColumns.includes(key)
                              ? "text"
                              : "default",
                          }}
                        />
                      ) : // Note: Using TruncatedText for long text fields will be added later
                      key === "TruncatedText" ? (
                        <div
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            minHeight: "38px",
                            textAlign: "left",
                            color: "#555",
                          }}
                        >
                          <TruncatedText
                            text={row[key]?.toString() || ""}
                            maxLines={2}
                            className="target-audience-text"
                            tooltipClassName="target-audience-tooltip"
                          />
                        </div>
                      ) : (
                        <div
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            fontSize: "14px",
                            minHeight: "38px",
                            whiteSpace: "pre-wrap",
                            wordBreak: "break-word",
                            textAlign: "center",
                            color: "#555",
                          }}
                        >
                          {row[key]?.toString() || ""}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </DialogContent>
        <DialogActions style={{ marginTop: "16px" }}>
          <CustomButton text="Cancel" variant="cancel" onClick={onClose} />
          <CustomButton text="Save" variant="reestimate" onClick={handleSave} />
        </DialogActions>
      </DialogSurface>
    </Dialog>
  );
};

export default EditableBidTableModal;
