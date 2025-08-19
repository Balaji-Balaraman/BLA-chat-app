import { useState, useContext } from "react";
import { useData } from "@microsoft/teamsfx-react";

import { BidTable } from "./BidTable";
import CustomButton from "../CustomComponents/CustomButton";
import FeedbackModal from "../modal/FeedbackModal";
import { sendFeedback } from "../../api/FeedbackApi";
import { TeamsFxContext } from "../Context";
import EditableBidTableModal from "./BidTable/EditableBidTableModal";
import { formatTimestamp } from "../ChatSection/utils/dateUtils";
import "./BidCard.css";

type BidCardProps = {
  title: string;
  timestamp: string;
  subtitle: string;
  rows: Record<string, any>[];
  businessNote: Array<string>;
  conversation_id: string; // Add conversation_id from API
};

export default function BidCard({
  title,
  timestamp,
  subtitle,
  rows,
  businessNote,
  conversation_id,
}: BidCardProps) {
  const { teamsUserCredential } = useContext(TeamsFxContext);

  const { loading, data, error } = useData(async () => {
    if (teamsUserCredential) {
      const userInfo = await teamsUserCredential.getUserInfo();
      return userInfo;
    }
  });

  const userName = loading || error ? "" : data!.displayName;

  const [isApproved, setIsApproved] = useState(false);
  const [approvedBy, setApprovedBy] = useState<string | null>(null);
  const [isRejected, setIsRejected] = useState(false);
  const [rejectedBy, setRejectedBy] = useState<string | null>(null);
  const [isEdited, setIsEdited] = useState(false);
  const [editedBy, setEditedBy] = useState<string | null>(null);

  const [openModal, setOpenModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState<string>("");

  const [isModalOpen, setModalOpen] = useState(false);
  const [editableRows, setEditableRows] = useState(rows);

  // 👉 Re-estimate State
  const [isReestimated, setIsReestimated] = useState(false);
  const [isSkipped, setIsSkipped] = useState(false);
  const [reestimatedBy, setReestimatedBy] = useState<string | null>(null);
  const [reestimationReason, setReestimationReason] = useState<string>("");
  const [reestimateModalOpen, setReestimateModalOpen] = useState(false);

  const handleApprove = () => {
    setIsApproved(true);
    setApprovedBy(userName);
  };

  const handleSkip = () => {
    setIsSkipped(true);
    setApprovedBy(userName);
  };

  const handleReject = () => {
    setOpenModal(true);
  };

  const handleReestimate = () => {
    setReestimateModalOpen(true);
  };

  const submitRejectionFeedback = async (reason: string) => {
    try {
      await sendFeedback(conversation_id, "BA-001", "dislike", reason);
      setIsRejected(true);
      setRejectedBy(userName);
      setRejectionReason(reason);
    } catch (error) {
      console.error("Feedback submission failed:", error);
    } finally {
      setOpenModal(false);
    }
  };

  // 👉 Submit Re-estimation
  const submitReestimateFeedback = async (reason: string) => {
    try {
      await sendFeedback(conversation_id, "BA-001", "dislike", reason);
      setIsReestimated(true);
      setReestimatedBy(userName);
      setReestimationReason(reason);
    } catch (error) {
      console.error("Re-estimation submission failed:", error);
    } finally {
      setReestimateModalOpen(false);
    }
  };

  const handleSubmit = (updatedRows: Record<string, any>[]) => {
    setEditableRows(updatedRows);
    setIsEdited(true);
    setEditedBy(userName);
  };

  const sampleHeaders = rows.length > 0 ? Object.keys(rows[0]) : [];

  const isFinalized = isApproved || isRejected || isReestimated || isSkipped;

  return (
    <div className="bid-card-container">
      <div className="bid-card-agent-header">
        <div className="agent-logo">
          <img
            src="Bid_Esitmation_Ai_logo.svg"
            alt="Agent Icon"
            className="agent-icon"
          />
        </div>
        <div className="agent-info-wrapper">
          <div className="agent-info">
            <div>Bid Estimation Agent</div>
            <div>{formatTimestamp(timestamp)}</div>
          </div>
          <div className="bid-card">
            <div className="bid-card-category">
              {title}

              {isApproved && (
                <div className="approval-chip">
                  <img
                    src="approve_icon.svg"
                    alt="Approved Icon"
                    className="approve-icon"
                  />
                  Approved by {approvedBy || "You"}
                </div>
              )}

              {isRejected && (
                <div className="approve-modal">
                  <div className="reject-chip">
                    <img
                      src="reject_icon.svg"
                      alt="Reject Icon"
                      className="reject-icon"
                    />
                    Rejected by {rejectedBy || "You"}
                  </div>
                  <div className="tooltip-wrapper">
                    <img
                      src="reject_reason.svg"
                      alt="Reject Reason"
                      className="reject-reason-icon"
                    />
                    <div className="tooltip-text">
                      {rejectionReason || "No reason provided"}
                    </div>
                  </div>
                </div>
              )}

              {isSkipped && (
                <div className="skip-chip">
                  <img
                    src="skip_icon.svg"
                    alt="Approved Icon"
                    className="approve-icon"
                  />
                  Skipped by {approvedBy || "You"}
                </div>
              )}

              {isEdited && (
                <div className="edited-chip">
                  <img
                    src="edit_icon.svg"
                    alt="Approved Icon"
                    className="edit-icon"
                  />
                  Edited by {editedBy || "You"}
                </div>
              )}

              {isReestimated && (
                <div className="approve-modal">
                  <div className="reestimate-chip">
                    <img
                      src="reestimate_icon.svg"
                      alt="Reestimate Icon"
                      className="reestimate-icon"
                    />
                    Re-estimated by {reestimatedBy || "You"}
                  </div>
                  {/* <div className="tooltip-wrapper">
                <img
                  src="reject_reason.svg"
                  alt="Reason Icon"
                  className="reject-reason-icon"
                />
                <div className="tooltip-text">
                  {reestimationReason || "No reason provided"}
                </div>
              </div> */}
                </div>
              )}
            </div>

            <div className="bid-card-subtitle">{subtitle}</div>

            <BidTable
              rows={editableRows}
              businessNote={businessNote}
              disabled={isFinalized}
            />

            <div className="bid-card-actions">
              <CustomButton
                text="Reject"
                variant="reject"
                onClick={handleReject}
                disabled={isFinalized}
              />
              <CustomButton
                text="Skip"
                variant="skip"
                onClick={handleSkip}
                disabled={isFinalized}
              />
              <CustomButton
                text="Re-estimate"
                variant="reestimate"
                onClick={handleReestimate}
                disabled={isFinalized}
              />
              {!isEdited && (
                <CustomButton
                  text="Edit"
                  variant="edit"
                  onClick={() => setModalOpen(true)}
                  disabled={isFinalized}
                />
              )}

              <CustomButton
                text="Approve"
                variant="approve"
                onClick={handleApprove}
                disabled={isFinalized}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Reject Modal */}
      <FeedbackModal
        title="Reason to Reject"
        isOpen={openModal}
        onClose={() => setOpenModal(false)}
        chatId={conversation_id}
        userId="BA-001"
        messageIndex={0}
        onFeedbackSubmitted={(_, reason) => submitRejectionFeedback(reason)}
      />

      {/* Re-estimate Modal */}
      <FeedbackModal
        title="Reason to Re-estimate"
        isOpen={reestimateModalOpen}
        onClose={() => setReestimateModalOpen(false)}
        chatId={conversation_id}
        userId="BA-001"
        messageIndex={0}
        onFeedbackSubmitted={(_, reason) => submitReestimateFeedback(reason)}
      />

      {/* Editable Table Modal */}
      <EditableBidTableModal
        isOpen={isModalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        headers={sampleHeaders}
        rows={editableRows}
        editableColumns={["LOI(mints)", "IR(%)", "Completes"]}
      />
    </div>
  );
}
