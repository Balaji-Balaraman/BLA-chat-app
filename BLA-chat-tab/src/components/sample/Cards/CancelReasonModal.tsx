// components/CancelReasonModal.tsx
import { useState } from "react";
import "./CancelReasonModal.css";

interface Props {
  onClose: () => void;
  onSubmit: (reason: string) => void;
}

const CancelReasonModal = ({ onClose, onSubmit }: Props) => {
  const [reason, setReason] = useState("");

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h3>Reason to Cancel</h3>
        <textarea
          placeholder="Please help me understand why you are cancelling this estimation"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
        <div className="modal-actions">
          <button className="submit" onClick={() => onSubmit(reason)} disabled={!reason}>
            Submit
          </button>
        </div>
        <button className="close" onClick={onClose}>×</button>
      </div>
    </div>
  );
};

export default CancelReasonModal;
