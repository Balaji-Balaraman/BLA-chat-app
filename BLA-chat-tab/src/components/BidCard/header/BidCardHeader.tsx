import "./BidCard.css";
import { formatTimestamp } from "../ChatSection/utils/dateUtils";

type Props = {
  title: string;
  timestamp: string;
};

export default function BidCardHeader({ title, timestamp }: Props) {
  return (
    <div className="bid-card-header">
      <div className="bid-card-header-left">
        <img
          src="Bid_Esitmation_Ai_logo.svg"
          alt="Agent Icon"
          className="agent-icon"
        />
      </div>
      <div className="bid-card-header-right">
        <div className="agent-name">{title}</div>
        <div className="agent-timestamp">{formatTimestamp(timestamp)}</div>
      </div>
    </div>
  );
}
