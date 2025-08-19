// components/ClarificationCard.tsx
import { useState } from "react";
import "./ClarificationCard.css";

interface ClarificationCardProps {
  onSubmit: (data: { market: string; targetProfessionals: string }) => void;
  onCancelClick: () => void;
}


const ClarificationCard = ({ onSubmit,onCancelClick }: ClarificationCardProps) => {
  const [market, setMarket] = useState("");
  const [targetProfessionals, setTargetProfessionals] = useState("");

  return (
    <div className="clarification-card">
      <h3>Estimation Paused – Inputs Unclear</h3>
      <div className="warning-box">
        <p className="alert"><strong>⚠️ Awaiting input clarification from reviewer</strong></p>
        <p>Please clarify the fields below to help me continue with estimation.</p>

        <div className="form-fields">
          <div>
            <label>Market</label>
            <input
              value={market}
              onChange={(e) => setMarket(e.target.value)}
              placeholder="Enter market"
            />
            {!market && <span className="error">Vague input–needs clarification</span>}
          </div>
          <div>
            <label>Target Professionals</label>
            <input
              value={targetProfessionals}
              onChange={(e) => setTargetProfessionals(e.target.value)}
              placeholder="Enter target professionals"
            />
            {!targetProfessionals && <span className="error">Vague input–needs clarification</span>}
          </div>
        </div>

        <p className="footer-note">Please update these fields to proceed.</p>

        <div className="actions">
          <button className="cancel" onClick={onCancelClick}>Cancel</button>
<button
  className="submit"
  onClick={() => onSubmit({ market, targetProfessionals })}
  disabled={!market || !targetProfessionals}
>
  Save & Estimate
</button>

        </div>
      </div>
    </div>
  );
};

export default ClarificationCard;
